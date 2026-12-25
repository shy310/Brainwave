/**
 * "On the line": put a number where it belongs between two whole numbers. A number is always kept as a
 * fraction, so what is right, which parts to draw and which other names it has are all worked out, never typed in.
 */
export type LineAs = 'fraction' | 'mixed' | 'decimal' | 'percent';
export interface LineNumber { n: number; d: number; as: LineAs }
export const LINE_PARTS = ['fractions', 'above', 'names', 'below'] as const;
export type LinePart = (typeof LINE_PARTS)[number];
export const LINE_ROUNDS = 6;

/** Where each line starts and ends. */
export const ENDS: Record<LinePart, readonly [number, number]> = { fractions: [0, 1], above: [0, 2], names: [0, 1], below: [-1, 1] };

const f = (n: number, d: number): LineNumber => ({ n, d, as: 'fraction' });
const m = (n: number, d: number): LineNumber => ({ n, d, as: 'mixed' });
/** 0.35 is c(35), 0.3 is c(3, 10). */
const c = (n: number, d = 100): LineNumber => ({ n, d, as: 'decimal' });
const p = (n: number): LineNumber => ({ n, d: 100, as: 'percent' });

/** Two from each step, the easy ones first. The traps are in: 1/8 (a big 8, a small part), 1/2 on a line to 2, 0.08 beside 0.8. */
const POOLS: Record<LinePart, readonly (readonly LineNumber[])[]> = {
  fractions: [[f(1, 2), f(1, 4), f(3, 4), f(2, 4)], [f(1, 3), f(2, 3), f(1, 5), f(2, 5), f(3, 5), f(4, 5)], [f(1, 8), f(3, 8), f(5, 8), f(7, 8), f(1, 6), f(5, 6), f(3, 6), f(1, 10), f(9, 10)]],
  above: [[f(1, 2), f(3, 2), m(3, 2)], [f(5, 4), f(7, 4), m(5, 4), f(3, 4), f(4, 4)], [f(4, 3), f(5, 3), f(6, 5), f(8, 5), m(9, 5), f(2, 3), m(4, 3)]],
  names: [[c(5, 10), p(25), c(75), p(50), p(10), c(9, 10)], [c(3, 10), c(25), p(40), p(80), f(3, 4), f(1, 5), c(7, 10)], [c(8), c(35), p(5), c(65), p(75), c(4, 10), c(7), p(60)]],
  below: [[f(-1, 2), c(-5, 10), f(1, 2)], [f(-1, 4), f(-3, 4), c(25), c(-2, 10), c(-8, 10)], [f(-1, 3), f(-2, 3), c(-1, 10), c(-9, 10), f(-1, 5), f(3, 4), c(-25)]],
};
export const poolOf = (part: LinePart) => POOLS[part];
export const valueOf = (x: LineNumber) => x.n / x.d;
export const sameValue = (a: LineNumber, b: LineNumber) => a.n * b.d === b.n * a.d;

/** Six numbers in six different places. */
export const lineRound = (part: LinePart, random = Math.random): LineNumber[] => {
  const out: LineNumber[] = [];
  for (const pool of POOLS[part]) {
    for (let i = 0; i < LINE_ROUNDS / POOLS[part].length; i++) {
      const free = pool.filter((x) => !out.some((y) => sameValue(x, y)));
      out.push(free[Math.floor(random() * free.length)]);
    }
  }
  return out;
};

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const MINUS = '−';
/** The pieces of a written number: a sign, a whole, and one number above the other. */
export interface Written { sign: '' | typeof MINUS; whole: string; top?: number; bottom?: number }
export const written = (x: LineNumber, comma = false): Written => {
  const sign = x.n < 0 ? MINUS : '', n = Math.abs(x.n);
  if (x.as === 'percent') return { sign, whole: `${dot(n * (100 / x.d), comma)}%` };
  if (x.as === 'decimal') return { sign, whole: dot(n / x.d, comma) };
  const whole = x.as === 'mixed' ? Math.floor(n / x.d) : 0;
  return { sign, whole: whole ? String(whole) : '', top: n - whole * x.d, bottom: x.d };
};
/** At most three places, which is exact for halves to eighths. */
const dot = (v: number, comma: boolean) => { const s = String(Number(v.toFixed(3))); return comma ? s.replace('.', ',') : s; };
/** The same in one line of text: "3/4", "1 3/4", "−0.5", "35%". */
export const inline = (x: LineNumber, comma = false) => {
  const w = written(x, comma);
  return `${w.sign}${w.whole}${w.top === undefined ? '' : `${w.whole ? ' ' : ''}${w.top}/${w.bottom}`}`;
};

