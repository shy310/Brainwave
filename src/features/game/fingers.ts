import { mixAnswers } from '@shared/fairQuiz';
import type { Question } from '@shared/learn';
import type { FingerQuestion } from './fingerQuestions';

/** One hand is enough, and with two answers there is still something to disagree about. */
export const MOST_FINGERS = 5, ROUND = 5;
const usable = (q: Question) => q.kind === 'choice' && q.options.length >= 2 && q.options.length <= MOST_FINGERS && q.options[q.correctIndex] !== undefined;

/** Up to five questions for a round, in another order each time. */
export const fingerRound = (questions: readonly Question[], random: () => number = Math.random): Question[] => {
  const all = questions.filter(usable);
  for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
  return all.slice(0, ROUND).map((q) => mixAnswers(q, random));
};
export const asQuestion = (q: FingerQuestion): Question => ({ kind: 'choice', prompt: q.prompt, options: [...q.options], correctIndex: 0, answer: q.options[0], accepted: [], check: '', hint: '', explanation: q.explanation });
/** Enough of them for a round worth sitting down for. */
export const canPlay = (questions?: readonly Question[] | null) => (questions ?? []).filter(usable).length >= 3;
