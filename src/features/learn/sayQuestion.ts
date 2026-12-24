import type { Question } from '@shared/learn';
import type { Locale } from '@shared/locales';
import { guessLanguage } from '@shared/words';
import { parseInline } from '@/lib/rich';
import { langOf, sentencesOf } from '@/features/reading/sayText';

/** One sentence, and what lights up while it is said: the question, or an answer by its place. */
export interface Bit { at: 'q' | number | 'more'; text: string; lang: string; /** The last sentence of its part. */ last: boolean }

/** The language a question is written in. Sums have no letters: they are read in the student's language. */
export const questionLang = (q: Question, locale: Locale): string => {
  const all = [q.prompt, ...q.options].join('\n').replace(/\$[^$]*\$/g, ' ');
  return /\p{L}{2}/u.test(all) ? guessLanguage([all]) : locale;
};

export const bitsOf = (at: Bit['at'], text: string, main: string): Bit[] => {
  const lang = langOf(text, main);
  const nodes = parseInline(text);
  const said = sentencesOf(nodes, lang);
  return said.map((x, i) => ({ at, text: x, lang, last: i === said.length - 1 }));
};

/** The question, then its answers in the order they stand in. */
export const questionBits = (q: Question, main: string): Bit[] => [
  ...bitsOf('q', q.prompt, main),
  ...(q.kind === 'choice' ? q.options.flatMap((o, i) => bitsOf(i, o, main)) : []),
];
