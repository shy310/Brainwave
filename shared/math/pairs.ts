// Two equations with two unknowns in the maths workspace: which mistake was
// made, and what comes next (add, subtract, multiply first, put one in the other).
import type { Line, SlipId } from './steps.js';
import { asFraction, bin, evalExpr, negate, niceNumber, num, show, sumOf, varsOf, type Expr } from './expr.js';

type Eq = { l: Expr; rel: string; r: Expr };
/** ax + by + c = 0 */
type Row = [number, number, number];
const near = (a: number, b: number) => Math.abs(a - b) <= 1e-7 * (1 + Math.abs(a) + Math.abs(b));
const zero = (v: number) => Math.abs(v) < 1e-9;

export const rowOf = (p: Eq, [x, y]: string[]): Row | null => {
  if (p.rel !== '=') return null;
  const f = bin('sub', p.l, p.r), at = (a: number, b: number) => evalExpr(f, { [x]: a, [y]: b });
  const c = at(0, 0), a = at(1, 0) - c, b = at(0, 1) - c;
  return near(at(2, 3), 2 * a + 3 * b + c) && near(at(-1, 4), -a + 4 * b + c) ? [a, b, c] : null;
};
const pairOf = (line: Line, vars: string[]): [Row, Row] | null => {
  const g = line.any.length === 1 ? line.any[0] : [];
  if (g.length !== 2 || line.vars.some((v) => !vars.includes(v))) return null;
  const [r, s] = g.map((p) => rowOf(p, vars));
  return r && s ? [r, s] : null;
};
const alike = (a: Row, b: Row) => zero(a[0] * b[1] - a[1] * b[0]) && zero(a[0] * b[2] - a[2] * b[0]) && zero(a[1] * b[2] - a[2] * b[1]) && a.some((v) => !zero(v)) && b.some((v) => !zero(v));

/** The one solution of a pair of straight-line equations. */
export const pairPoint = (line: Line): Record<string, number> | null => {
  if (line.vars.length !== 2) return null;
  const p = pairOf(line, line.vars);
  if (!p) return null;
  const [r, s] = p, D = r[0] * s[1] - r[1] * s[0];
  return Math.abs(D) < 1e-10 ? null : { [line.vars[0]]: (-r[2] * s[1] + r[1] * s[2]) / D, [line.vars[1]]: (-r[0] * s[2] + r[2] * s[0]) / D };
};

/** Which usual mistake gives this line? `from`: the pairs the student could have started from. */
export const pairSlip = (from: Line[], next: Line, vars: string[]): SlipId | undefined => {
  if (next.kind !== 'relation' || next.any.length !== 1) return undefined;
  const point = from.map(pairPoint).find(Boolean);
  const wrong = next.any[0].filter((p) => !point || !near(evalExpr(p.l, point), evalExpr(p.r, point))).map((p) => rowOf(p, vars)).filter((r): r is Row => !!r);
  if (!wrong.length) return undefined;
  const n = wrong[0], hit = (r: Row) => alike(r, n);
  const flips = [1, -1];
  for (const line of from) {
    const p = pairOf(line, vars);
    if (!p) continue;
    const [r, s] = p;
    for (const i of flips) for (const j of flips) for (const k of flips) if (!(i === j && j === k) && hit([r[0] + i * s[0], r[1] + j * s[1], r[2] + k * s[2]])) return 'combine';
    // Multiplied, but one part was left as it was.
    for (const e of p) for (const at of [0, 1, 2]) for (let k = -12; k <= 12; k++) {
      if (Math.abs(k) < 2 || zero(e[at])) continue;
      const row = e.map((v, i) => (i === at ? v : v * k)) as Row;
      if (row.every((v, i) => near(v, n[i])) || row.every((v, i) => near(v, -n[i]))) return 'scaleAll';
    }
    // One equation put in the other without its brackets.
    for (const [e, o] of [[r, s], [s, r]]) for (const v of [0, 1]) {
      const w = 1 - v;
      if (zero(e[v]) || zero(o[v])) continue;
      const m = -e[2] / e[v], q = -e[w] / e[v]; // v = m + q·w
      const row = (first: number, second: number): Row => { const out: Row = [0, 0, o[2] + first]; out[w] = o[w] + second; return out; };
      if (o[v] < 0 && (hit(row(o[v] * m, -o[v] * q)) || hit(row(-o[v] * m, o[v] * q)))) return 'distributeSign';
      if (!near(o[v], 1) && (hit(row(o[v] * m, q)) || hit(row(m, o[v] * q)))) return 'distribute';
    }
  }
  return undefined;
};

