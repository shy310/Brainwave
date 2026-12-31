import { lectureChat, removeChat } from '@/features/tutor/chats';
import { supabase } from '@/lib/supabase';
import { audioStore } from './audioStore';
import { storage } from '@/lib/storage';
import { knownAccount } from '@/lib/account';
import { allRows } from '@/lib/allRows';
import { withCopy } from '@/lib/copies';
import { isConnectionError } from '@/lib/connection';
import { lectureSaved, saveLectureLater, waiting } from '@/lib/outbox';
import { track } from '@/features/stats/activity';
import type { SavedNotes } from './notesVersions';
import type { SearchableLecture } from '@shared/search';
import type { NoteHighlight } from '@shared/highlights';
import type { CheatSheet } from '@shared/cheatSheet';
import type { ConceptMap } from '@shared/conceptMap';
import type { Quiz } from '@shared/learn';
import type { Flashcards, LectureLanguage, LectureSource, Notes, Segment } from '@shared/lectures';

export interface Lecture {
  id: string;
  title: string;
  source: LectureSource;
  language: LectureLanguage;
  status: 'transcribing' | 'ready' | 'error';
  duration_sec: number;
  segments: Segment[];
  slides_text: string | null;
  notes: SavedNotes | null;
  quiz: Quiz | null;
  flashcards: Flashcards | null;
  /** Set while the notes are shared by link (needs migration 0009). */
  share_token?: string | null;
  /** The folder it's in, if any (needs migration 0007). */
  folder_id?: string | null;
  /** The kept recording (needs migration 0016): a Supabase Storage path, or `local:<id>` for demo lectures. */
  audio_path?: string | null;
  audio_type?: string | null;
  audio_bytes?: number | null;
  /** Highlights and comments in the notes (needs migration 0023). */
  highlights?: NoteHighlight[] | null;
  /** Moments marked as important while recording, in seconds (needs migration 0021). */
  marks?: number[] | null;
  /** Where it came from, e.g. the YouTube video (needs migration 0026). */
  source_url?: string | null;
  /** An exam cheat sheet (needs migration 0027). */
  cheat_sheet?: CheatSheet | null;
  /** A map of the lecture's ideas (needs migration 0025). */
  concept_map?: ConceptMap | null;
  /** Starred in the library (needs migration 0019). */
  favorite?: boolean;
  created_at: string;
  updated_at: string;
}

export type LectureSummary = Pick<Lecture, 'id' | 'title' | 'source' | 'status' | 'duration_sec' | 'created_at' | 'folder_id' | 'favorite'>;
export type NewLecture = Pick<Lecture, 'title' | 'source' | 'language'> & Partial<Pick<Lecture, 'segments' | 'slides_text' | 'status' | 'duration_sec' | 'folder_id' | 'source_url' | 'notes' | 'quiz' | 'flashcards'>>;
/** What a share link shows: the notes and flashcards, nothing else. */
export interface SharedLecture { title: string; source: LectureSource; notes: Notes; flashcards: Flashcards | null; created_at: string }

