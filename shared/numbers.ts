// "Make the number": a few numbers, a target, and + − × ÷. Every puzzle is
// built and solved by code, so it always has an answer and the hints are right.
// The day's three puzzles are the same for everyone on the same level.

export type Op = '+' | '−' | '×' | '÷';
export const OPS: Op[] = ['+', '−', '×', '÷'];
export type NumbersLevel = 'easy' | 'medium' | 'hard';
export const LEVELS: NumbersLevel[] = ['easy', 'medium', 'hard'];
export interface Move { a: number; op: Op; b: number; r: number }
export interface Puzzle { numbers: number[]; target: number }

const RULES: Record<NumbersLevel, { count: number; max: number; ops: Op[]; target: [number, number]; moves: number[] }> = {
  easy: { count: 3, max: 10, ops: ['+', '−'], target: [2, 20], moves: [1, 2, 2] },
  medium: { count: 4, max: 10, ops: OPS, target: [11, 60], moves: [2, 2, 3] },
  hard: { count: 5, max: 25, ops: OPS, target: [60, 300], moves: [2, 3, 3] },
};
export const opsOf = (level: NumbersLevel) => RULES[level].ops;

/** Why two numbers can't be put together this way, or the result. Whole numbers above zero only. */
export const combine = (a: number, op: Op, b: number): number | 'below' | 'uneven' => {
  if (op === '+') return a + b;
  if (op === '×') return a * b;
  if (op === '−') return a > b ? a - b : 'below';
  return a % b === 0 ? a / b : 'uneven';
};

const key = (xs: number[]) => [...xs].sort((a, b) => a - b).join(',');

/** The shortest way to the target from these numbers, or null when there is none. */
export const solve = (numbers: number[], target: number, ops: Op[] = OPS): Move[] | null => {
  if (numbers.includes(target)) return [];
  const seen = new Set([key(numbers)]);
  let level: { xs: number[]; path: Move[] }[] = [{ xs: numbers, path: [] }];
  while (level.length) {
    const next: typeof level = [];
    for (const { xs, path } of level) {
      for (let i = 0; i < xs.length; i++) for (let j = 0; j < xs.length; j++) {
        if (i === j) continue;
        for (const op of ops) {
          if ((op === '+' || op === '×') && xs[i] < xs[j]) continue; // the same either way round
          const r = combine(xs[i], op, xs[j]);
          if (typeof r !== 'number' || r > 99_999) continue;
          const move = { a: xs[i], op, b: xs[j], r };
          if (r === target) return [...path, move];
          const rest = [...xs.filter((_, k) => k !== i && k !== j), r], k = key(rest);
          if (rest.length > 1 && !seen.has(k)) { seen.add(k); next.push({ xs: rest, path: [...path, move] }); }
        }
      }
    }
    level = next;
  }
  return null;
};

/** The same "random" numbers for the same text: everyone gets the same daily puzzles. */
export const seeded = (text: string) => {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let x = Math.imul(h ^ (h >>> 15), 1 | h);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
};

/** Puzzle 0 is the gentlest of a set of three, puzzle 2 the hardest. */
export const makePuzzle = (level: NumbersLevel, step: number, rnd: () => number = Math.random): Puzzle => {
  const { count, max, ops, target: [low, high], moves } = RULES[level];
  const want = moves[Math.min(step, moves.length - 1)];
  const int = (n: number) => Math.floor(rnd() * n);
  let spare: Puzzle | null = null;
  for (let tries = 0; tries < 300; tries++) {
    const numbers = Array.from({ length: count }, () => 1 + int(max));
    if (new Set(numbers).size < count - (level === 'easy' ? 0 : 1)) continue;
    // Play a few random moves; where they end is the target.
    let xs = numbers;
    for (let m = 0; m < want; m++) {
      const i = int(xs.length), j = (i + 1 + int(xs.length - 1)) % xs.length;
      const r = combine(xs[i], ops[int(ops.length)], xs[j]);
      if (typeof r !== 'number') { m--; if (rnd() < 0.05) break; continue; }
      xs = [r, ...xs.filter((_, k) => k !== i && k !== j)];
    }
    const target = xs[0];
    if (target < low || target > high || numbers.includes(target)) continue;
    spare ??= { numbers, target };
    if (solve(numbers, target, ops)?.length === want) return { numbers, target };
  }
  return spare ?? { numbers: [2, 3, 7], target: 12 };
};

export const dailyPuzzles = (day: string, level: NumbersLevel): Puzzle[] => {
  const rnd = seeded(`${day} ${level}`);
  return [0, 1, 2].map((i) => makePuzzle(level, i, rnd));
};
