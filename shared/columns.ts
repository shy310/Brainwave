import { seeded } from './numbers.js';

/**
 * Written sums, column by column, the way they are done on paper: adding, taking away, times one digit and long division
 * by one digit. The app knows what belongs in the next empty place, and what each usual slip would write there.
 * Columns are counted from the ones: 0 is the ones, 1 the tens.
 */
export const COLUMN_PARTS = ['add', 'take', 'times', 'divide'] as const;
export type ColumnPart = (typeof COLUMN_PARTS)[number];
export interface Sum { part: ColumnPart; a: number; b: number }
export const COLUMN_ROUNDS = 5;

const digits = (n: number) => [...String(n)].reverse().map(Number);
export const resultOf = ({ part, a, b }: Sum): number => (part === 'add' ? a + b : part === 'take' ? a - b : part === 'times' ? a * b : Math.floor(a / b));

/** One bringing down in a long division: `n` was looked at, `b` fits `fits` times, `left` is what stays. `at`: the digit of the result it belongs to. */
export interface Share { at: number; n: number; fits?: number; left?: number }
export interface Board {
  sum: Sum;
  /** What is written of the result, by column. */
  out: (number | undefined)[];
  /** Small tens above a column: brought over when adding or multiplying. */
  over: (number | undefined)[];
  /** Taking away: what each column of the upper number holds now. */
  top: number[];
  /** Long division, from the first step on. */
  shares: Share[];
}
/** The next empty place: a digit of the result, a small number above a column, or what is left over in a division. */
export type Place = { kind: 'digit' | 'over' | 'left'; col: number };

export const startBoard = (sum: Sum): Board => {
  const top = digits(sum.a), board: Board = { sum, out: [], over: [], top, shares: [] };
  if (sum.part !== 'divide') return board;
  // The first digit, or the first two when the number doesn't fit into one.
  const first = top.length - 1, at = top[first] >= sum.b || !first ? first : first - 1;
  return { ...board, shares: [{ at, n: Math.floor(sum.a / 10 ** at) }] };
};

/** How far the columns of two numbers go. */
const width = ({ part, a, b }: Sum) => (part === 'times' ? digits(a).length : Math.max(digits(a).length, digits(b).length));
const at = (n: number, col: number) => digits(n)[col] ?? 0;
/** What a column comes to, with what was brought over. */
export const columnValue = ({ sum, over }: Board, col: number): number => (sum.part === 'times' ? at(sum.a, col) * sum.b : at(sum.a, col) + at(sum.b, col)) + (over[col] ?? 0);

export const nextPlace = (b: Board): Place | null => {
  if (b.sum.part === 'divide') {
    const s = b.shares.at(-1)!;
    return s.fits === undefined ? { kind: 'digit', col: s.at } : s.left === undefined ? { kind: 'left', col: s.at } : null;
  }
  const col = b.out.length, wide = width(b.sum);
  if (b.sum.part === 'take') return col < digits(resultOf(b.sum)).length || (col < wide && b.top[col] !== at(b.sum.b, col)) ? { kind: 'digit', col } : null;
  // Tens go on top of the next column, unless nothing is there: then they go straight down.
  if (col && col < wide && b.over[col] === undefined && columnValue(b, col - 1) > 9) return { kind: 'over', col };
  return col < wide || (b.over[col] ?? 0) > 0 ? { kind: 'digit', col } : null;
};

/** Taking away: this column holds too little, so a ten has to be opened first. */
export const needsTen = (b: Board): boolean => { const p = nextPlace(b); return b.sum.part === 'take' && p !== null && b.top[p.col] < at(b.sum.b, p.col); };
/** Opens one ten from the next column that has something, through all the zeros between. Null when it isn't needed. */
export const openTen = (b: Board): Board | null => {
  if (!needsTen(b)) return null;
  const col = b.out.length, top = [...b.top];
  let from = col + 1;
  while (top[from] === 0) from++;
  top[from]--;
  for (let i = from - 1; i > col; i--) top[i] = 9;
  top[col] += 10;
  return { ...b, top };
};

export type Slip =
  | 'swapTens' | 'forgotOver' | 'overFirst' | 'overOnes'   // adding, times
  | 'upside' | 'zero' | 'closed' | 'stillOld'              // taking away
  | 'tooMany' | 'fitsMore' | 'noZero' | 'leftBig'          // long division
  | 'count';
