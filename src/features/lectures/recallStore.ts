import { storage } from '@/lib/storage';
import type { Recalled } from '@shared/recall';

const KEY = 'bw.recall', MOST = 60;
const readAll = (): Record<string, Recalled> => { try { return JSON.parse(storage.get(KEY) ?? '{}') as Record<string, Recalled>; } catch { return {}; } };

/** What a student still knew of a lecture, on this device. */
export const readRecall = (lectureId: string): Recalled | undefined => readAll()[lectureId];
export const saveRecall = (lectureId: string, r: Recalled) => {
  const all = Object.entries({ ...readAll(), [lectureId]: r }).sort((a, b) => b[1].at - a[1].at).slice(0, MOST);
  storage.set(KEY, JSON.stringify(Object.fromEntries(all)));
};
