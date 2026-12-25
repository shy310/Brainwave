// Local, durable storage for lecture audio that has not been transcribed yet.
//
// Every recorded or uploaded piece is written here before it is sent for
// transcription, and is deleted only in the same transaction that saves its
// transcript text. If the tab is closed, the browser crashes, the network
// drops or the AI quota runs out, nothing is lost: the next visit can recover
// the recording and transcribe what is left. Audio never leaves this device
// except to be transcribed.

import type { Jot, LectureLanguage, Segment } from '@shared/lectures';

export type DraftSource = 'record' | 'upload';

export interface Draft {
  id: string;
  /** Who made it (user id, or the demo student id). Other accounts never see it. */
  owner: string;
  /** The lecture on the server, once it has been created. */
  lectureId: string | null;
  source: DraftSource;
  title: string;
  language: LectureLanguage;
  slidesText: string | null;
  /** Folder for the new lecture (from the class schedule). */
  folderId?: string | null;
  /** 'recording' until the recorder is stopped on purpose. */
  state: 'recording' | 'stopped';
  /** Seconds of audio so far. */
  duration: number;
  /** Index for the next piece. */
  nextIndex: number;
  /**
   * Whether to keep the compressed recording with the lecture: asked when
   * recording stops. Unset until the student answers.
   */
  keepAudio?: boolean;
  /** Moments marked as important while recording, in seconds. */
  marks?: number[];
  /** What the student typed while recording. */
  jots?: Jot[];
  createdAt: number;
  updatedAt: number;
}

export interface PieceMeta { draftId: string; index: number; start: number; duration: number }
export interface SavedSegment extends Segment { draftId: string; index: number; /** Paragraphs with lecture times, when the transcriber gave them. */ parts?: Segment[] }

const DB_NAME = 'bw-lecture-audio';
const VERSION = 2;
const DRAFTS = 'drafts';
const PIECES = 'pieces'; // PieceMeta, small
const AUDIO = 'audio'; // { draftId, index, pcm: Int16Array }
const SEGMENTS = 'segments'; // SavedSegment
const CHECKPOINTS = 'checkpoints'; // { draftId, start, pcm }
const CLIPS = 'clips'; // { draftId, seq, blob }: the compressed copy of a recording, in order
const KEPT = 'kept'; // { lectureId, blob }: kept recordings of demo lectures (accounts use Supabase Storage)

type Key = [string, number];
const range = (draftId: string) => IDBKeyRange.bound([draftId, -Infinity], [draftId, Infinity]);

const req = <T,>(r: IDBRequest<T>) => new Promise<T>((resolve, reject) => {
  r.onsuccess = () => resolve(r.result);
  r.onerror = () => reject(r.error);
});
const done = (tx: IDBTransaction) => new Promise<void>((resolve, reject) => {
  tx.oncomplete = () => resolve();
  tx.onabort = () => reject(tx.error ?? new DOMException('Transaction aborted', 'AbortError'));
  tx.onerror = () => reject(tx.error);
});

let dbPromise: Promise<IDBDatabase> | null = null;
const db = () => {
  dbPromise ??= new Promise<IDBDatabase>((resolve, reject) => {
    const open = indexedDB.open(DB_NAME, VERSION);
    open.onupgradeneeded = () => {
      const d = open.result;
      const make = (name: string, keyPath: string | string[]) => { if (!d.objectStoreNames.contains(name)) d.createObjectStore(name, { keyPath }); };
      make(DRAFTS, 'id');
      make(PIECES, ['draftId', 'index']);
      make(AUDIO, ['draftId', 'index']);
      make(SEGMENTS, ['draftId', 'index']);
      make(CHECKPOINTS, 'draftId');
      make(CLIPS, ['draftId', 'seq']);
      make(KEPT, 'lectureId');
    };
    open.onsuccess = () => {
      open.result.onversionchange = () => { open.result.close(); dbPromise = null; };
      resolve(open.result);
    };
    open.onerror = () => { dbPromise = null; reject(open.error); };
  });
  return dbPromise;
};

const tx = async (stores: string[], mode: IDBTransactionMode) => (await db()).transaction(stores, mode);