/** A long random token for a share link (128 bits, URL-safe). */
export const newShareToken = (): string => {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

export type StudyLecture = Pick<Lecture, 'id' | 'title' | 'created_at' | 'status' | 'folder_id' | 'flashcards' | 'quiz'>;
export type LecturePatch = Partial<Omit<Lecture, 'id' | 'created_at' | 'updated_at'>>;

/** Its parts carry real times (a recording), not just an order (text, photos). */
export const isTimed = (l: Pick<Lecture, 'source'>) => l.source === 'record' || l.source === 'upload' || l.source === 'youtube';

export const transcriptOf = (l: Pick<Lecture, 'segments'>) => l.segments.map((s) => s.text.trim()).filter(Boolean).join('\n\n');

/** The lecture's notes (or, without notes, its transcript) as plain text for the AI. */
export const studyText = (l: Pick<Lecture, 'segments' | 'notes'>) => {
  const n = l.notes;
  if (n) return [n.summary, ...n.sections.flatMap((s) => [s.heading, ...s.points.map((p) => `- ${p}`)]), ...n.keyTerms.map((k) => `${k.term}: ${k.definition}`)].join('\n');
  return transcriptOf(l);
};

const DEMO_KEY = 'bw.lectures';
const readDemo = (): Lecture[] => {
  try { return JSON.parse(storage.get(DEMO_KEY) ?? '[]') as Lecture[]; } catch { return []; }
};
const writeDemo = (all: Lecture[]) => storage.set(DEMO_KEY, JSON.stringify(all));

/** Lectures with their text or cards are big: this many at once. */
const WHOLE = 100;
const LIST_COLUMNS = 'id, title, source, status, duration_sec, created_at';
/** True when a query failed because a column (from a migration not run yet) doesn't exist. */
const missingColumn = (error: { code?: string } | null) => error?.code === '42703' || error?.code === 'PGRST204';

/** Changes made without internet that the server doesn't have yet are shown as done. */
const withWaiting = <T extends { id: string }>(l: T): T => ({ ...l, ...(waiting().lectures[l.id] as Partial<T> | undefined) });

/**
 * Lectures live in Supabase; in demo mode they live in this browser. What a student with an account
 * opened stays readable without internet (src/lib/copies.ts).
 */
const studying = new Map<string, Promise<StudyLecture[]>>();

export const lectureRepo = {
  async list(): Promise<LectureSummary[]> {
    if (!supabase) return readDemo().sort((a, b) => b.created_at.localeCompare(a.created_at));
    const db = supabase;
    return (await withCopy('lectures', async () => {
      // Newest columns first; fall back when a migration hasn't been run yet.
      for (const cols of [`${LIST_COLUMNS}, folder_id, favorite`, `${LIST_COLUMNS}, folder_id`, LIST_COLUMNS]) {
        const { data, error } = await allRows<LectureSummary>((from, to) => db.from('lectures').select(cols).order('created_at', { ascending: false }).order('id').range(from, to));
        if (missingColumn(error)) continue;
        if (error) throw error;
        return data!;
      }
      return [];
    })).map(withWaiting);
  },

  /** Every lecture's transcript and notes, for searching across all of them. */
  async searchable(): Promise<SearchableLecture[]> {
    if (!supabase) return readDemo().map((l) => ({ id: l.id, title: l.title, segments: l.segments, notes: l.notes, created_at: l.created_at }));
    const db = supabase;
    const { data, error } = await allRows<SearchableLecture>((from, to) => db.from('lectures').select('id, title, segments, notes, created_at').order('created_at', { ascending: false }).order('id').range(from, to), WHOLE);
    if (error) throw error;
    return data!;
  },

  /** Lectures in a folder ('all', 'none' or a folder id) with what's needed to study them. */
  async studyMaterial(folder: string): Promise<StudyLecture[]> {
    if (!supabase) {
      return readDemo()
        .filter((l) => folder === 'all' || (folder === 'none' ? !l.folder_id : l.folder_id === folder))
        .filter((l) => l.status === 'ready');
    }
    const db = supabase;
    // Several parts of Home ask for this at the same moment: they share one download.
    const key = `${knownAccount()?.id ?? ''}|${folder}`;
    let loading = studying.get(key);
    if (!loading) {
      loading = withCopy(`study:${folder}`, async () => {
        const { data, error } = await allRows<StudyLecture>((from, to) => {
          let q = db.from('lectures').select('id, title, created_at, status, folder_id, flashcards, quiz').eq('status', 'ready');
          if (folder === 'none') q = q.is('folder_id', null);
          else if (folder !== 'all') q = q.eq('folder_id', folder);
          return q.order('created_at').order('id').range(from, to);
        }, WHOLE);
        if (error) throw error;
        return data!;
      }).finally(() => studying.delete(key));
      studying.set(key, loading);
    }
    return (await loading).map(withWaiting);
  },

  async get(id: string): Promise<Lecture | null> {
    if (!supabase) return readDemo().find((l) => l.id === id) ?? null;
    const db = supabase;
    const lecture = await withCopy(`lecture:${id}`, async () => {
      const { data, error } = await db.from('lectures').select('*').eq('id', id).maybeSingle();
      if (error) throw error;
      return data as Lecture | null;
    });
    return lecture && withWaiting(lecture);
  },

  /** `counts: false` for the example lecture, which the student didn't study. */
  async create(input: NewLecture, { counts = true } = {}): Promise<Lecture> {
    const now = new Date().toISOString();
    const base = { segments: [], slides_text: null, status: 'transcribing' as const, duration_sec: 0, ...input };
    if (!supabase) {
      const lecture: Lecture = { id: crypto.randomUUID(), notes: null, quiz: null, flashcards: null, created_at: now, updated_at: now, ...base };
      writeDemo([lecture, ...readDemo()]);
      if (counts) track({ lectures: 1 });
      return lecture;
    }
    let { data, error } = await supabase.from('lectures').insert(base).select('*').single();
    // Before migrations 0008/0026, the database only allows some sources: save the others as text.
    if (error?.code === '23514' && base.source !== 'record' && base.source !== 'upload' && base.source !== 'text') {
      ({ data, error } = await supabase.from('lectures').insert({ ...base, source: 'text' }).select('*').single());
    }
    // Before migration 0026 there's nowhere to keep the video link.
    if (missingColumn(error) && 'source_url' in base) {
      const { source_url: _drop, ...rest } = base;
      ({ data, error } = await supabase.from('lectures').insert(rest).select('*').single());
    }
    if (error) throw error;
    if (counts) track({ lectures: 1 });
    return data as Lecture;
  },

  /** Save a change. Without internet it's kept on this device and sent when the connection is back. */
  async update(id: string, patch: LecturePatch): Promise<void> {
    const updated_at = new Date().toISOString();
    if (!supabase) {
      writeDemo(readDemo().map((l) => (l.id === id ? { ...l, ...patch, updated_at } : l)));
      return;
    }
    // An earlier change still waiting goes along, so it can't arrive later and undo this one.
    const { error } = await supabase.from('lectures').update({ ...waiting().lectures[id], ...patch, updated_at }).eq('id', id);
    if (!error) { lectureSaved(id); return; }
    if (!isConnectionError(error)) throw error;
    saveLectureLater(id, { ...patch, updated_at });
  },

  /** Turn on a share link. Needs an account (demo lectures live only in this browser). */
  async share(id: string): Promise<string> {
    if (!supabase) throw new Error('sharing-needs-account');
    const token = newShareToken();
    const { error } = await supabase.from('lectures').update({ share_token: token }).eq('id', id);
    if (error) throw error;
    return token;
  },

  async unshare(id: string): Promise<void> {
    if (!supabase) return;
    const { error } = await supabase.from('lectures').update({ share_token: null }).eq('id', id);
    if (error) throw error;
  },

  /** A shared lecture, for anyone with the link (no sign-in). */
  async getShared(token: string): Promise<SharedLecture | null> {
    if (!supabase || token.length < 20) return null;
    const { data, error } = await supabase.rpc('shared_lecture', { p_token: token });
    if (error) throw error;
    const row = (Array.isArray(data) ? data[0] : data) as SharedLecture | undefined;
    return row ?? null;
  },

  /** Delete a lecture and its kept recording. */
  async remove(id: string): Promise<void> {
    if (!supabase) {
      writeDemo(readDemo().filter((l) => l.id !== id));
      if (audioStore.available()) await audioStore.deleteKept(id).catch(() => {});
      removeChat(lectureChat(id));
      return;
    }
    // Storage files don't go with the row, so delete the recording first.
    const kept = await supabase.from('lectures').select('audio_path').eq('id', id).maybeSingle();
    const path = (kept.data as { audio_path?: string | null } | null)?.audio_path;
    if (path) {
      const { error } = await supabase.storage.from('lecture-audio').remove([path]);
      if (error) console.warn('Could not delete the recording', error);
    }
    const { error } = await supabase.from('lectures').delete().eq('id', id);
    if (error) throw error;
    removeChat(lectureChat(id));
  },
};
