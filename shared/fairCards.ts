/**
 * Flashcards worth learning. AI-made decks fail in a few ways that code can see: the same card twice, a question that already
 * holds its answer, a question nobody understands without the lecture in their head, and a page of text as the answer
 * (docs/nonstop/RESEARCH.md, cycle 83).
 */
import type { Flashcards } from './lectures.js';
import { sumProblems } from './math/claims.js';
import { regex } from './regex.js';

type Card = Flashcards['cards'][number];

const words = (s: string) => s.toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) ?? [];
/** Signs count: "$2 + 3$" and "$2 - 3$" are two cards. */
const same = (s: string) => s.toLowerCase().replace(/[\s.,:;?!؟،؛$"“”„«»]+/g, ' ').trim();

/** The answer stands in the question, word for word. A choice between two things has to name both. */
export const tellsItself = ({ front, back }: Card): boolean => {
  const b = words(back);
  // One short word can be there by chance ("What does the word “cell” come from?").
  if (b.length < 2 || b.length > 8 || b.join('').length < 8 || /[$=\\]/.test(back)) return false;
  if (CHOICE.test(front)) return false;
  return ` ${words(front).join(' ')} `.includes(` ${b.join(' ')} `);
};
const CHOICE = regex(String.raw`(?<!\p{L})(or|true|או|נכון|أم|أو|صح|или|верно|правда)(?!\p{L})`, 'iu');

/** Points at the lecture instead of asking about the world: next month nobody knows what "the example" was. */
const POINTS_BACK = [
  regex(String.raw`(?<!\p{L})(in|from|during|according to) (the|this|today['’]s) (lecture|lesson|class|transcript|slides?|text|passage)(?!\p{L})`, 'iu'),
  regex(String.raw`(?<!\p{L})the (lecturer|speaker|professor) (say|said|mention|give|gave|use|call|describe|recommend)`, 'iu'),
  regex(String.raw`(?<!\p{L})(mentioned|discussed|shown|described) (above|earlier|in class)`, 'iu'),
  regex(String.raw`(?<!\p{L})(ב|לפי ה|על פי ה|במהלך ה)(הרצאה|שיעור|תמלול|מצגת)(?!\p{L})`, 'iu'),
  regex(String.raw`(?<!\p{L})ש?ה(מרצה|מורה) (אמר|אמרה|הזכיר|הזכירה|הציג|הציגה|נתן|נתנה)`, 'iu'),
  regex(String.raw`(في|حسب|خلال|وفق) (هذه |هذا )?(المحاضرة|الدرس|الشرائح)(?!\p{L})`, 'iu'),
  regex(String.raw`(ذكر|ذكره|قال|قاله|أعطى|أعطاه) (المحاضر|المعلم|الأستاذ)`, 'iu'),
  regex(String.raw`(?<!\p{L})(в|на|из) (этой |этом |нашей )?(лекци[ияю]|уроке|слайд\p{L}*)(?!\p{L})`, 'iu'),
  regex(String.raw`(?<!\p{L})(лектор|преподаватель) (сказал|упомянул|привёл|привел|назвал)`, 'iu'),
];

const LONG = 60;

/** The deck without second copies and without cards that ask nothing. Progress is kept by the question, so two copies would share it. */
export const tidyCards = (cards: Card[]): Card[] => {
  const seen = new Set<string>();
  const left = cards.filter((c) => {
    const key = same(c.front);
    if (seen.has(key) || tellsItself(c)) return false;
    seen.add(key);
    return true;
  });
  return left.length ? left : cards;
};

/** What the model should put right. A wrong sum is always worth a second call; the rest only when it is more than a fifth of the deck. */
export const cardProblems = (cards: Card[]): string[] => {
  const slips = cards.flatMap((c) => {
    const why = tellsItself(c) ? 'the answer already stands in the question.'
      : POINTS_BACK.some((r) => r.test(c.front)) ? 'it only makes sense to someone who has just heard the lecture. Name the thing itself.'
      : (c.front.match(/[?؟]/g)?.length ?? 0) > 1 ? 'it asks more than one question. Make one card for each.'
      : words(c.back).length > LONG ? 'the answer is too long to remember. Ask for one thing and answer in 1–2 sentences.' : '';
    return why ? [`Card "${c.front.slice(0, 120)}": ${why}`] : [];
  });
  return sumProblems(cards.map((c) => c.back)).concat(slips.length > 1 && slips.length * 5 > cards.length ? slips : []);
};
