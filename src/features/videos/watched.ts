import { storage } from '@/lib/storage';

// Where the student stopped in each lesson, on this device.
const key = (id: string) => `bw.watch.${id}`;

export const watched = {
  get: (id: string): number => Number(storage.get(key(id))) || 0,
  set: (id: string, sentence: number) => { if (sentence > 0) storage.set(key(id), String(sentence)); else storage.remove(key(id)); },
};