export const expected = (b: Board): number | null => {
  const p = nextPlace(b);
  if (!p || needsTen(b)) return null;
  if (b.sum.part === 'divide') { const s = b.shares.at(-1)!; return p.kind === 'digit' ? Math.floor(s.n / b.sum.b) : s.n - s.fits! * b.sum.b; }
  if (b.sum.part === 'take') return b.top[p.col] - at(b.sum.b, p.col);
  return p.kind === 'over' ? Math.floor(columnValue(b, p.col - 1) / 10) : columnValue(b, p.col) % 10;
};

/** Why somebody would write this here. */
export const slipAt = (b: Board, given: number): Slip | null => {
  const p = nextPlace(b), right = expected(b), { part } = b.sum;
  if (!p || given === right) return null;
  const x = at(b.sum.a, p.col), y = at(b.sum.b, p.col);
  if (part === 'divide') {
    const s = b.shares.at(-1)!;
    if (p.kind === 'left') return given >= b.sum.b ? 'leftBig' : 'count';
    return right === 0 ? 'noZero' : given * b.sum.b > s.n ? 'tooMany' : 'fitsMore';
  }
  if (part === 'take') {
    if (right === null) return given === y - b.top[p.col] ? 'upside' : given === 0 ? 'zero' : 'closed';
    // It gave a ten away, and was counted as before.
    return b.top[p.col] !== x && given === ((x - y) % 10 + 10) % 10 ? 'stillOld' : 'count';
  }
  if (p.kind === 'over') return given === columnValue(b, p.col - 1) % 10 ? 'overOnes' : 'count';
  const v = columnValue(b, p.col), over = b.over[p.col] ?? 0;
  if (over && given === (v - over) % 10) return 'forgotOver';
  if (part === 'times' && over && given === ((x + over) * b.sum.b) % 10) return 'overFirst';
  return v > 9 && given === Math.floor(v / 10) ? 'swapTens' : 'count';
};

/** Writes the right number into the next place, and in a division brings the next digit down. */
export const write = (b: Board, n: number): Board => {
  const p = nextPlace(b);
  if (!p || n !== expected(b)) return b;
  if (p.kind === 'over') { const over = [...b.over]; over[p.col] = n; return { ...b, over }; }
  if (b.sum.part === 'divide') {
    const s = b.shares.at(-1)!, rest = b.shares.slice(0, -1);
    if (p.kind === 'digit') { const out = [...b.out]; out[p.col] = n; return { ...b, out, shares: [...rest, { ...s, fits: n }] }; }
    const done = [...rest, { ...s, left: n }];
    return { ...b, shares: p.col ? [...done, { at: p.col - 1, n: n * 10 + b.top[p.col - 1] }] : done };
  }
  const out = [...b.out]; out[p.col] = n;
  const over = [...b.over], v = b.sum.part === 'take' ? 0 : columnValue(b, p.col);
  // The last column: what is over needs no place on top.
  if (v > 9 && p.col + 1 >= width(b.sum)) over[p.col + 1] = Math.floor(v / 10);
  return { ...b, out, over };
};

/** A finished sum with one mistake in the way it was done. The student looks for the first column that is wrong. */
export type Bug = 'forgotOver' | 'upside' | 'stillOld';
export const spoil = (sum: Sum, bug: Bug): number => {
  const wide = width(sum), out: number[] = [];
  if (sum.part === 'take') {
    for (let i = 0; i < wide; i++) {
      const x = at(sum.a, i), y = at(sum.b, i);
      if (bug === 'upside') { out.push(Math.abs(x - y)); continue; }
      // Opens tens, and never takes them from the column that gave them.
      const v = x - y;
      out.push(v < 0 ? v + 10 : v);
    }
  } else for (let i = 0; i < wide; i++) { const v = sum.part === 'times' ? at(sum.a, i) * sum.b : at(sum.a, i) + at(sum.b, i); out.push(...(i === wide - 1 && v > 9 ? [v % 10, Math.floor(v / 10)] : [v % 10])); }
  return Number(out.reverse().join(''));
};
/** The first column, from the ones, where two numbers differ. */
export const firstWrong = (said: number, right: number): number => { for (let i = 0; ; i++) if (at(said, i) !== at(right, i)) return i; };

/**
 * Which way of working leads from this sum to this wrong result, for the tutor: "53 - 27 = 34" is not a slip of the pen,
 * it takes the smaller digit from the larger one in each column. Empty when no usual mistake gives exactly that; more
 * than one when several do (352 - 127 = 235).
 */
