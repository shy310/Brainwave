import type { Question } from '@shared/learn';
import { mistakeKey } from '@shared/mistakes';
import type { Asked } from './asked';
import type { StudyLecture } from '@/features/lectures/repo';
import { buildGame, shuffle, type Rand } from '@/features/game/game';

export const PRACTICE_SIZE = 12;

export interface PracticeQuestion { question: Question; lectureId: string }

/** Every question the lectures have: flashcards as 4-option questions, and their own quiz questions. Written answers are left out (they need AI grading). */
export const practicePool = (lectures: StudyLecture[], title: (l: StudyLecture) => string, from: (title: string) => string, rand: Rand = Math.random): PracticeQuestion[] => {
  const all: PracticeQuestion[] = buildGame(lectures, title, rand, Infinity).map((g) => ({
    lectureId: g.lectureId,
    question: {
      ...(g.quiz ?? {}), kind: 'choice', prompt: g.prompt, options: g.options, correctIndex: g.correct, answer: g.options[g.correct] ?? '',
      accepted: [], check: '', hint: g.quiz?.hint ?? '', explanation: g.quiz?.explanation || from(g.from),
    },
  }));
  for (const l of lectures) {
    for (const q of l.quiz?.questions ?? []) if (q.kind === 'input' && q.answer.trim()) all.push({ lectureId: l.id, question: { ...q, explanation: q.explanation || from(title(l)) } });
  }
  // A flashcard and a quiz question can ask the same thing in the same words.
  return [...new Map(all.map((p) => [mistakeKey(p.lectureId, p.question.prompt), p])).values()];
};

/**
 * A practice exam covers what the exam covers: the lectures take turns, so a long one doesn't push out a short one.
 * New questions come first, then the ones asked longest ago; lectures that were asked about least go first.
 */
export const practiceExam = (pool: PracticeQuestion[], asked: Asked[] = [], rand: Rand = Math.random, size = PRACTICE_SIZE): PracticeQuestion[] => {
  const place = new Map(asked.map((a, i) => [a.k, i]));
  const when = (p: PracticeQuestion) => place.get(mistakeKey(p.lectureId, p.question.prompt)) ?? -1;
  const piles = new Map<string, PracticeQuestion[]>();
  for (const p of shuffle(pool, rand)) piles.set(p.lectureId, [...(piles.get(p.lectureId) ?? []), p]);
  const times = (id: string) => asked.filter((a) => a.l === id).length;
  const turns = [...piles.entries()].sort(([a], [b]) => times(a) - times(b)).map(([, pile]) => pile.sort((a, b) => when(a) - when(b)));
  const out: PracticeQuestion[] = [];
  for (let i = 0; out.length < size && turns.some((x) => i < x.length); i++) for (const pile of turns) if (i < pile.length && out.length < size) out.push(pile[i]);
  return shuffle(out, rand);
};

export * from './asked';
