/** "Pure luck?": a race that two dice decide, and a made-up row of coin flips next to a real one. Everything said about chances is worked out here. */

/** Everything two dice can add up to. */
export const RUNNERS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;
export const GOAL = 6;
/** In how many of the 36 throws a sum comes. */
export const waysOf = (sum: number) => 6 - Math.abs(sum - 7);
/** Those throws: [1, 6], [2, 5] … */
export const throwsFor = (sum: number): [number, number][] => [1, 2, 3, 4, 5, 6].flatMap((a) => (sum - a >= 1 && sum - a <= 6 ? [[a, sum - a] as [number, number]] : []));

type Rand = () => number;
export const throwDie = (rand: Rand = Math.random) => Math.min(6, 1 + Math.floor(rand() * 6));

/** Steps of each runner, by its sum. */
export type Steps = Record<number, number>;
export const atStart = (): Steps => Object.fromEntries(RUNNERS.map((r) => [r, 0]));
export const winnerOf = (steps: Steps): number | null => RUNNERS.find((r) => steps[r] >= GOAL) ?? null;

/** Who wins how many of `n` races. */
export const manyRaces = (n: number, rand: Rand = Math.random): Steps => {
  const won = atStart();
  for (let i = 0; i < n; i++) {
    const steps = atStart();
    let last = 0;
    do { last = throwDie(rand) + throwDie(rand); steps[last]++; } while (steps[last] < GOAL);
    won[last]++;
  }
  return won;
};

/** A row of flips: true is heads. */
export type Flips = boolean[];
export const FLIPS = 20;
export const flipCoin = (n = FLIPS, rand: Rand = Math.random): Flips => Array.from({ length: n }, () => rand() < 0.5);
/** The longest stretch of the same side: where it begins and how long it is. */
export const longest = (f: Flips): { from: number; n: number } => {
  let best = { from: 0, n: 0 }, from = 0;
  f.forEach((x, i) => { if (i && x !== f[i - 1]) from = i; if (i - from + 1 > best.n) best = { from, n: i - from + 1 }; });
  return best;
};
/** How often the side changes from one flip to the next. */
export const switches = (f: Flips) => f.filter((x, i) => i > 0 && x !== f[i - 1]).length;

/** Of real rows of `n` flips, the share that switches at least (or at most) `k` times: each step switches with one half. */
export const shareSwitching = (n: number, k: number, way: 'atLeast' | 'atMost') => {
  let ways = 1, sum = 0;
  for (let i = 0; i <= n - 1; i++) { if (way === 'atLeast' ? i >= k : i <= k) sum += ways; ways = (ways * (n - 1 - i)) / (i + 1); }
  return sum / 2 ** (n - 1);
};
/** Under this share a row is called unusual for a coin. */
const UNUSUAL = 0.1;
/** What gives a made-up row away, if anything does. `share`: how many real rows do the same. */
export const looks = (f: Flips): { is: 'jumpy' | 'sticky' | 'real'; share: number } => {
  const k = switches(f), up = shareSwitching(f.length, k, 'atLeast'), down = shareSwitching(f.length, k, 'atMost');
  return up < UNUSUAL ? { is: 'jumpy', share: up } : down < UNUSUAL ? { is: 'sticky', share: down } : { is: 'real', share: Math.min(up, down) };
};
