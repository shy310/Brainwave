/** "The right price": a story changes a market; the student says whose minds changed, then finds the price that fits now. */
import { balance, type Market } from './market.js';

export const GOODS = ['lemonade', 'bikes', 'umbrellas'] as const;
export type Good = (typeof GOODS)[number];
/** What a story does to the two lines. `same`: only the price is a different one, so neither moves. */
export const EFFECTS = ['wantMore', 'wantLess', 'sellMore', 'sellLess', 'same'] as const;
export type Effect = (typeof EFFECTS)[number];

export const PRICE_ROUNDS = 6;
/** The highest price and the most people of the picture: one scale for the whole game. */
export const PRICE_TOP = 21, PRICE_MOST = 8;
const PEOPLE = 8, SHIFT = 4, STEP = 2;

export interface PriceRound {
  good: Good; effect: Effect; before: Market; after: Market;
  /** The price that fits before the story, and the one after it (for `same`: the price somebody simply writes on it). */
  old: number; next: number;
}
const row = (from: number) => Array.from({ length: PEOPLE }, (_, i) => from + i);

/** `off` (-1, 0 or 1) keeps the numbers from being the same every time. */
export const priceRound = (good: Good, effect: Effect, off = 0, up = true): PriceRound => {
  const before: Market = { buyers: row(8 + off), sellers: row(5 + off) }, old = balance(before)[0];
  const by = { wantMore: [SHIFT, 0], wantLess: [-SHIFT, 0], sellMore: [0, -SHIFT], sellLess: [0, SHIFT], same: [0, 0] }[effect];
  const after: Market = { buyers: before.buyers.map((b) => b + by[0]), sellers: before.sellers.map((s) => s + by[1]) };
  return { good, effect, before, after, old, next: effect === 'same' ? old + (up ? STEP : -STEP) : balance(after)[0] };
};

const mix = <T,>(all: readonly T[], random: () => number): T[] => {
  const a = [...all];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
/** Every kind of change once, and "only the price changed" twice: up once and down once, never first. */
export const priceRounds = (random: () => number = Math.random): PriceRound[] => {
  const effects = mix([...EFFECTS, 'same'] as Effect[], random), up = random() < 0.5;
  if (effects[0] === 'same') { const i = effects.findIndex((e) => e !== 'same'); [effects[0], effects[i]] = [effects[i], effects[0]]; }
  let same = 0;
  return effects.map((e, i) => priceRound(GOODS[i % GOODS.length], e, Math.floor(random() * 3) - 1, e === 'same' && same++ === 0 ? up : !up));
};

/** What a wrong answer mixes up: the two sides, the direction, or "a line moved" and "only the price did". */
export type Mix = 'side' | 'way' | 'stay' | 'moved';
export const mixUp = (right: Effect, picked: Effect): Mix =>
  right === 'same' ? 'moved' : picked === 'same' ? 'stay' : right.slice(0, 4) !== picked.slice(0, 4) ? 'side' : 'way';
