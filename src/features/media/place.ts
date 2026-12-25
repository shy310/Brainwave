import { storage } from '@/lib/storage';

/** Where the student stopped in each lesson or episode, on this device. */
export const placeIn = (prefix: string) => ({
  get: (id: string): number => Number(storage.get(prefix + id)) || 0,
  set: (id: string, at: number) => { if (at > 0) storage.set(prefix + id, String(at)); else storage.remove(prefix + id); },
});

export const watched = placeIn('bw.watch.');
export const listened = placeIn('bw.listen.');

/** 75_000 → "1:15" */
export const clock = (ms: number) => { const s = Math.max(0, Math.round(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

/** The lines a listener marked in an episode, on this device. */
const MOMENTS = 'bw.moments.';
export const moments = {
  get: (id: string): number[] => { try { const x: unknown = JSON.parse(storage.get(MOMENTS + id) ?? '[]'); return Array.isArray(x) ? x.filter((n): n is number => Number.isInteger(n) && n >= 0) : []; } catch { return []; } },
  set: (id: string, at: number[]) => { if (at.length) storage.set(MOMENTS + id, JSON.stringify(at)); else storage.remove(MOMENTS + id); },
};

/** The side a listener took before a debate, on this device: 0, 1, or 2 for "not sure". */
const STAND = 'bw.stand.';
export const stood = {
  get: (id: string): 0 | 1 | 2 | undefined => ({ 0: 0, 1: 1, 2: 2 } as const)[storage.get(STAND + id) ?? ''],
  set: (id: string, side: 0 | 1 | 2) => storage.set(STAND + id, String(side)),
  remove: (id: string) => storage.remove(STAND + id),
};

/** How far the student got in a lesson or episode, on this device: for the list, the front page, and a good place to go on. */
export interface Went {
  kind: 'video' | 'podcast';
  /** From 0 to 1, and what is left at normal speed. */
  part: number; leftMs: number;
  /** The chapter it stopped in. */
  chapter: string;
  when: number;
  /** Played to the end once, whatever was replayed since. */
  done: boolean;
}
const WENT = 'bw.went.';
const readWent = (key: string): Went | null => {
  try {
    const w = JSON.parse(storage.get(key) ?? 'null') as Went | null;
    return w && (w.kind === 'video' || w.kind === 'podcast') && [w.part, w.leftMs, w.when].every(Number.isFinite) ? { ...w, chapter: String(w.chapter ?? '') } : null;
  } catch { return null; }
};
const HOUR = 3_600_000;
export const went = {
  get: (id: string) => readWent(WENT + id),
  set: (id: string, now: Omit<Went, 'when' | 'done'> & { ended: boolean }) => {
    const { ended, ...w } = now;
    storage.set(WENT + id, JSON.stringify({ ...w, when: Date.now(), done: ended || (went.get(id)?.done ?? false), ...(ended && { part: 1, leftMs: 0 }) }));
  },
  remove: (id: string) => storage.remove(WENT + id),
  /** Away for so long that the last sentence alone no longer says what this was about. */
  longAgo: (id: string) => { const w = went.get(id); return Boolean(w && Date.now() - w.when > HOUR); },
  /** Begun and not finished in the last two weeks, newest first. */
  open: (): { id: string; went: Went }[] => {
    let keys: string[] = [];
    try { keys = Object.keys(localStorage).filter((k) => k.startsWith(WENT)); } catch { /* storage blocked */ }
    return keys.flatMap((k) => { const w = readWent(k); return w && isOpen(w) && Date.now() - w.when < 14 * 24 * HOUR ? [{ id: k.slice(WENT.length), went: w }] : []; })
      .sort((a, b) => b.went.when - a.went.when);
  },
};
/** Really begun: a look at the first sentence isn't something to go back to. A replay of a finished one isn't either. */
export const isOpen = (w: Went) => !w.done && w.part >= 0.03 && w.leftMs > 5000;
