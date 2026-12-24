import { useSyncExternalStore } from 'react';
import { LIKE_LENGTH, MAX_LIKES } from '@shared/limits';
import { storage } from '@/lib/storage';

// What the student likes stays on this device (cleared when signing out): a list of a child's
// hobbies has no business in a database. It goes along only when Wave makes or explains something.
const KEY = 'bw.likes';
const NONE: string[] = [];
const listeners = new Set<() => void>();
let read: { raw: string | null; likes: string[] } = { raw: null, likes: NONE };

/** Short, on one line, without doubles. */
export const cleanLikes = (list: unknown): string[] => {
  const out: string[] = [];
  for (const x of Array.isArray(list) ? list : []) {
    const word = typeof x === 'string' ? [...x.replace(/\s+/g, ' ').trim()].slice(0, LIKE_LENGTH).join('').slice(0, LIKE_LENGTH).trim() : '';
    if (word && !out.some((o) => o.toLocaleLowerCase() === word.toLocaleLowerCase())) out.push(word);
  }
  return out.slice(0, MAX_LIKES);
};

export const likesNow = (): string[] => {
  const raw = storage.get(KEY);
  if (raw !== read.raw) {
    let likes = NONE;
    try { likes = cleanLikes(JSON.parse(raw ?? '[]')); } catch { /* not ours */ }
    read = { raw, likes };
  }
  return read.likes;
};
export const setLikes = (list: string[]) => {
  const likes = cleanLikes(list);
  if (likes.length) storage.set(KEY, JSON.stringify(likes)); else storage.remove(KEY);
  listeners.forEach((f) => f());
};
export const useLikes = () => useSyncExternalStore((f) => { listeners.add(f); return () => listeners.delete(f); }, likesNow);

/** What goes to the server with a request; nothing when nothing is chosen. */
export const likesInput = (): { likes?: string[] } => { const likes = likesNow(); return likes.length ? { likes } : {}; };
