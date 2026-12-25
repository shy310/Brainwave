// The warm-up in Wave's speech bubble: three questions a day from the student's own material.
// Which questions is decided here (pure and tested); WarmUp.tsx shows them.
import { mixAnswers } from '@shared/fairQuiz';
import type { StudyLecture } from '@/features/lectures/repo';
import type { Question } from '@shared/learn';
import type { Mistake } from '@shared/mistakes';
import { cardKey, type CardState } from '@shared/srs';
import { storage } from '@/lib/storage';

export const WARM_UP = 3;
/** Longer than this doesn't fit in a speech bubble. */
const MAX_PROMPT = 160, MAX_OPTION = 80;

export interface WarmUpQuestion {
  prompt: string;
  options: string[];
  correct: number;
  lectureId: string | null;
  /** Lecture title, or empty when it's gone. */
  from: string;
  /** A flashcard goes back into Review when it's missed. */
  card?: { key: string; lectureId: string };
  /** A quiz question counts in "Practice what you missed". */
  quiz?: Question;
}

type Rand = () => number;
const shuffle = <T,>(xs: T[], rand: Rand): T[] => {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
const norm = (s: string) => s.trim().toLocaleLowerCase();
const fits = (prompt: string, options: string[]) => prompt.length <= MAX_PROMPT && options.every((o) => o.trim() && o.length <= MAX_OPTION);

const fromQuiz = (saved: Question, lectureId: string | null, from: string, rand: Rand, q = mixAnswers(saved, rand)): WarmUpQuestion | null =>
  q.kind === 'choice' && q.options.length >= 2 && q.options[q.correctIndex] !== undefined && fits(q.prompt, q.options)
    ? { prompt: q.prompt, options: q.options, correct: q.correctIndex, lectureId, from, quiz: q } : null;

/**
 * Up to three questions, most useful first: something missed before, a card that is due, then
 * something from the newest lectures. From different lectures where possible. A card's wrong answers
 * come from its own lecture, because an answer from another subject gives itself away.
 */
export const pickWarmUp = (
  pool: StudyLecture[], states: Map<string, CardState>, mistakes: Mistake[], title: (l: StudyLecture) => string, now: number, rand: Rand = Math.random,
): WarmUpQuestion[] => {
  const newest = [...pool].sort((a, b) => b.created_at.localeCompare(a.created_at));
  const titles = new Map(pool.map((l) => [l.id, title(l)]));

  const missed = mistakes.map((m) => fromQuiz(m.question, m.lectureId, (m.lectureId && titles.get(m.lectureId)) || '', rand)).filter((q) => q !== null);
  const due: { at: number; q: WarmUpQuestion }[] = [];
  const recent: WarmUpQuestion[] = [];
  for (const l of newest) {
    const from = titles.get(l.id)!;
    const cards = l.flashcards?.cards ?? [];
    const backs = [...new Map(cards.map((c) => [norm(c.back), c.back])).values()].filter((b) => b.length <= MAX_OPTION);
    const fresh: WarmUpQuestion[] = [];
    for (const c of cards) {
      // The same front twice has two right answers.
      if (cards.filter((x) => norm(x.front) === norm(c.front)).length > 1) continue;
      const wrong = shuffle(backs.filter((b) => norm(b) !== norm(c.back)), rand).slice(0, 2);
      if (wrong.length < 2 || !fits(c.front, [c.back])) continue;
      const options = shuffle([c.back, ...wrong], rand);
      const key = cardKey(l.id, c.front);
      const q: WarmUpQuestion = { prompt: c.front, options, correct: options.indexOf(c.back), lectureId: l.id, from, card: { key, lectureId: l.id } };
      const s = states.get(key);
      if (s && s.due <= now) due.push({ at: s.due, q });
      else if (!s) fresh.push(q);
    }
    for (const quiz of l.quiz?.questions ?? []) { const q = fromQuiz(quiz, l.id, from, rand); if (q) fresh.push(q); }
    recent.push(...shuffle(fresh, rand));
  }
  const lists = [missed, due.sort((a, b) => a.at - b.at).map((d) => d.q), recent];

  const out: WarmUpQuestion[] = [];
  const taken = new Set<string>();
  // One from each list in turn, first only from lectures not used yet.
  for (const anyLecture of [false, true]) {
    for (let moved = true; moved && out.length < WARM_UP;) {
      moved = false;
      for (const list of lists) {
        if (out.length >= WARM_UP) break;
        const q = list.find((x) => !taken.has(norm(x.prompt)) && (anyLecture || !out.some((o) => o.lectureId === x.lectureId)));
        if (!q) continue;
        out.push(q); taken.add(norm(q.prompt)); moved = true;
      }
    }
  }
  return out.length === WARM_UP ? out : [];
};

const KEY = 'bw.warmup';
export interface WarmUpDay { day: string; answered: number; right: number }
/** How far today's warm-up is. A new day starts a new one; nothing is counted across days. */
export const warmUpToday = (day: string): WarmUpDay => {
  try {
    const s = JSON.parse(storage.get(KEY) ?? 'null') as WarmUpDay | null;
    if (s?.day === day && Number.isInteger(s.answered) && Number.isInteger(s.right)) return s;
  } catch { /* unreadable: start again */ }
  return { day, answered: 0, right: 0 };
};
export const saveWarmUp = (d: WarmUpDay) => storage.set(KEY, JSON.stringify(d));
