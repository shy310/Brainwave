/**
 * Questions that can't be guessed from how they look: the right answer isn't always in the same place, and it isn't the only long one.
 * AI-written questions often fail at both (docs/nonstop/RESEARCH.md, cycle 26).
 */
import type { Question } from './learn.js';
import { sumProblems } from './math/claims.js';
import { regex } from './regex.js';

type Rand = () => number;

/** Texts that point at an answer by its place ("option B", "the second answer"). Moving the answers would make them wrong. */
const PLACE = regex([
  String.raw`(?<!\p{L})(options?|answers?|choices?)\s*\(?[A-F]\)?(?![\p{L}\p{N}])`, String.raw`(?<!\p{L})(both|neither|either)\s+\(?[A-F]\)?\s+(and|nor|or)\s`,
  String.raw`(?<!\p{L})(first|second|third|fourth|last)\s+(option|answer|choice)`,
  String.raw`(תשובה|תשובות|אפשרות)\s+[א-ו]['׳]?(?!\p{L})`, String.raw`(תשובה|אפשרות)\s+ה(ראשונה|שנייה|שניה|שלישית|רביעית|אחרונה)`,
  String.raw`(الخيار|الإجابة|الاختيار)\s+[أابتثجدهـ](?!\p{L})`, String.raw`(الخيار|الإجابة|الاختيار)\s+ال(أول|ثاني|ثالث|رابع|أخير)`,
  String.raw`(?<!\p{L})(вариант\p{L}*|ответ\p{L}*)\s+[А-ЕA-F](?![\p{L}\p{N}])`, String.raw`(перв|втор|трет|четв[её]рт|последн)\p{L}*\s+(вариант|ответ)`,
].join('|'), 'iu');
// Case matters for the single letters: "answer a question" doesn't point at anything.
const LOWER = regex(String.raw`(?<!\p{L})([Oo]ptions?|[Aa]nswers?|[Cc]hoices?|[Ee]ither|[Bb]oth|[Nn]either)\s+a\s|([Вв]ариант\p{L}*|[Оо]твет\p{L}*)\s+[а-е]\s`, 'gu');
// Quizzes saved long ago can miss a field.
const pointsAtPlace = (q: Question) =>
  [q.prompt, q.explanation, q.hint, ...(q.moreHints ?? []), ...(q.whyNot ?? []), ...q.options].some((s) => s && PLACE.test(s.replace(LOWER, ' ')));

/** The same question with its answers in another order. */
export const mixAnswers = (q: Question, rand: Rand = Math.random): Question => {
  if (q.kind !== 'choice' || q.options[q.correctIndex] === undefined || pointsAtPlace(q)) return q;
  const order = q.options.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  return {
    ...q, options: order.map((i) => q.options[i]), correctIndex: order.indexOf(q.correctIndex),
    ...(q.whyNot?.length === q.options.length ? { whyNot: order.map((i) => q.whyNot![i]) } : {}),
  };
};

/** How long an answer looks on screen: LaTeX commands aren't text. */
const looks = (s: string) => s.replace(/\\[a-zA-Z]+/g, 'x').replace(/[${}\\*_`]/g, '').trim().length;

/** The right answer is clearly longer than every wrong one, so a student can pick it without knowing. */
export const givesAway = (q: Question): boolean => {
  if (q.kind !== 'choice' || q.options.length < 3) return false;
  const right = looks(q.options[q.correctIndex] ?? ''), longest = Math.max(...q.options.filter((_, i) => i !== q.correctIndex).map(looks));
  return right >= longest * 1.4 && right >= longest + 12;
};

/**
 * Take `count` questions out of a few more, in the same order. The ones that give themselves away go first, then from the
 * kind there is most of. Written questions stand at the end, so simply cutting the list would always lose them.
 */
export const pickQuestions = (questions: Question[], count: number): Question[] => {
  const left = [...questions];
  while (left.length > count) {
    const easy = left.findIndex(givesAway);
    if (easy >= 0) { left.splice(easy, 1); continue; }
    const of = (kind: Question['kind']) => left.flatMap((q, i) => (q.kind === kind ? [i] : []));
    const most = [of('choice'), of('input'), of('open')].sort((a, b) => b.length - a.length)[0];
    left.splice(most[Math.floor(most.length / 2)], 1);
  }
  return left;
};

/** What the model should put right. Asked only when it is worth a second call: at least two, and more than a third. */
export const quizProblems = (questions: Question[]): string[] => {
  const easy = questions.filter(givesAway), choices = questions.filter((q) => q.kind === 'choice').length;
  // Wrong options and the reasons against them may hold a wrong sum on purpose; what explains the answer may not.
  const sums = sumProblems(questions.flatMap((q) => [q.explanation, q.hint, ...(q.moreHints ?? [])]));
  return easy.length >= 2 && easy.length * 3 > choices
    ? sums.concat(easy.map((q) => `"${q.prompt.slice(0, 120)}": the correct option is much longer than the others, so it can be guessed. Make all options about equally long and detailed.`)) : sums;
};