export const waysTo = (sum: Sum, said: number): (Bug | 'lostZero')[] => {
  if (![sum.a, sum.b, said].every((n) => Number.isInteger(n) && n >= 0) || Math.min(sum.a, sum.b) < 1 || Math.max(sum.a, sum.b) < 10 || said === resultOf(sum)) return [];
  if (sum.part === 'divide') return String(resultOf(sum)).slice(1).includes('0') && sum.a % sum.b === 0 && String(said) === String(resultOf(sum)).replace(/(?!^)0/, '') ? ['lostZero'] : [];
  if ((sum.part === 'times' && sum.b > 9) || (sum.part === 'take' && sum.b > sum.a)) return [];
  return (sum.part === 'take' ? (['upside', 'stillOld'] as const) : (['forgotOver'] as const)).filter((bug) => spoil(sum, bug) === said);
};

export type ColumnTask = { sum: Sum; /** Somebody else's result, to be looked through. */ said?: number; bug?: Bug };
const carries = (s: Sum) => { let n = 0, over = 0; for (let i = 0; i < width(s); i++) { const v = (s.part === 'times' ? at(s.a, i) * s.b : at(s.a, i) + at(s.b, i)) + over; over = Math.floor(v / 10); if (over && i < width(s) - 1) n++; } return n; };
const lends = (s: Sum) => { let n = 0, gave = 0; for (let i = 0; i < width(s); i++) { const v = at(s.a, i) - at(s.b, i) - gave; gave = v < 0 ? 1 : 0; n += gave; } return n; };

/** The sums of one game, from easy to harder. The third one is somebody else's, with a mistake in it. */
export const makeColumns = (part: ColumnPart, seed: string): ColumnTask[] => {
  const random = seeded(seed), from = (lo: number, hi: number) => lo + Math.floor(random() * (hi - lo + 1)), out: ColumnTask[] = [];
  const pick = (make: () => Sum, ok: (s: Sum) => boolean): Sum => { for (;;) { const s = make(); if (ok(s) && !out.some((t) => t.sum.a === s.a && t.sum.b === s.b)) return s; } };
  const two = () => from(12, 98), three = () => from(112, 988), one = () => from(3, 9);
  for (let i = 0; i < COLUMN_ROUNDS; i++) {
    const wide = i > 2;
    if (part === 'add') out.push({ sum: pick(() => ({ part, a: wide ? three() : two(), b: i === 4 ? three() : two() }), (s) => carries(s) >= (i === 4 ? 2 : 1) && (i > 1 || s.a + s.b < 100)) });
    // The fourth one goes through a zero.
    else if (part === 'take') out.push({ sum: pick(() => ({ part, a: i === 3 ? from(2, 9) * 100 + from(1, 8) : wide ? three() : two(), b: wide ? from(101, 799) : two() }), (s) => s.a - s.b > 9 && at(s.a, 0) < at(s.b, 0) && lends(s) >= (i === 4 ? 2 : 1) && (i !== 2 || spoil(s, 'upside') !== spoil(s, 'stillOld')) && (i !== 3 || at(s.b, 1) > 0)) });
    else if (part === 'times') out.push({ sum: pick(() => ({ part, a: wide ? three() : two(), b: one() }), (s) => carries(s) >= (i === 4 ? 2 : 1) && (i > 1 || s.a * s.b < 1000) && !(s.a % 10 === 0)) });
    // First without anything left at the end; the third has a zero in the middle, the last something left over.
    else out.push({ sum: pick(() => { const b = one(); return { part, b, a: i === 0 ? b * from(12, 32) : i === 1 ? b * from(Math.ceil(100 / b), Math.floor(999 / b)) : i === 2 ? b * (from(1, Math.max(1, Math.floor(9 / b))) * 100 + from(2, 9)) : i === 3 ? three() : three() }; }, (s) => {
      const q = resultOf(s), zero = /^\d0\d$/.test(String(q));
      return s.a < 1000 && q > 11 && (i < 3 ? s.a % s.b === 0 : s.a % s.b > 0) && (i === 2 ? zero : !zero) && (i > 0 || s.a < 100);
    }) });
  }
  if (part === 'divide') return out;
  const third = out[2].sum, bugs: Bug[] = part === 'take' ? ['upside', 'stillOld'] : ['forgotOver'];
  const bug = bugs[from(0, bugs.length - 1)];
  out[2] = { sum: third, bug, said: spoil(third, bug) };
  return out;
};
