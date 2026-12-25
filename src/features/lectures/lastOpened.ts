import { storage } from '@/lib/storage';

const KEY = 'bw.lastLecture';
/** Which lecture was opened last on this device: "where you left off" is that one, not the newest. */
export const lastOpened = {
  set: (id: string) => { storage.set(KEY, id); },
  /** That lecture, or the newest when none was opened yet or it's gone. The list is newest first. */
  of: <L extends { id: string }>(lectures: readonly L[]): L | undefined => { const id = storage.get(KEY); return lectures.find((l) => l.id === id) ?? lectures[0]; },
};
