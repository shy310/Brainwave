import type { Locale } from './locales.js';

// "Wave's shop": who has more money, paying exactly, and giving change.
// Every task is made and checked here, so a price can always be paid with the coins in the purse.

export type CoinPart = 'more' | 'pay' | 'change';
export const COIN_PARTS: CoinPart[] = ['more', 'pay', 'change'];
export const COIN_ROUNDS = 6;

export interface Coin { value: number; /** Across, in millimetres: the real ones, because a bigger coin is not always worth more. */ mm: number; look: 'copper' | 'silver' | 'gold' | 'ring' }
/** US cents, shekels and roubles. Arabic is spoken in many countries with different coins, so there it is a made-up set like the shekels. */
const SHEKELS: Coin[] = [{ value: 1, mm: 18, look: 'silver' }, { value: 2, mm: 21.6, look: 'silver' }, { value: 5, mm: 24, look: 'silver' }, { value: 10, mm: 23, look: 'ring' }];
export const COINS: Record<Locale, Coin[]> = {
  en: [{ value: 1, mm: 19.1, look: 'copper' }, { value: 5, mm: 21.2, look: 'silver' }, { value: 10, mm: 17.9, look: 'silver' }, { value: 25, mm: 24.3, look: 'silver' }],
  he: SHEKELS,
  ar: SHEKELS,
  ru: [{ value: 1, mm: 20.5, look: 'silver' }, { value: 2, mm: 23, look: 'silver' }, { value: 5, mm: 25, look: 'silver' }, { value: 10, mm: 22, look: 'gold' }],
};
/** What is in the purse. Every whole amount up to all of it can be paid with these. */
export const PURSE: Record<Locale, number[]> = { en: [25, 10, 10, 5, 1, 1, 1, 1], he: [10, 5, 2, 2, 1, 1], ar: [10, 5, 2, 2, 1, 1], ru: [10, 5, 2, 2, 1, 1] };
/** From the lowest to the highest price, round by round. */
const PRICES: Record<'cents' | 'coins', [number, number][]> = {
  cents: [[2, 4], [6, 9], [11, 14], [15, 24], [26, 34], [36, 49]],
  coins: [[2, 4], [5, 7], [6, 9], [11, 13], [14, 17], [18, 20]],
};
/** What the customer pays with, and what the thing costs. */
const PAID: Record<'cents' | 'coins', [paid: number[], from: number, to: number][]> = {
  cents: [[[5], 2, 4], [[10], 7, 9], [[10], 3, 6], [[25], 16, 23], [[25], 11, 19], [[25, 25], 31, 44]],
  coins: [[[5], 2, 4], [[10], 7, 9], [[10], 4, 6], [[10], 2, 5], [[10, 10], 14, 18], [[10, 10], 11, 16]],
};

export const total = (coins: number[]) => coins.reduce((a, b) => a + b, 0);

/** The fewest coins that make this amount, or null. `purse` given: only the coins in it. */
export const fewest = (amount: number, values: number[], purse?: number[]): number[] | null => {
  const best: (number[] | null)[] = [[]];
  if (!purse) {
    for (let n = 1; n <= amount; n++) {
      best[n] = null;
      for (const v of values) { const rest = n >= v ? best[n - v] : null; if (rest && (!best[n] || rest.length + 1 < best[n]!.length)) best[n] = [...rest, v]; }
    }
  } else {
    for (let n = 1; n <= amount; n++) best[n] = null;
    for (const v of purse) for (let n = amount; n >= v; n--) { const rest = best[n - v]; if (rest && (!best[n] || rest.length + 1 < best[n]!.length)) best[n] = [...rest, v]; }
  }
  return best[amount] ? [...best[amount]!].sort((a, b) => b - a) : null;
};

export const GOODS = ['orange', 'carrot', 'egg', 'bread', 'cookie', 'flower', 'fish', 'cake'] as const;
export type Good = (typeof GOODS)[number];

/** Why somebody picks the wrong hand: the bigger coin, more coins, or the highest number on one of them. */
export type MoreSlip = 'size' | 'many' | 'number' | 'same' | 'count';
export type Side = 'left' | 'right' | 'same';
export interface MoreTask { part: 'more'; left: number[]; right: number[]; answer: Side }
export interface PayTask { part: 'pay'; good: Good; price: number }
export interface ChangeTask { part: 'change'; good: Good; price: number; paid: number[] }
export type CoinTask = MoreTask | PayTask | ChangeTask;

const more = (a: number, b: number): Side => (a > b ? 'left' : a < b ? 'right' : 'same');
/** [the hand worth more, the other]. The last but one is the same on both sides. */
const HANDS: Record<'cents' | 'coins', [number[], number[]][][]> = {
  cents: [[[[10], [5]]], [[[10], [1, 1, 1, 1]], [[25], [5, 5, 5]]], [[[5, 5, 5], [10]], [[10, 10, 10], [25]]], [[[10, 5], [5, 5, 1, 1]], [[10, 1], [5, 1, 1, 1]]], [[[5, 5], [10]], [[10, 10, 5], [25]]], [[[25, 1], [10, 10, 5]], [[10, 10, 5, 1], [25]]]],
  coins: [[[[10], [5]]], [[[5], [1, 1, 1, 1]], [[10], [2, 2, 2]]], [[[2, 2, 2], [5]], [[5, 5, 1], [10]]], [[[5, 2], [2, 2, 1, 1]], [[5, 5], [2, 2, 2, 2]]], [[[5, 5], [10]], [[2, 2, 1], [5]]], [[[10, 1], [5, 2, 2, 1]], [[5, 5, 2], [10, 1]]]],
};

export const makeTasks = (part: CoinPart, locale: Locale, random: () => number = Math.random): CoinTask[] => {
  const pick = <T,>(xs: readonly T[]) => xs[Math.floor(random() * xs.length)];
  const between = (a: number, b: number) => a + Math.floor(random() * (b - a + 1));
  const set = locale === 'en' ? 'cents' : 'coins';
  const goods = [...GOODS].map((g) => [random(), g] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  return Array.from({ length: COIN_ROUNDS }, (_, i): CoinTask => {
    if (part === 'more') {
      const [high, low] = pick(HANDS[set][i]), [left, right] = random() < 0.5 ? [high, low] : [low, high];
      return { part, left, right, answer: more(total(left), total(right)) };
    }
    if (part === 'pay') return { part, good: goods[i], price: between(...PRICES[set][i]) };
    const [paid, from, to] = PAID[set][i];
    return { part, good: goods[i], price: between(from, to), paid };
  });
};

export const moreSlip = (task: MoreTask, said: Side, locale: Locale): MoreSlip | null => {
  if (said === task.answer) return null;
  if (task.answer === 'same') return 'same';
  if (said === 'same') return 'count';
  const [mine, other] = said === 'left' ? [task.left, task.right] : [task.right, task.left];
  const mm = (v: number) => COINS[locale].find((c) => c.value === v)!.mm;
  if (mine.length === 1 && other.length === 1) return mm(mine[0]) > mm(other[0]) ? 'size' : 'number';
  if (mine.length > other.length) return 'many';
  return Math.max(...mine) > Math.max(...other) ? 'number' : 'count';
};