/** Other ways to write it, only the exact ones: 1/3 has no short decimal, so it gets none. */
export const otherNames = (x: LineNumber): LineNumber[] => {
  const g = gcd(x.n, x.d), n = x.n / g, d = x.d / g, thousandths = (x.n * 1000) / x.d;
  const all: LineNumber[] = [];
  if (d > 1) all.push(f(n, d));
  if (d > 1 && Math.abs(n) > d) all.push(m(n, d));
  if (Number.isInteger(thousandths) && d > 1) all.push({ n: thousandths, d: 1000, as: 'decimal' });
  if (d === 1) all.push({ n, d: 1, as: 'decimal' });
  if (Number.isInteger(thousandths) && n > 0 && n < d) all.push({ n: thousandths, d: 1000, as: 'percent' });
  const own = inline(x);
  return all.filter((y) => inline(y) !== own);
};

/** How the line is cut to find it: into the parts of the fraction, or into tenths. */
export const cutsOf = (x: LineNumber) => (x.as === 'decimal' || x.as === 'percent' ? 10 : x.d);
/** The way from 0 to the number, part by part. The last step can be a piece of a tenth. */
export const stepsTo = (x: LineNumber): number[] => {
  const cuts = cutsOf(x), sign = x.n < 0 ? -1 : 1, v = Math.abs(valueOf(x)), full = Math.floor(v * cuts + 1e-9);
  const out = Array.from({ length: full }, (_, i) => (sign * (i + 1)) / cuts);
  if (v * cuts - full > 1e-9) out.push(sign * v);
  return out;
};
/** 0.35 is 3 tenths and 5 hundredths. */
export const tenthsOf = (x: LineNumber) => { const h = Math.round(Math.abs(valueOf(x)) * 100); return { tenths: Math.floor(h / 10), hundredths: h % 10 }; };

/** How near is near enough, as a part of the whole line: a finger on a small phone is not a ruler. */
export const RIGHT = 0.045, CLOSE = 0.1;
export type LineMark = 'right' | 'close' | 'far';
export const markOf = (part: LinePart, x: LineNumber, at: number): LineMark => {
  const [lo, hi] = ENDS[part], off = Math.abs(at - valueOf(x)) / (hi - lo);
  return off <= RIGHT ? 'right' : off <= CLOSE ? 'close' : 'far';
};

export type LineMiss = 'line' | 'sign' | 'tenth' | 'small' | 'end' | 'less' | 'more';
/** What a miss most likely comes from. Only when the place fits that mistake; otherwise just the direction. */
export const missOf = (part: LinePart, x: LineNumber, at: number): LineMiss => {
  const [lo, hi] = ENDS[part], v = valueOf(x), near = (y: number) => y >= lo && y <= hi && Math.abs(at - y) <= 0.06 * (hi - lo);
  if (hi === 2 && near(v * 2)) return 'line';
  if (lo < 0 && near(-v)) return 'sign';
  if (x.as !== 'fraction' && x.as !== 'mixed' && Math.abs(v) < 0.1 && near(v * 10)) return 'tenth';
  if (x.as === 'fraction' && x.n === 1 && x.d > 2 && at > 0.5 && hi === 1 && lo === 0) return 'small';
  if (lo === 0 && hi === 1 && near(1 - v)) return 'end';
  return at < v ? 'more' : 'less';
};
