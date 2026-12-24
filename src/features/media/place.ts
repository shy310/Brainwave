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
