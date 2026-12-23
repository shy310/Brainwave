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
