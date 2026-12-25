// Weak spots: questions the student got wrong (in lecture quizzes, practice
// exams and folder quizzes) and flashcards they keep forgetting, practised
// together until they stick. Pure and tested.
import type { Question } from './learn.js';
import type { CardState } from './srs.js';

/** Right this many times in a row after a miss, with a rest in between, and it's no longer a weak spot. */
export const RESOLVE_STREAK = 2;
/**
 * After a right answer a question rests: two days, a bit less so the same hour of the day is late enough.
 * Right twice in one minute proves little; put right today, a good part is wrong again a week later.
 */
export const REST_MS = 40 * 3_600_000;
export const SESSION_SIZE = 10;

export interface Mistake {
  key: string;
  lectureId: string | null;
  question: Question;
  /** Times answered wrong. */
  wrong: number;
  /** Right answers in a row since the last miss. */
  streak: number;
  lastWrong: number;
  resolved: boolean;
  /** What the student said when it went wrong the last time. */
  picked?: string;
  /** When the right answer came that it rests after. */
  rightAt?: number;
}

/** A stable key for a question (its lecture and wording). */
export const mistakeKey = (lectureId: string | null, prompt: string): string => {
  let h = 5381;
  const s = `${lectureId ?? '-'}|${prompt.trim().toLowerCase()}`;
  for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
  return `q${h.toString(36)}${s.length.toString(36)}`;
};

/**
 * What an answer does to a question's record: a miss adds (or reopens) it, a
 * right answer counts toward clearing it. A right answer to a question never
 * missed leaves no record.
 */
export const recordAnswer = (prev: Mistake | undefined, question: Question, lectureId: string | null, correct: boolean, now: number, given?: string): Mistake | undefined => {
  if (!prev) {
    if (correct) return undefined;
    return { key: mistakeKey(lectureId, question.prompt), lectureId, question, wrong: 1, streak: 0, lastWrong: now, resolved: false, picked: given };
  }
  if (!correct) return { ...prev, question, wrong: prev.wrong + 1, streak: 0, lastWrong: now, resolved: false, picked: given, rightAt: undefined };
  // Practised again while it rests: that says nothing new.
  if (prev.resolved || isResting(prev, now)) return prev;
  const streak = prev.streak + 1;
  return { ...prev, streak, rightAt: now, resolved: streak >= RESOLVE_STREAK };
};

/** Right once, and waiting to be asked again. (Answers from before this was kept have no time: they don't rest.) */
export const isResting = (m: Mistake, now: number) => !m.resolved && m.streak > 0 && m.rightAt !== undefined && now < m.rightAt + REST_MS;

/** Answered right often enough since. One that was put aside by hand is off the list too, but proves nothing. */
export const isFixed = (m: Mistake) => m.resolved && m.streak >= RESOLVE_STREAK;

/** What was sorted out, the newest first. */
export const fixedMistakes = (all: Mistake[]): Mistake[] => all.filter(isFixed).sort((a, b) => (b.rightAt ?? b.lastWrong) - (a.rightAt ?? a.lastWrong));

export const rightAnswer = (q: Question): string => (q.kind === 'choice' ? q.options[q.correctIndex] ?? q.answer : q.answer);

/** Flashcards the student keeps forgetting: forgotten at least once and not yet well known. */
export const isWeakCard = (s: CardState | undefined) => !!s && s.lapses > 0 && s.box <= 1;

/** Open weak spots, most missed and most recent first. */
export const openMistakes = (all: Mistake[]): Mistake[] =>
  all.filter((m) => !m.resolved).sort((a, b) => b.wrong - a.wrong || b.lastWrong - a.lastWrong);

/** A weak card that was right the last time waits for its day, like everywhere else. */
export const cardRests = (s: CardState, now: number) => s.box > 0 && s.due > now;

/** One practice round: missed questions and weak flashcards taken in turns, up to `size`. */
export const weakSession = <A, B>(mistakes: A[], cards: B[], size = SESSION_SIZE): (A | B)[] => {
  const out: (A | B)[] = [];
  for (let i = 0; out.length < size && (i < mistakes.length || i < cards.length); i++) {
    if (i < mistakes.length) out.push(mistakes[i]);
    if (out.length < size && i < cards.length) out.push(cards[i]);
  }
  return out;
};
