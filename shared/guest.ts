// "You're the guest": a podcast host who doesn't know the subject interviews the student about their
// own material. Explaining out loud to somebody who asks back teaches more than reading again
// (docs/nonstop/RESEARCH.md, cycle 47). The host never corrects during the talk; afterwards the student
// sees what came across, what to put right and what was left out. Code checks that every sentence
// "you said" was really said.
import { z } from 'zod';
import { MediaSourceSchema, cleanSpoken } from './media.js';
import { KeepCardsSchema, prepareCards } from './keep.js';
import type { Locale } from './locales.js';
import { MAX_ANSWER, MOST_QUESTIONS } from './interview.js';
import { canQuote, quoteFinder, quoteReader } from './quotes.js';
import { TONES } from './tone.js';
import { checkEquation, inLanguage } from './videoLesson.js';

const TurnSchema = z.object({ ask: z.string().max(800), /** "" when the student passed. */ answer: z.string().max(MAX_ANSWER) });
export type GuestTurn = z.infer<typeof TurnSchema>;

const base = { source: MediaSourceSchema, title: z.string().max(200), host: z.string().max(40), guest: z.string().max(40).optional() };
export const GuestAskInputSchema = z.object({ ...base, turns: z.array(TurnSchema).max(MOST_QUESTIONS - 1).default([]) });
export const GuestEndInputSchema = z.object({ ...base, turns: z.array(TurnSchema).min(1).max(MOST_QUESTIONS) });

const text = (max: number) => z.string().max(max).default('').catch('');
export const GuestAskSchema = z.object({
  /** What the host says about the last answer, before the next question. */
  react: text(300),
  ask: z.string().min(1).max(400),
  tone: z.enum(TONES).default('').catch(''),
});
export type GuestAsk = z.infer<typeof GuestAskSchema>;

export const GuestEndSchema = z.object({
  title: z.string().min(1).max(120),
  /** The host's last words. */
  goodbye: z.string().min(1).max(400),
  clear: z.array(z.object({ said: text(400), why: text(300) })).max(6).default([]).catch([]),
  mend: z.array(z.object({ said: text(400), right: text(500) })).max(6).default([]).catch([]),
  missing: z.array(z.object({ point: text(300), from: text(300) })).max(6).default([]).catch([]),
  cards: KeepCardsSchema,
});
export type GuestEnd = z.infer<typeof GuestEndSchema>;

/** Telling the student right or wrong in the middle ends the explaining. */
const JUDGES: Record<Locale, RegExp> = {
  en: /^(?:exactly|correct|right|that[’']?s (?:right|correct|wrong)|wrong|not quite|perfect|great (?:answer|job)|good (?:answer|job)|well done)\b/i,
  he: /^(?:בדיוק|נכון|לא נכון|מצוין|כל הכבוד|תשובה (?:טובה|מצוינת|יפה)|לא בדיוק)(?=[\s,.!]|$)/,
  ar: /^(?:بالضبط|صحيح|خطأ|ممتاز|أحسنت|إجابة (?:جيدة|رائعة|ممتازة)|ليس تمامًا)(?=[\s،.!]|$)/,
  ru: /^(?:именно|верно|неверно|правильно|неправильно|отлично|молодец|хороший ответ|не совсем)(?=[\s,.!]|$)/i,
};
const words = (s: string) => s.split(/\s+/).filter(Boolean).length;
const same = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

/** The host's next question: short, one at a time, new, and without a verdict. */
export const prepareAsk = (raw: GuestAsk, turns: GuestTurn[], locale: Locale): { output: GuestAsk; problems: string[]; usable: boolean } => {
  const problems: string[] = [];
  let react = turns.length ? cleanSpoken(raw.react) : '';
  const ask = cleanSpoken(raw.ask);
  if (JUDGES[locale].test(react)) { problems.push(`"react" judges the answer ("${react.slice(0, 60)}"). React to what was said, without calling it right or wrong.`); react = ''; }
  const questions = ask.match(/[?؟]/g)?.length ?? 0;
  if (questions !== 1) problems.push(questions ? 'Ask one question, not several.' : '"ask" is not a question.');
  if (words(ask) > 45) problems.push('"ask" is too long: at most 30 words.');
  const again = turns.some((t) => same(t.ask).includes(same(ask)));
  if (again) problems.push('This question was asked before. Ask another one.');
  const wrongLanguage = !inLanguage(`${react} ${ask}`, locale);
  if (wrongLanguage) problems.push('Wrong language.');
  return { output: { react, ask, tone: raw.tone }, problems, usable: questions > 0 && !again && !wrongLanguage };
};

/** The student's own words for a quote, or "" when they never said this. */
export const wordsOf = (answers: string[]) => {
  const finders = answers.map((a) => ({ a, find: quoteFinder(a) }));
  return (quote: string): string => {
    const short = same(quote);
    if (!short) return '';
    for (const { a, find } of finders) {
      const at = find(quote);
      if (at) return a.slice(at.from, at.to).replace(/\s+/g, ' ');
      if (words(short) < 4 && ` ${same(a)} `.includes(` ${short} `)) return quote.trim();
    }
    return '';
  };
};

const MOST = 3;
/** What the student sees afterwards. A quote they never said is dropped, because nothing is more unfair than being corrected for it. */
export const prepareEnd = (raw: GuestEnd, turns: GuestTurn[], locale: Locale, material?: string): { output: GuestEnd; problems: string[]; usable: boolean } => {
  const problems: string[] = [];
  const said = wordsOf(turns.map((t) => t.answer).filter(Boolean));
  const own = <T extends { said: string }>(list: T[], name: string, other: (x: T) => string): T[] => list.flatMap((x) => {
    const mine = said(x.said);
    if (!mine) problems.push(`"${name}": the guest never said "${x.said.slice(0, 80)}". Copy their exact words from one answer.`);
    return mine && other(x) ? [{ ...x, said: mine }] : [];
  });
  const mend = own(raw.mend, 'mend', (x) => x.right).map((x) => ({ said: x.said, right: cleanSpoken(x.right) })).slice(0, MOST);
  const wrong = new Set(mend.map((x) => same(x.said)));
  const clear = own(raw.clear, 'clear', (x) => x.why).filter((x) => !wrong.has(same(x.said))).map((x) => ({ said: x.said, why: cleanSpoken(x.why) })).slice(0, MOST);
  const read = canQuote(material) ? quoteReader(material) : () => '';
  const missing = raw.missing.map((x) => ({ point: cleanSpoken(x.point), from: x.from ? read(x.from) : '' })).filter((x) => x.point).slice(0, MOST);
  const goodbye = cleanSpoken(raw.goodbye), title = cleanSpoken(raw.title);
  const cards = prepareCards(raw.cards, { clean: (s) => s.trim(), isTrue: checkEquation, inLanguage: (s) => inLanguage(s, locale) });
  problems.push(...cards.problems);
  const any = clear.length + mend.length + missing.length > 0;
  if (!any) problems.push('Name at least one thing that came across, that needs putting right or that was left out.');
  const right = inLanguage([goodbye, ...clear.map((x) => x.why), ...mend.map((x) => x.right), ...missing.map((x) => x.point)].join(' '), locale);
  if (!right) problems.push('Wrong language.');
  return { output: { title, goodbye, clear, mend, missing, cards: cards.cards }, problems, usable: any && right && Boolean(goodbye && title) };
};
