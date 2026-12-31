// Exam mode: a day-by-day plan up to an exam, and how ready the student is.
// Pure and tested; the pages only show it. Dates are local days "YYYY-MM-DD".
import type { Likelihood, PredictedTopic, Prediction } from './examPredict.js';

export interface Exam {
  id: string;
  title: string;
  /** The day of the exam, "YYYY-MM-DD". */
  date: string;
  /** Questions come from this folder ('all' for every lecture)… */
  folderId: string | null;
  /** …or from these lectures (used when not empty). */
  lectureIds: string[];
  /** Best practice-exam score so far, 0–100. */
  bestScore: number | null;
  attempts: number;
  /** The AI's guess at what the exam will ask, with a mock exam (needs migration 0028). */
  prediction?: Prediction | null;
  /** What the student ticked in the plan (needs migration 0033). */
  learned?: Learned | null;
}

/** Lecture id → the day it was gone over, or '' for "not yet" (the student took the tick away). */
export type Learned = Record<string, string>;

const DAY = 86_400_000;
const toUtc = (d: string) => Date.parse(`${d}T00:00:00Z`);
export const addDays = (d: string, n: number) => new Date(toUtc(d) + n * DAY).toISOString().slice(0, 10);

/** Whole days from `today` to the exam (0 on the day itself, negative after). */
export const daysUntil = (date: string, today: string) => Math.round((toUtc(date) - toUtc(today)) / DAY);

/** `done`: which of the lectures were gone over today. */
export type PlanTask = { kind: 'learn'; lectureIds: string[]; done?: string[] } | /** Gone over, and still weak in the practice exams. */ { kind: 'again'; lectureIds: string[] } | { kind: 'review' } | { kind: 'practice' };
export interface PlanDay { date: string; tasks: PlanTask[] }

/**
 * What was gone over so far. A lecture counts by itself on the day the student had seen half of its flashcards;
 * their own tick (or the tick they took away) always wins.
 */
export const learnedSoFar = (lectures: { id: string; firstSeen: (number | undefined)[] }[], ticks: Learned | null | undefined, dayOf: (ms: number) => string): Learned => {
  const out: Learned = {};
  for (const { id, firstSeen } of lectures) {
    const tick = ticks?.[id];
    if (tick !== undefined) { if (tick) out[id] = tick; continue; }
    const seen = firstSeen.filter((x) => x !== undefined).sort((a, b) => a - b);
    const half = Math.ceil(firstSeen.length / 2);
    if (half && seen.length >= half) out[id] = dayOf(seen[half - 1]);
  }
  return out;
};

/**
 * Study days from today up to the day before the exam:
 *  - the lectures not gone over yet are spread evenly over the first days. The plan is made again every day,
 *    so a missed day moves to the days left. What was done today still counts as today's share;
 *  - from the second day on, review the flashcards that are due;
 *  - the last day (last two days when there are four or more) is for practice exams, and so is today once
 *    every lecture is done.
 *  - what was gone over but went badly in the practice exams (`weak`) comes back, one a day, from tomorrow on;
 *  - today has the flashcards too when some are due (`due`).
 * Nothing on the exam day itself or after it.
 */
export const examPlan = (lectureIds: string[], today: string, examDate: string, learned: Learned = {}, { weak = [], due = 0 }: { weak?: string[]; due?: number } = {}): PlanDay[] => {
  const n = daysUntil(examDate, today);
  if (n <= 0) return [];
  const practiceDays = n >= 4 ? 2 : 1;
  const learnDays = Math.max(1, n - practiceDays);
  const done = lectureIds.filter((id) => learned[id] === today);
  const open = lectureIds.filter((id) => !learned[id]);
  // Today's share is fixed in the morning: ticking a lecture doesn't pull in the next one.
  const share = Math.max(0, Math.ceil((done.length + open.length) / learnDays) - done.length);
  const now = open.slice(0, share), later = open.slice(share);
  const chunk = (d: number) => {
    // Rounded up so, with more days than lectures, the lectures come first.
    const at = (k: number) => Math.ceil((k * later.length) / Math.max(1, learnDays - 1));
    return d === 0 ? lectureIds.filter((id) => done.includes(id) || now.includes(id)) : later.slice(at(d - 1), at(d));
  };
  const back = weak.filter((id) => learned[id]), freeDays = Math.max(1, learnDays - 1);
  return Array.from({ length: n }, (_, d) => {
    const tasks: PlanTask[] = [];
    const ids = d < learnDays ? chunk(d) : [];
    if (ids.length) tasks.push({ kind: 'learn', lectureIds: ids, ...(d === 0 && done.length && { done }) });
    const again = back.filter((_id, i) => d === (learnDays > 1 ? 1 + (i % freeDays) : 0));
    if (again.length) tasks.push({ kind: 'again', lectureIds: again });
    if (d >= n - practiceDays || (d === 0 && lectureIds.length > 0 && !open.length)) tasks.push({ kind: 'practice' });
    if (d > 0 || due > 0 || tasks[0]?.kind !== 'learn') tasks.splice(tasks.filter((t) => t.kind === 'learn' || t.kind === 'again').length, 0, { kind: 'review' });
    return { date: addDays(today, d), tasks };
  });
};

/** From this many lectures a day on, the plan says that it's a lot. */
export const FULL_DAY = 4;

/**
 * How ready, 0–100: mostly how many of the exam's flashcards are well known
 * (reviewed into box 2 or higher), plus the best practice-exam score. Without
 * any practice exam it tops out at 60, so the meter asks for one.
 */
export const readiness = (cardsTotal: number, cardsKnown: number, bestScore: number | null): number => {
  const cards = cardsTotal > 0 ? Math.min(1, cardsKnown / cardsTotal) : null;
  if (cards === null) return bestScore ?? 0;
  if (bestScore === null) return Math.round(cards * 60);
  return Math.round(cards * 60 + bestScore * 0.4);
};

/** The nearest exam that hasn't happened yet (today counts). */
export const nextExam = <E extends Pick<Exam, 'date'>>(exams: E[], today: string): E | undefined =>
  exams.filter((e) => daysUntil(e.date, today) >= 0).sort((a, b) => a.date.localeCompare(b.date))[0];

// Here and not in examPredict.ts, which brings the validation library along: Home needs this too.
const WEIGHT: Record<Likelihood, number> = { high: 3, medium: 2, low: 1 };
/** The exam's lectures, the ones the likely topics come from first (for the study plan). */
export const rankLectures = (ids: string[], topics: PredictedTopic[]): string[] => {
  const weight = new Map<string, number>();
  for (const t of topics) for (const e of t.evidence) weight.set(e.lectureId, (weight.get(e.lectureId) ?? 0) + WEIGHT[t.likelihood]);
  return ids.map((id, i) => ({ id, i, w: weight.get(id) ?? 0 })).sort((a, b) => b.w - a.w || a.i - b.i).map((x) => x.id);
};
