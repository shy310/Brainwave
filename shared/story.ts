import type { Locale } from './locales.js';
import { seeded } from './numbers.js';

// "Story in bars": from a story to the picture that tells it, and only then to a sum.
// The words mislead ("more" can mean take away), the picture doesn't. Numbers and wrong pictures are made here.

export type StoryPart = 'join' | 'compare' | 'groups';
export const STORY_PARTS: StoryPart[] = ['join', 'compare', 'groups'];
export const STORY_ROUNDS = 6;

/** The first number of the story, the second one, and what is asked. */
export type Tag = 'a' | 'b' | '?';
export type Pic =
  | { shape: 'parts'; whole: Tag; parts: [Tag, Tag] }
  | { shape: 'compare'; long: Tag; short: Tag; gap: Tag }
  | { shape: 'groups'; total: Tag; count: Tag; each: Tag }
  | { shape: 'times'; many: Tag; one: Tag; times: Tag };
/** What a wrong picture gets wrong: what is everything together, who has more, "8 more" read as "8", and so on. */
export type Slip = 'whole' | 'longer' | 'onlyGap' | 'together' | 'once' | 'notTimes';
/** The word in the story points at the wrong sum. */
export type Trap = 'moreButMinus' | 'fewerButPlus' | 'timesButDivide';

const P = (whole: Tag, x: Tag, y: Tag): Pic => ({ shape: 'parts', whole, parts: [x, y] });
const C = (long: Tag, short: Tag, gap: Tag): Pic => ({ shape: 'compare', long, short, gap });
const G = (total: Tag, count: Tag, each: Tag): Pic => ({ shape: 'groups', total, count, each });
const T = (many: Tag, one: Tag, times: Tag): Pic => ({ shape: 'times', many, one, times });

interface Plan { part: StoryPart; right: Pic; wrong: [Pic, Slip][]; trap?: Trap }
/** In every part from the easiest to the trickiest. */
export const STORIES = {
  both: { part: 'join', right: P('?', 'a', 'b'), wrong: [[P('a', 'b', '?'), 'whole'], [P('b', 'a', '?'), 'whole']] },
  left: { part: 'join', right: P('a', 'b', '?'), wrong: [[P('?', 'a', 'b'), 'whole'], [P('b', 'a', '?'), 'whole']] },
  part: { part: 'join', right: P('a', 'b', '?'), wrong: [[P('?', 'a', 'b'), 'whole'], [P('b', 'a', '?'), 'whole']] },
  came: { part: 'join', right: P('b', 'a', '?'), wrong: [[P('?', 'a', 'b'), 'whole'], [P('a', 'b', '?'), 'whole']], trap: 'moreButMinus' },
  gaveStart: { part: 'join', right: P('?', 'a', 'b'), wrong: [[P('a', 'b', '?'), 'whole'], [P('b', 'a', '?'), 'whole']], trap: 'fewerButPlus' },
  gotStart: { part: 'join', right: P('b', 'a', '?'), wrong: [[P('?', 'a', 'b'), 'whole'], [P('a', 'b', '?'), 'whole']], trap: 'moreButMinus' },
  moreThan: { part: 'compare', right: C('?', 'a', 'b'), wrong: [[C('a', '?', 'b'), 'longer'], [C('a', 'b', '?'), 'onlyGap']] },
  fewerThan: { part: 'compare', right: C('a', '?', 'b'), wrong: [[C('?', 'a', 'b'), 'longer'], [C('a', 'b', '?'), 'onlyGap']] },
  gap: { part: 'compare', right: C('a', 'b', '?'), wrong: [[P('?', 'a', 'b'), 'together'], [C('b', 'a', '?'), 'longer']], trap: 'moreButMinus' },
  moreTrap: { part: 'compare', right: C('a', '?', 'b'), wrong: [[C('?', 'a', 'b'), 'longer'], [C('a', 'b', '?'), 'onlyGap']], trap: 'moreButMinus' },
  fewerTrap: { part: 'compare', right: C('?', 'a', 'b'), wrong: [[C('a', '?', 'b'), 'longer'], [C('a', 'b', '?'), 'onlyGap']], trap: 'fewerButPlus' },
  catchUp: { part: 'compare', right: C('b', 'a', '?'), wrong: [[P('?', 'a', 'b'), 'together'], [C('a', 'b', '?'), 'longer']], trap: 'moreButMinus' },
  boxes: { part: 'groups', right: G('?', 'a', 'b'), wrong: [[G('b', 'a', '?'), 'whole'], [P('?', 'a', 'b'), 'once']] },
  share: { part: 'groups', right: G('a', 'b', '?'), wrong: [[G('?', 'b', 'a'), 'whole'], [P('a', 'b', '?'), 'once']] },
  pack: { part: 'groups', right: G('a', '?', 'b'), wrong: [[G('?', 'a', 'b'), 'whole'], [P('a', 'b', '?'), 'once']] },
  timesMore: { part: 'groups', right: T('?', 'a', 'b'), wrong: [[T('a', '?', 'b'), 'longer'], [C('?', 'a', 'b'), 'notTimes']] },
  timesHow: { part: 'groups', right: T('a', 'b', '?'), wrong: [[T('b', 'a', '?'), 'longer'], [C('a', 'b', '?'), 'notTimes']] },
  timesTrap: { part: 'groups', right: T('a', '?', 'b'), wrong: [[T('?', 'a', 'b'), 'longer'], [C('a', '?', 'b'), 'notTimes']], trap: 'timesButDivide' },
} as const satisfies Record<string, Plan>;
export type StoryKind = keyof typeof STORIES;
export const STORY_KINDS = Object.keys(STORIES) as StoryKind[];
export const planOf = (kind: StoryKind): Plan => STORIES[kind];