export const audioStore = {
  available: () => typeof indexedDB !== 'undefined',

  async createDraft(draft: Draft) {
    const t = await tx([DRAFTS], 'readwrite');
    t.objectStore(DRAFTS).put(draft);
    await done(t);
  },

  async getDraft(id: string): Promise<Draft | undefined> {
    const t = await tx([DRAFTS], 'readonly');
    return req(t.objectStore(DRAFTS).get(id));
  },

  async updateDraft(id: string, patch: Partial<Omit<Draft, 'id'>>): Promise<Draft | undefined> {
    const t = await tx([DRAFTS], 'readwrite');
    const store = t.objectStore(DRAFTS);
    let next: Draft | undefined;
    // Read and write in the same callback: awaiting between requests can let the transaction commit early.
    const get = store.get(id);
    get.onsuccess = () => {
      const current = get.result as Draft | undefined;
      if (!current) return;
      next = { ...current, ...patch, updatedAt: Date.now() };
      store.put(next);
    };
    await done(t);
    return next;
  },

  async listDrafts(owner: string): Promise<Draft[]> {
    const t = await tx([DRAFTS], 'readonly');
    const all = await req<Draft[]>(t.objectStore(DRAFTS).getAll());
    return all.filter((d) => d.owner === owner).sort((a, b) => b.createdAt - a.createdAt);
  },

  /**
   * Save a piece's audio (null: a silent piece, nothing to keep). It stays until `commitPiece` saves its text.
   * The checkpoint holds the same audio up to now, and the draft counts the pieces: both change in the same
   * transaction, so closing the app at any moment can't leave a minute twice or overwrite one.
   */
  async putPiece(meta: PieceMeta, pcm: Int16Array | null) {
    const t = await tx([PIECES, AUDIO, CHECKPOINTS, DRAFTS], 'readwrite');
    if (pcm) {
      t.objectStore(PIECES).put(meta);
      t.objectStore(AUDIO).put({ draftId: meta.draftId, index: meta.index, pcm });
    }
    const end = meta.start + meta.duration;
    const cpReq = t.objectStore(CHECKPOINTS).get(meta.draftId);
    cpReq.onsuccess = () => {
      const cp = cpReq.result as { start: number } | undefined;
      if (cp && cp.start < end) t.objectStore(CHECKPOINTS).delete(meta.draftId);
    };
    const draftReq = t.objectStore(DRAFTS).get(meta.draftId);
    draftReq.onsuccess = () => {
      const draft = draftReq.result as Draft | undefined;
      if (draft) {
        t.objectStore(DRAFTS).put({
          ...draft, nextIndex: Math.max(draft.nextIndex, meta.index + 1), duration: Math.max(draft.duration, end), updatedAt: Date.now(),
        });
      }
    };
    await done(t);
  },

  async listPieces(draftId: string): Promise<PieceMeta[]> {
    const t = await tx([PIECES], 'readonly');
    const all = await req<PieceMeta[]>(t.objectStore(PIECES).getAll(range(draftId)));
    return all.sort((a, b) => a.index - b.index);
  },

  async getAudio(draftId: string, index: number): Promise<Int16Array | undefined> {
    const t = await tx([AUDIO], 'readonly');
    const row = await req<{ pcm: Int16Array } | undefined>(t.objectStore(AUDIO).get([draftId, index] as Key));
    return row?.pcm;
  },

  /**
   * A piece was transcribed: save its text and delete its audio in one
   * transaction, so the audio can't disappear without the text being saved.
   * `text` may be empty (no speech) — then only the audio is removed.
   */
  async commitPiece(draftId: string, index: number, segment: Segment, parts?: Segment[]) {
    const t = await tx([PIECES, AUDIO, SEGMENTS], 'readwrite');
    if (segment.text) t.objectStore(SEGMENTS).put({ draftId, index, ...segment, ...(parts?.length ? { parts } : {}) } satisfies SavedSegment);
    t.objectStore(PIECES).delete([draftId, index] as Key);
    t.objectStore(AUDIO).delete([draftId, index] as Key);
    await done(t);
  },

  async listSegments(draftId: string): Promise<SavedSegment[]> {
    const t = await tx([SEGMENTS], 'readonly');
    const all = await req<SavedSegment[]>(t.objectStore(SEGMENTS).getAll(range(draftId)));
    return all.sort((a, b) => a.index - b.index);
  },

  /** The latest few seconds of a live recording that are not a piece yet. */
  async putCheckpoint(draftId: string, start: number, pcm: Int16Array) {
    const t = await tx([CHECKPOINTS], 'readwrite');
    t.objectStore(CHECKPOINTS).put({ draftId, start, pcm });
    await done(t);
  },

  async getCheckpoint(draftId: string): Promise<{ start: number; pcm: Int16Array } | undefined> {
    const t = await tx([CHECKPOINTS], 'readonly');
    return req(t.objectStore(CHECKPOINTS).get(draftId));
  },

  async clearCheckpoint(draftId: string) {
    const t = await tx([CHECKPOINTS], 'readwrite');
    t.objectStore(CHECKPOINTS).delete(draftId);
    await done(t);
  },

  /**
   * Turn a leftover checkpoint into a regular piece (after a crash). Done in
   * one transaction so the audio is never in neither place. A checkpoint whose
   * audio is already in a piece (drafts from older versions) is dropped.
   */
  async promoteCheckpoint(draftId: string, index: number): Promise<PieceMeta | null> {
    const t = await tx([CHECKPOINTS, PIECES, AUDIO, SEGMENTS, DRAFTS], 'readwrite');
    let meta: PieceMeta | null = null;
    const starts: number[] = [];
    for (const name of [PIECES, SEGMENTS]) {
      const all = t.objectStore(name).getAll(range(draftId));
      all.onsuccess = () => { for (const row of all.result as { start: number }[]) starts.push(row.start); };
    }
    const cpReq = t.objectStore(CHECKPOINTS).get(draftId);
    cpReq.onsuccess = () => {
      const cp = cpReq.result as { start: number; pcm: Int16Array } | undefined;
      const draftReq = t.objectStore(DRAFTS).get(draftId);
      draftReq.onsuccess = () => {
        const draft = draftReq.result as Draft | undefined;
        if (cp && cp.pcm.length && draft && !starts.some((start) => start >= cp.start)) {
          meta = { draftId, index, start: cp.start, duration: cp.pcm.length / 16_000 };
          t.objectStore(PIECES).put(meta);
          t.objectStore(AUDIO).put({ draftId, index, pcm: cp.pcm });
          t.objectStore(DRAFTS).put({
            ...draft, nextIndex: Math.max(draft.nextIndex, index + 1),
            duration: Math.max(draft.duration, meta.start + meta.duration), updatedAt: Date.now(),
          });
        }
        t.objectStore(CHECKPOINTS).delete(draftId);
      };
    };
    await done(t);
    return meta;
  },

  /** A few seconds of the compressed copy of a recording. */
  async putClip(draftId: string, seq: number, blob: Blob) {
    const t = await tx([CLIPS], 'readwrite');
    t.objectStore(CLIPS).put({ draftId, seq, blob });
    await done(t);
  },

  /** The whole compressed recording, or null if none was made. */
  async recording(draftId: string): Promise<Blob | null> {
    const t = await tx([CLIPS], 'readonly');
    const rows = await req<{ seq: number; blob: Blob }[]>(t.objectStore(CLIPS).getAll(range(draftId)));
    if (!rows.length) return null;
    rows.sort((a, b) => a.seq - b.seq);
    return new Blob(rows.map((r) => r.blob), { type: rows[0].blob.type });
  },

  async clearRecording(draftId: string) {
    const t = await tx([CLIPS], 'readwrite');
    t.objectStore(CLIPS).delete(range(draftId));
    await done(t);
  },

  /** Demo lectures keep their recording here. */
  async putKept(lectureId: string, blob: Blob) {
    const t = await tx([KEPT], 'readwrite');
    t.objectStore(KEPT).put({ lectureId, blob });
    await done(t);
  },

  async getKept(lectureId: string): Promise<Blob | undefined> {
    const t = await tx([KEPT], 'readonly');
    return (await req<{ blob: Blob } | undefined>(t.objectStore(KEPT).get(lectureId)))?.blob;
  },

  async deleteKept(lectureId: string) {
    const t = await tx([KEPT], 'readwrite');
    t.objectStore(KEPT).delete(lectureId);
    await done(t);
  },

  async deleteDraft(draftId: string) {
    const t = await tx([DRAFTS, PIECES, AUDIO, SEGMENTS, CHECKPOINTS, CLIPS], 'readwrite');
    t.objectStore(DRAFTS).delete(draftId);
    t.objectStore(PIECES).delete(range(draftId));
    t.objectStore(AUDIO).delete(range(draftId));
    t.objectStore(SEGMENTS).delete(range(draftId));
    t.objectStore(CHECKPOINTS).delete(draftId);
    t.objectStore(CLIPS).delete(range(draftId));
    await done(t);
  },

  /** For tests: forget the open connection. */
  _reset() { dbPromise = null; },
};

export type AudioStore = typeof audioStore;

/** Ask the browser not to evict our data, and report how many minutes of audio fit. */
export const checkStorage = async (bytesPerMinute: number): Promise<{ persisted: boolean; minutesFree: number | null }> => {
  const s = typeof navigator !== 'undefined' ? navigator.storage : undefined;
  if (!s) return { persisted: false, minutesFree: null };
  const persisted = await s.persist?.().catch(() => false) ?? false;
  const est = await s.estimate?.().catch(() => null);
  if (!est?.quota) return { persisted, minutesFree: null };
  return { persisted, minutesFree: Math.floor(Math.max(0, est.quota - (est.usage ?? 0)) / bytesPerMinute) };
};
