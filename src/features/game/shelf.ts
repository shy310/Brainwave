import type { Grade } from '@shared/grades';
import { gradeBand, isYoung } from '@shared/grades';
import { storage } from '@/lib/storage';

/** The games that need nothing, the ones that suit the grade first. */
const ORDER = {
  young: ['ten', 'clock', 'coins', 'story', 'columns', 'numbers', 'luck', 'push', 'moon', 'lights', 'fingers', 'where', 'voice', 'parts', 'when', 'line', 'trip', 'price', 'peas', 'moths', 'sides', 'lines'],
  elementary: ['story', 'columns', 'line', 'numbers', 'coins', 'fingers', 'clock', 'where', 'moon', 'lights', 'lines', 'luck', 'push', 'voice', 'parts', 'trip', 'price', 'when', 'peas', 'moths', 'ten', 'sides'],
  older: ['where', 'lines', 'when', 'fingers', 'moths', 'trip', 'price', 'voice', 'lights', 'luck', 'parts', 'peas', 'push', 'sides', 'moon', 'line', 'numbers', 'story', 'columns', 'clock', 'coins', 'ten'],
} as const;
export type FreeGame = (typeof ORDER)['older'][number];
export type Shelf = 'numbers' | 'nature' | 'world';
const SHELF: Record<FreeGame, Shelf> = {
  ten: 'numbers', clock: 'numbers', coins: 'numbers', columns: 'numbers', story: 'numbers', numbers: 'numbers', line: 'numbers', luck: 'numbers',
  push: 'nature', moon: 'nature', lights: 'nature', voice: 'nature', parts: 'nature', peas: 'nature', moths: 'nature', sides: 'nature', trip: 'nature', lines: 'nature',
  where: 'world', when: 'world', price: 'world', fingers: 'world',
};

/** Which games were opened on this device, the last one first. */
const PLAYED = 'bw.played';
const isGame = (x: unknown): x is FreeGame => typeof x === 'string' && Object.prototype.hasOwnProperty.call(SHELF, x);
export const played = {
  get: (): FreeGame[] => { try { const x: unknown = JSON.parse(storage.get(PLAYED) ?? '[]'); return Array.isArray(x) ? [...new Set(x.filter(isGame))] : []; } catch { return []; } },
  /** `path` is the address of a page; anything but a free game is ignored. */
  add: (path: string) => {
    const game = path.replace(/^\/play\//, '');
    if (isGame(game)) storage.set(PLAYED, JSON.stringify([game, ...played.get().filter((g) => g !== game)]));
  },
};

/** How many games stand in front. */
export const FRONT = 4;
/**
 * Twenty-two equal cards are a wall. In front stand the game played last and those that suit the grade and are new to the
 * student; the others follow by subject, each game once.
 */
export const shelves = (grade: Grade | undefined, before: FreeGame[]): { front: FreeGame[]; rest: { shelf: Shelf; games: FreeGame[] }[] } => {
  const order: readonly FreeGame[] = ORDER[isYoung(grade) ? 'young' : grade && gradeBand(grade) === 'elementary' ? 'elementary' : 'older'];
  const seen = new Set(before);
  const front = [...before.slice(0, 1), ...order.filter((g) => !seen.has(g)), ...order.filter((g) => seen.has(g) && g !== before[0])].slice(0, FRONT);
  const rest = order.filter((g) => !front.includes(g));
  return { front, rest: [...new Set(rest.map((g) => SHELF[g]))].map((shelf) => ({ shelf, games: rest.filter((g) => SHELF[g] === shelf) })) };
};