export type Op = '+' | '−' | '×' | '÷';
export interface StorySum { x: number; op: Op; y: number; value: number }
export interface StoryTask {
  kind: StoryKind;
  /** Which of the two stories of this kind. */
  variant: 0 | 1;
  values: Record<Tag, number>;
  /** The right picture and the wrong ones, mixed. */
  pics: { pic: Pic; slip?: Slip }[];
  sums: StorySum[];
}

const work = (x: number, op: Op, y: number): StorySum => ({ x, op, y, value: op === '+' ? x + y : op === '−' ? x - y : op === '×' ? x * y : x / y });
/** The sum that finds what is asked, read from the picture. */
export const sumFor = (pic: Pic, v: Record<Tag, number>): StorySum => {
  switch (pic.shape) {
    case 'parts': return pic.whole === '?' ? work(v[pic.parts[0]], '+', v[pic.parts[1]]) : work(v[pic.whole], '−', v[pic.parts.find((p) => p !== '?')!]);
    case 'compare': return pic.long === '?' ? work(v[pic.short], '+', v[pic.gap]) : work(v[pic.long], '−', v[pic.short === '?' ? pic.gap : pic.short]);
    case 'groups': return pic.total === '?' ? work(v[pic.count], '×', v[pic.each]) : work(v[pic.total], '÷', v[pic.count === '?' ? pic.each : pic.count]);
    case 'times': return pic.many === '?' ? work(v[pic.one], '×', v[pic.times]) : work(v[pic.many], '÷', v[pic.one === '?' ? pic.times : pic.one]);
  }
};

/** Numbers a noun can follow in all four languages without a special form (no 1, 2, 21, 31 …). */
export const plain = (n: number) => n >= 3 && (n === 11 || n % 10 !== 1);

const numbersFor = (kind: StoryKind, small: boolean, random: () => number): Record<Tag, number> => {
  const between = (lo: number, hi: number) => lo + Math.floor(random() * (hi - lo + 1));
  const pic = planOf(kind).right;
  for (;;) {
    const v: Record<Tag, number> = { a: 0, b: 0, '?': 0 };
    if (pic.shape === 'parts' || pic.shape === 'compare') {
      const whole = small ? between(8, 20) : between(22, 80), x = between(3, whole - 3);
      const [w, p, q] = pic.shape === 'parts' ? [pic.whole, ...pic.parts] : [pic.long, pic.short, pic.gap];
      // The two bars of a comparison shouldn't be almost the same, or one of them a crumb.
      if (pic.shape === 'compare' && (x < whole * 0.35 || x > whole * 0.8)) continue;
      v[w] = whole; v[p] = x; v[q] = whole - x;
    } else {
      const [w, p, q] = pic.shape === 'groups' ? [pic.total, pic.count, pic.each] : [pic.many, pic.one, pic.times];
      const top = small ? 5 : 9, x = between(3, top), y = pic.shape === 'times' ? between(3, small ? 4 : 5) : between(3, top);
      v[w] = x * y; v[p] = x; v[q] = y;
    }
    if (plain(v.a) && plain(v.b) && new Set(Object.values(v)).size === 3) return v;
  }
};

const mixed = <X,>(xs: X[], random: () => number): X[] => xs.map((x) => [random(), x] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);

export const makeStory = (kind: StoryKind, small: boolean, random: () => number): StoryTask => {
  const plan = planOf(kind), values = numbersFor(kind, small, random), right = sumFor(plan.right, values);
  const { x, y } = right, [hi, lo] = x > y ? [x, y] : [y, x];
  const others = plan.part !== 'groups' ? [right.op === '+' ? work(hi, '−', lo) : work(x, '+', y)]
    : right.op === '×' ? [work(x, '+', y), work(hi, '−', lo)] : [work(x, '×', y), work(x, '−', y)];
  // Two ways to the same number: nobody could be told that one of them is wrong.
  if (others.some((o) => o.value === right.value)) return makeStory(kind, small, random);
  return { kind, variant: random() < 0.5 ? 0 : 1, values, pics: mixed([{ pic: plan.right }, ...plan.wrong.map(([pic, slip]) => ({ pic, slip }))], random), sums: mixed([right, ...others], random) };
};
export const makeStories = (part: StoryPart, small: boolean, seed: string): StoryTask[] => {
  const random = seeded(seed);
  return STORY_KINDS.filter((k) => planOf(k).part === part).map((k) => makeStory(k, small, random));
};

/**
 * A story cut into words and numbers. "{a|few|many}" is the number and the form of the noun that follows it.
 * `values` null: the numbers are still hidden, so the noun stands as after "several".
 */
export const piecesOf = (text: string, values: Record<Tag, number> | null, locale: Locale): { tag?: 'a' | 'b'; text: string }[] =>
  text.split(/(\{[ab][^}]*\})/).filter(Boolean).map((s) => {
    const m = /^\{([ab])(?:\|([^|}]*)\|([^}]*))?\}$/.exec(s);
    if (!m) return { text: s };
    const tag = m[1] as 'a' | 'b', n = values?.[tag];
    const few = locale === 'ar' ? n === undefined || (n % 100 >= 3 && n % 100 <= 10) : n !== undefined && n % 10 >= 2 && n % 10 <= 4 && (n < 12 || n > 14);
    return { tag, text: m[2] === undefined ? '' : ` ${few ? m[2] : m[3]}` };
  });
/** The whole story in words, for a voice. `several` is said for a number that is still hidden. */
export const storyLine = (text: string, values: Record<Tag, number> | null, locale: Locale, several: string): string =>
  piecesOf(text, values, locale).map((p) => (p.tag ? (values ? String(values[p.tag]) : several) : '') + p.text).join('');