const lcm = (a: number, b: number) => { let [p, q] = [a, b]; while (q) [p, q] = [q, p % q]; return (a * b) / p; };
const written = ([a, b, c]: Row, vars: string[]): string => {
  const terms = [a, b].flatMap((k, i): Expr[] => { if (zero(k)) return []; const v: Expr = { t: 'var', n: vars[i] }, size = near(Math.abs(k), 1) ? v : bin('mul', niceNumber(Math.abs(k)), v); return [k < 0 ? negate(size) : size]; });
  return `${show(sumOf(terms))} = ${show(niceNumber(zero(c) ? 0 : -c))}`;
};
const put = (e: Expr, v: string, by: Expr): Expr => (e.t === 'var' ? (e.n === v ? by : e) : e.t === 'num' ? e : 'b' in e ? { ...e, a: put(e.a, v, by), b: put(e.b, v, by) } : { ...e, a: put(e.a, v, by) });
const alone = (p: Eq): { v: string; e: Expr } | null => (p.rel !== '=' ? null : p.l.t === 'var' && !varsOf(p.r).has(p.l.n) ? { v: p.l.n, e: p.r } : p.r.t === 'var' && !varsOf(p.l).has(p.r.n) ? { v: p.r.n, e: p.l } : null);

/** Letters this line gives a plain value: x = 3. */
export const valuesIn = (line: Line): Map<string, Expr> => new Map((line.any.length === 1 ? line.any[0] : []).flatMap((p) => { const s = alone(p); return s && !varsOf(s.e).size && (s.e.t === 'num' || asFraction(evalExpr(s.e))) ? [[s.v, s.e] as const] : []; }));

export type PairMove = 'substitute' | 'addEq' | 'subEq' | 'scaleEq' | 'backSub';
/** What to do with two equations, given the right lines so far. 'single': one letter is left, so it's an ordinary equation. */
export const pairMove = (start: Line, good: Line[]): { move: PairMove; what: string; line: string } | 'single' | null => {
  const vars = start.vars, last = good.at(-1) ?? start;
  const known = new Map(good.flatMap((l) => [...valuesIn(l)]));
  if (vars.every((v) => known.has(v))) return null;
  if (last.vars.length === 1 && !valuesIn(last).size) return 'single';
  const eqs = start.any[0];
  if (known.size) {
    const [v, value] = [...known][0], w = vars.find((k) => k !== v)!, i = vars.indexOf(v);
    const best = eqs.filter((p) => varsOf(p.l).has(w) || varsOf(p.r).has(w)).sort((a, b) => Math.abs(rowOf(a, vars)![i]) - Math.abs(rowOf(b, vars)![i]))[0];
    return best ? { move: 'backSub', what: `${v} = ${show(value)}`, line: `${show(put(best.l, v, value))} = ${show(put(best.r, v, value))}` } : null;
  }
  const now = last.any.length === 1 ? last.any[0] : [];
  const pair = now.length === 2 ? now : now.length === 1 ? [now[0], ...eqs.filter((p) => !alike(rowOf(p, vars)!, rowOf(now[0], vars) ?? [0, 0, 0]))].slice(0, 2) : eqs;
  if (pair.length !== 2) return null;
  for (const [p, o] of [[pair[0], pair[1]], [pair[1], pair[0]]]) {
    const s = alone(p);
    if (s) return { move: 'substitute', what: `${s.v} = ${show(s.e)}`, line: `${show(put(o.l, s.v, s.e))} = ${show(put(o.r, s.v, s.e))}` };
  }
  const [r, s] = pair.map((p) => rowOf(p, vars));
  if (!r || !s) return null;
  for (const i of [1, 0]) {
    if (zero(r[i]) || !near(Math.abs(r[i]), Math.abs(s[i]))) continue;
    const add = r[i] * s[i] < 0, w = 1 - i, k = add ? 1 : -1;
    let row = r.map((v, j) => (j === i ? 0 : v + k * s[j])) as Row;
    if (row[w] < 0) row = row.map((v) => -v) as Row;
    return { move: add ? 'addEq' : 'subEq', what: vars[i], line: written(row, vars) };
  }
  if (![...r, ...s].every((v) => near(v, Math.round(v)))) return null;
  const size = (i: number) => (zero(r[i]) || zero(s[i]) ? Infinity : lcm(Math.abs(Math.round(r[i])), Math.abs(Math.round(s[i]))));
  const i = size(1) <= size(0) ? 1 : 0;
  if (!Number.isFinite(size(i))) return null;
  const grow = (e: Row) => written(e.map((v) => (v * size(i)) / Math.abs(e[i])) as Row, vars);
  return { move: 'scaleEq', what: vars[i], line: `${grow(r)}, ${grow(s)}` };
};

/** Both equations with the answer put in: 2 · 3 + 1 = 7. */
export const pairProof = (line: Line): string[] => {
  const at = pairPoint(line);
  if (!at) return [];
  const full = (e: Expr) => Object.entries(at).reduce((x, [v, k]) => put(x, v, asFraction(k) ? niceNumber(k) : num(k)), e);
  return line.any[0].map((p) => `${show(full(p.l), 'tex')} = ${show(full(p.r), 'tex')}`);
};
