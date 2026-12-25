/**
 * The one way to tell Wave that something happened. Any page may call `tellWave`; Wave decides what to do about it.
 * This file is tiny, so pages can use it without loading Wave himself.
 */
export type Feeling = 'happy' | 'curious' | 'thinking' | 'surprised' | 'proud' | 'worried' | 'sleepy' | 'cheeky';
export type Point = { x: number; y: number };
export type WaveNews =
  /** A file, link or recording came in. `from` is where it was let go. `placed` is always called once: when
   *  Wave has put it down, or at once when something else comes in between. */
  | { is: 'upload'; from?: Point; kind?: 'page' | 'sound' | 'link'; placed?: () => void }
  /** How far the notes are, 0 to 1. `on`: another page was opened meanwhile, and he may go on with it there. */ | { is: 'working'; part: number; on?: boolean }
  /** The notes are ready. `put` is always called once: when he has put them with the other material, or earlier. */ | { is: 'ready'; put?: () => void }
  | { is: 'recording' } | { is: 'voice'; level: number } | { is: 'recorded' }
  | { is: 'question' } | { is: 'right'; inARow: number } | { is: 'wrong' }
  /** `push` moves the hint in or out: 1 is outside, 0 is in its place. */
  | { is: 'stuck'; push?: (out: number) => void } | { is: 'hint'; wanted: boolean; push?: (out: number) => void }
  | { is: 'asking' } | { is: 'pondering' } | { is: 'explaining' }
  | { is: 'finished' } | { is: 'back' } | { is: 'hello' } | { is: 'bored' } | { is: 'sleep' } | { is: 'wake' }
  | { is: 'trouble' } | { is: 'solved' } | { is: 'poke' }
  | { is: 'feel'; feeling: Feeling } | { is: 'reading' };

type Listener = (news: WaveNews) => boolean;
let listener: Listener | null = null, missed: WaveNews | null = null;
/** Answers false when Wave is not there (off, or not loaded yet): the page then goes on by itself. */
export const tellWave = (news: WaveNews): boolean => {
  if (listener) return listener(news);
  // On a slow phone the page is ready before he is. What brings him in waits for him, unless something else happened since.
  missed = ['hello', 'back', 'question', 'feel', 'trouble'].includes(news.is) ? news : null;
  return false;
};
export const listenForWave = (fn: Listener) => { listener = fn; const late = missed; missed = null; if (late) fn(late); return () => { if (listener === fn) listener = null; }; };

/** How much of Wave a student wants. Kept on the device. */
export type WaveMode = 'lively' | 'calm' | 'off';
const KEY = 'bw.wave', changed = new Set<() => void>();
export const waveMode = (): WaveMode => { try { const v = localStorage.getItem(KEY); return v === 'calm' || v === 'off' ? v : 'lively'; } catch { return 'lively'; } };
export const setWaveMode = (mode: WaveMode) => { try { localStorage.setItem(KEY, mode); } catch { /* private window: it holds until the page closes */ } changed.forEach((f) => f()); };
export const onWaveMode = (fn: () => void) => { changed.add(fn); return () => { changed.delete(fn); }; };
