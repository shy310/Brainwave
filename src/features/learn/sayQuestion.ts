import type { Question } from '@shared/learn';
import type { Locale } from '@shared/locales';
import { guessLanguage } from '@shared/words';
import type { Line } from '@/features/media/sayAll';
import { linesOf } from '@/features/reading/sayText';

/** One sentence, and what lights up while it is said: the question, or an answer by its place. */
export interface Bit extends Line { at: 'q' | number | 'more' }

/** The language a question is written in. Sums have no letters: they are read in the student's language. */
export const questionLang = (q: Question, locale: Locale): string => {
  const all = [q.prompt, ...q.options].join('\n').replace(/\$[^$]*\$/g, ' ');
  return /\p{L}{2}/u.test(all) ? guessLanguage([all]) : locale;
};

export const bitsOf = (at: Bit['at'], text: string, main: string): Bit[] => linesOf(text, main).map((l) => ({ at, ...l }));

/** The question, then its answers in the order they stand in. */
export const questionBits = (q: Question, main: string): Bit[] => [
  ...bitsOf('q', q.prompt, main),
  ...(q.kind === 'choice' ? q.options.flatMap((o, i) => bitsOf(i, o, main)) : []),
];
