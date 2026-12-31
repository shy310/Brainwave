import { mistakeKey } from '@shared/mistakes';
import { storage } from '@/lib/storage';

/** How a question of a practice exam went the last time: its key, its lecture, right or wrong. */
export interface Asked { k: string; l: string; ok: boolean }

export interface Standing { lectureId: string; right: number; asked: number }
/** Lecture by lecture, how the questions went the last time each was asked. The weakest first, then the ones nobody asked about yet. */
export const standings = (lectureIds: string[], asked: Asked[]): Standing[] =>
  lectureIds.map((lectureId) => {
    const mine = asked.filter((a) => a.l === lectureId);
    return { lectureId, asked: mine.length, right: mine.filter((a) => a.ok).length };
  }).sort((a, b) => Number(!a.asked) - Number(!b.asked) || (a.asked ? a.right / a.asked - b.right / b.asked || b.asked - a.asked : 0));

/** Lectures that still go badly: fewer than seven of ten right the last time they were asked, over at least three questions. The weakest first. */
export const weakLectures = (lectureIds: string[], asked: Asked[]): string[] =>
  standings(lectureIds, asked).filter((s) => s.asked >= 3 && s.right / s.asked < 0.7).map((s) => s.lectureId);

const KEY = 'bw.practised', MOST = 400;
type Kept = Record<string, Asked[]>;
const read = (): Kept => { try { const x: unknown = JSON.parse(storage.get(KEY) ?? '{}'); return x && typeof x === 'object' && !Array.isArray(x) ? (x as Kept) : {}; } catch { return {}; } };
/** What the practice exams asked, the newest last. Kept on this device. */
export const askedStore = {
  of: (examId: string): Asked[] => { const x = read()[examId]; return Array.isArray(x) ? x : []; },
  add(examId: string, p: { question: { prompt: string }; lectureId: string }, ok: boolean): Asked[] {
    const k = mistakeKey(p.lectureId, p.question.prompt);
    const next = [...askedStore.of(examId).filter((a) => a.k !== k), { k, l: p.lectureId, ok }].slice(-MOST);
    storage.set(KEY, JSON.stringify({ ...read(), [examId]: next }));
    return next;
  },
  forget(examId: string) { const { [examId]: _, ...rest } = read(); storage.set(KEY, JSON.stringify(rest)); },
};
