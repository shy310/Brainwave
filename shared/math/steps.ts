// Checks a student's own working, line by line, by calculation and never by AI:
// language models are poor at finding the first wrong step (see RESEARCH.md,
// cycle 4). A line is only called wrong when a number proves it; when this
// can't decide, it says "unsure".
import { regex } from '../regex.js';
import type { SLIPS, STEP_STATUSES } from '../workspace.js';
import { brokenDerivatives, derivativeDone, derivativeMove, type RuleMove } from './derivatives.js';
import { asFraction, bin, derived, evalExpr, hasPrime, isPrime, neat, negate, niceNumber, nodes, num, parseExpr, show, sumOf, termsOf, tidyMath, varsOf, type Expr } from './expr.js';
import { pairMove, pairPoint, pairProof, pairSlip, valuesIn, type PairMove } from './pairs.js';

export type Rel = '=' | '<' | '>' | '≤' | '≥' | '≠';
interface Part { l: Expr; rel: Rel; r: Expr }
/** What a line says: any of the groups holds; a group is parts that hold together. */
export interface Line { kind: 'expr' | 'relation'; exprs: Expr[]; any: Part[][]; /** Another way to read a comma between inequalities. */ also?: Part[][]; vars: string[]; source: string }

export type SlipId = (typeof SLIPS)[number];
/**
 * lost: right as far as it goes, but a solution went missing. extra: allows a
 * solution the start doesn't have (after squaring). carried: follows from an
 * earlier wrong line.
 */
export type StepStatus = (typeof STEP_STATUSES)[number];
export interface StepCheck { status: StepStatus; slip?: SlipId; /** The solutions that went missing or came in. */ values?: string[] }

const REL = /[=<>≤≥≠]/;
const OR = regex(String.raw`\s*(?:\bor\b|∨|(?<!\p{L})(?:או|أو|او|или)(?!\p{L})|;)\s*`, 'iu');
const AND = regex(String.raw`\s*(?:\band\b|∧|&|(?<!\p{L})(?:וגם|و|и)(?!\p{L}))\s*`, 'iu');

/** Read one line of working. Null when it isn't maths this can check. */
export const readLine = (raw: string, decimalComma = false): Line | null => {
  let s = tidyMath(raw, decimalComma).replace(/^(?:=>|⇒|→|⟹|∴)\s*/, '').replace(/[.\s]+$/, '');
  if (!s || s.length > 200) return null;
  // Words are not algebra ("divide by two" would otherwise read as d·i·v·i·d·e).
  if (/[a-z]{4,}/i.test(s.replace(/sqrt|abs|sin|cos|tan|ln|log|exp|pi|\bor\b|\band\b/g, ' '))) return null;
  // "f'(x) = 2x" and "dy/dx = 2x" are the same line as "= 2x".
  s = s.replace(/^(?:f\s*'\s*\(\s*[a-z]\s*\)|y\s*'|d[yf]\s*\/\s*dx)\s*=/, '=');
  const lead = /^=(?!=)/.test(s);
  if (lead) s = s.slice(1);
  const pm = (x: string) => (x.includes('±') ? [x.replace(/±/g, '+'), x.replace(/±/g, '-')] : [x]);

  if (!REL.test(s)) {
    if (s.includes('±')) return null;
    const e = parseExpr(s);
    return e && { kind: 'expr', exprs: [e], any: [], vars: [...varsOf(e)].sort(), source: raw };
  }
  if (lead) { // "= 9/12 + 2/12 = 11/12"
    const all = s.split('=').map(parseExpr);
    return all.every((e): e is Expr => !!e) ? { kind: 'expr', exprs: all, any: [], vars: [...new Set(all.flatMap((e) => [...varsOf(e)]))].sort(), source: raw } : null;
  }

  const chain = (text: string): Part[] | null => {
    const sides = text.split(REL).map((x) => parseExpr(x)), rels = [...text.matchAll(/[=<>≤≥≠]/g)].map((m) => m[0] as Rel);
    if (!sides.every((e): e is Expr => !!e)) return null;
    return rels.map((rel, i) => ({ l: sides[i], rel, r: sides[i + 1] }));
  };
  const groups: Part[][] = [];
  let commas = false;
  for (const alt of s.split(OR)) {
    let head = '';
    const pieces = alt.split(AND).flatMap((x) => x.split(','));
    const joined: Part[][] = [];
    for (const piece of pieces) {
      const m = /^\s*([a-zA-Zα-ω])\s*=/.exec(piece);
      if (m) head = `${m[1]}=`;
      const texts = pm(REL.test(piece) ? piece : head + piece);
      const read = texts.map(chain);
      if (!read.every((p): p is Part[] => !!p)) return null;
      joined.push(...read);
    }
    const single = joined.every((g) => g.length === 1 && g[0].l.t === 'var' && g[0].rel === '=') && new Set(joined.map((g) => show(g[0].l))).size === 1;
    // "x = 2, x = 3" are alternatives; "x = 2, y = 3" hold together.
    if (single || (alt.includes('±') && pieces.length === 1)) groups.push(...joined);
    else { groups.push(joined.flat()); if (alt.includes(',')) commas = true; }
  }
  const vars = [...new Set(groups.flat().flatMap((p) => [...varsOf(p.l), ...varsOf(p.r)]))].sort();
  return { kind: 'relation', exprs: [], any: groups, ...(commas && vars.length === 1 && { also: groups.flat().map((p) => [p]) }), vars, source: raw };
};

/** A line as KaTeX. */
export const lineTex = (line: Line): string => {
  if (line.kind === 'expr') return line.exprs.map((e) => show(e, 'tex')).join(' = ');
  const rel: Record<Rel, string> = { '=': '=', '<': '<', '>': '>', '≤': '\\le ', '≥': '\\ge ', '≠': '\\ne ' };
  const group = (g: Part[]) => g.map((p, i) => `${i && show(g[i - 1].r) === show(p.l) ? '' : `${i ? ',\\; ' : ''}${show(p.l, 'tex')}`} ${rel[p.rel]} ${show(p.r, 'tex')}`).join('');
  return line.any.map(group).join(' \\quad ; \\quad ');
};

// ── Polynomials: exact enough to know every solution ───────────────────────

type Poly = number[]; // coefficients from x^0 up
const trim = (p: Poly): Poly => { const big = Math.max(1, ...p.map(Math.abs)); const q = [...p]; while (q.length > 1 && Math.abs(q[q.length - 1]) < 1e-10 * big) q.pop(); return q; };
const pAdd = (a: Poly, b: Poly, k = 1): Poly => trim(Array.from({ length: Math.max(a.length, b.length) }, (_, i) => (a[i] ?? 0) + k * (b[i] ?? 0)));
const pMul = (a: Poly, b: Poly): Poly => { const out = Array<number>(a.length + b.length - 1).fill(0); a.forEach((x, i) => b.forEach((y, j) => { out[i + j] += x * y; })); return trim(out); };
interface Ratio { n: Poly; d: Poly }

/** The expression as a fraction of two polynomials in x, or null (roots, sines, other letters). */
export const ratioOf = (e: Expr, x: string): Ratio | null => {
  const vars = varsOf(e);
  if (!vars.has(x)) { if (vars.size) return null; const v = evalExpr(e); return Number.isFinite(v) ? { n: [v], d: [1] } : null; }
  if (e.t === 'var') return { n: [0, 1], d: [1] };
  if (e.t === 'neg') { const a = ratioOf(e.a, x); return a && { n: a.n.map((c) => -c), d: a.d }; }
  if (isPrime(e)) return ratioOf(derived(e), x);
  if (e.t === 'fn' || e.t === 'num') return null;
  const a = ratioOf(e.a, x);
  if (!a) return null;
  if (e.t === 'pow') {
    const k = varsOf(e.b).size ? NaN : evalExpr(e.b);
    if (!Number.isInteger(k) || Math.abs(k) > 6) return null;
    let n: Poly = [1], d: Poly = [1];
    for (let i = 0; i < Math.abs(k); i++) { n = pMul(n, a.n); d = pMul(d, a.d); }
    return k < 0 ? { n: d, d: n } : { n, d };
  }
  const b = ratioOf(e.b, x);
  if (!b) return null;
  if (e.t === 'mul') return { n: pMul(a.n, b.n), d: pMul(a.d, b.d) };
  if (e.t === 'div') return b.n.length === 1 && b.n[0] === 0 ? null : { n: pMul(a.n, b.d), d: pMul(a.d, b.n) };
  const same = a.d.length === b.d.length && a.d.every((c, i) => c === b.d[i]);
  return same ? { n: pAdd(a.n, b.n, e.t === 'add' ? 1 : -1), d: a.d }
    : { n: pAdd(pMul(a.n, b.d), pMul(b.n, a.d), e.t === 'add' ? 1 : -1), d: pMul(a.d, b.d) };
};

export const realRoots = (poly: Poly): number[] => {
  const p = trim(poly), n = p.length - 1;
  if (n < 1) return [];
  if (n === 1) return [-p[0] / p[1]];
  if (n === 2) {
    const [c, b, a] = p, D = b * b - 4 * a * c, tiny = 1e-11 * Math.max(b * b, Math.abs(4 * a * c));
    if (D < -tiny) return [];
    if (D <= tiny) return [-b / (2 * a)];
    const s = Math.sqrt(D);
    return [(-b - s) / (2 * a), (-b + s) / (2 * a)].sort((x, y) => x - y);
  }
  // Durand–Kerner: all the complex roots at once.
  const lead = p[n], c = p.map((v) => v / lead), R = 1 + Math.max(...c.slice(0, n).map(Math.abs));
  let z = Array.from({ length: n }, (_, i) => [R * 0.7 * Math.cos(0.4 + (2 * Math.PI * i) / n), R * 0.7 * Math.sin(0.4 + (2 * Math.PI * i) / n)]);
  for (let it = 0; it < 400; it++) {
    let moved = 0;
    z = z.map(([a, b], i) => {
      let re = 0, im = 0;
      for (let k = n; k >= 0; k--) [re, im] = [re * a - im * b + c[k], re * b + im * a];
      let dr = 1, di = 0;
      z.forEach(([u, v], j) => { if (j !== i) { const x = a - u, y = b - v; [dr, di] = [dr * x - di * y, dr * y + di * x]; } });
      const m = dr * dr + di * di || 1e-30, sr = (re * dr + im * di) / m, si = (im * dr - re * di) / m;
      moved = Math.max(moved, Math.hypot(sr, si));
      return [a - sr, b - si];
    });
    if (moved < 1e-13) break;
  }
  const real = z.filter(([, im]) => Math.abs(im) < 1e-4).map(([re]) => re).sort((x, y) => x - y);
  // Nearly equal ones are one repeated root; a whole or simple one is meant exactly.
  const out: number[] = [];
  for (const r of real) if (!out.length || r - out[out.length - 1] > 1e-3) out.push(r);
  const value = (x: number) => c.reduceRight((s, k) => s * x + k, 0);
  return out.map((r) => { const f = Math.round(r * 60) / 60; return Math.abs(f - r) < 1e-3 && Math.abs(value(f)) < 1e-8 * R ? f : r; });
};

// ── Do two lines say the same thing? ────────────────────────────────────────

const near = (a: number, b: number, eps = 1e-7) => Math.abs(a - b) <= eps * (1 + Math.abs(a) + Math.abs(b));
const holds = (p: Part, at: Record<string, number>): boolean => {
  const l = evalExpr(p.l, at), r = evalExpr(p.r, at);
  if (!Number.isFinite(l) || !Number.isFinite(r)) return false;
  const same = near(l, r);
  switch (p.rel) {
    case '=': return same;
    case '≠': return !same;
    case '≤': return same || l < r;
    case '≥': return same || l > r;
    case '<': return !same && l < r;
    default: return !same && l > r;
  }
};
const says = (any: Part[][], at: Record<string, number>) => any.some((g) => g.every((p) => holds(p, at)));
const hasFn = (e: Expr, fs: string[]) => nodes(e).some((n) => n.e.t === 'fn' && fs.includes(n.e.f));

/** Where a relation can change from true to false; `exact` when these are surely all. */
const turning = (parts: Part[], x: string): { at: number[]; exact: boolean } => {
  let exact = true;
  const at = parts.flatMap((p) => {
    const q = ratioOf(bin('sub', p.l, p.r), x);
    if (q) return [...realRoots(q.n), ...realRoots(q.d)];
    exact = false;
    const f = (v: number) => evalExpr(p.l, { [x]: v }) - evalExpr(p.r, { [x]: v });
    const found: number[] = [];
    for (let i = -400; i < 400; i++) {
      let a = i / 8, b = (i + 1) / 8;
      if (near(f(a), 0, 1e-10)) { found.push(a); continue; }
      if (!(f(a) * f(b) < 0)) continue;
      for (let k = 0; k < 60; k++) { const m = (a + b) / 2; if (f(a) * f(m) <= 0) b = m; else a = m; }
      if (Math.abs(f(a)) < 1e-6) found.push((a + b) / 2);
    }
    return found;
  });
  return { at, exact };
};

type Compared = { same: boolean | null; lost: number[]; extra: number[]; finite: boolean };
const SAMPLES = [[1.37, 2.21, 0.73, 1.91, 2.83], [2.63, 0.57, 1.79, 3.11, 1.13], [0.41, 1.63, 2.47, 0.89, 3.37], [3.29, 2.77, 1.21, 2.39, 0.67],
  [-1.43, 0.83, -2.17, 1.51, -0.71], [-2.71, -1.19, 0.61, -3.07, 1.87], [1.93, -2.33, -0.79, 0.97, -1.61], [-0.53, -3.41, 1.33, -1.27, 2.59]];
const scope = (vars: string[], k: number) => Object.fromEntries(vars.map((v, i) => [v, SAMPLES[k][i % 5] + Math.floor(i / 5) * 0.31]));

const sameValue = (a: Expr, b: Expr): boolean | null => {
  const vars = [...new Set([...varsOf(a), ...varsOf(b)])];
  let seen = 0, off = 0, offPositive = 0;
  for (let k = 0; k < SAMPLES.length; k++) {
    const at = scope(vars, k), x = evalExpr(a, at), y = evalExpr(b, at);
    if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
    seen++;
    if (!near(x, y, 1e-9)) { off++; if (k < 4) offPositive++; }
  }
  if (!seen) return null;
  // √(x²) = x holds for the positive numbers school means by it.
  return off === 0 || (offPositive === 0 && seen > off && (hasFn(a, ['sqrt', 'ln', 'log', 'abs']) || hasFn(b, ['sqrt', 'ln', 'log', 'abs'])));
};

const compareAny = (prev: Part[][], next: Part[][], vars: string[]): Compared => {
  const none = { lost: [], extra: [], finite: false };
  const P = prev.flat(), N = next.flat();
  if (vars.length <= 1) {
    const x = vars[0] ?? 'x';
    const a = turning(P, x), b = turning(N, x);
    const cuts = [...new Set([...a.at, ...b.at].filter(Number.isFinite))].sort((p, q) => p - q);
    const at = [...cuts, ...cuts.slice(1).map((c, i) => (c + cuts[i]) / 2), (cuts[0] ?? 0) - 1.7, (cuts[cuts.length - 1] ?? 0) + 1.7];
    const lost: number[] = [], extra: number[] = [];
    let wide = false;
    for (const v of at) {
      const p = says(prev, { [x]: v }), n = says(next, { [x]: v });
      if (p === n) continue;
      (p ? lost : extra).push(v);
      if (!cuts.includes(v)) wide = true;
    }
    if (lost.length || extra.length) return { same: false, lost, extra, finite: !wide };
    const waves = [...P, ...N].some((p) => hasFn(p.l, ['sin', 'cos', 'tan']) || hasFn(p.r, ['sin', 'cos', 'tan']));
    const constant = P.length === 1 && N.length === 1 && P[0].rel === N[0].rel && sameValue(bin('sub', P[0].l, P[0].r), bin('sub', N[0].l, N[0].r));
    return { ...none, same: (a.exact && b.exact) || constant || !waves ? true : null };
  }
  if (P.length !== 1 || N.length !== 1 || P[0].rel !== '=' || N[0].rel !== '=') return { ...none, same: null };
  // Several letters: the same up to a factor, or one letter written through the others.
  const f = bin('sub', P[0].l, P[0].r), g = bin('sub', N[0].l, N[0].r);
  const factors = SAMPLES.map((_, k) => { const at = scope(vars, k); return evalExpr(f, at) / evalExpr(g, at); }).filter(Number.isFinite);
  if (factors.length > 2 && factors.every((r) => near(r, factors[0], 1e-8)) && Math.abs(factors[0]) > 1e-9) return { ...none, same: true };
  const solved = (p: Part) => (p.l.t === 'var' && !varsOf(p.r).has(p.l.n) ? { v: p.l.n, e: p.r } : p.r.t === 'var' && !varsOf(p.l).has(p.r.n) ? { v: p.r.n, e: p.l } : null);
  for (const [s, other] of [[solved(N[0]), f], [solved(P[0]), g]] as const) {
    if (!s) continue;
    const left = SAMPLES.map((_, k) => { const at = scope(vars, k); at[s.v] = evalExpr(s.e, at); return Number.isFinite(at[s.v]) ? evalExpr(other, at) : NaN; }).filter(Number.isFinite);
    if (left.length > 1) return { ...none, same: left.every((v) => Math.abs(v) < 1e-7) };
  }
  return { ...none, same: null };
};

const compare = (prev: Line, next: Line): Compared => {
  const none = { lost: [], extra: [], finite: false };
  if (prev.kind === 'expr') {
    const sides = next.kind === 'expr' ? next.exprs : next.any.length === 1 && next.any[0].every((p) => p.rel === '=') ? [next.any[0][0].l, ...next.any[0].map((p) => p.r)] : null;
    // "x = 5" can't be judged against an expression unless its first side repeats it.
    // A letter the exercise doesn't have is a name the student gave something (u = x²).
    if (!sides || next.vars.some((v) => !prev.vars.includes(v)) || (next.kind === 'relation' && sides[0].t === 'var' && prev.exprs[0].t !== 'var')) return { ...none, same: null };
    const all = sides.map((s) => sameValue(prev.exprs[prev.exprs.length - 1], s));
    return { ...none, same: all.includes(false) ? false : all.includes(null) ? null : true };
  }
  if (next.kind === 'expr') return { ...none, same: null };
  const point = pairPoint(prev);
  if (point) return next.vars.every((v) => v in point) ? { ...none, same: says(next.any, point) } : { ...none, same: null };
  const vars = [...new Set([...prev.vars, ...next.vars])];
  if (vars.length > prev.vars.length) return { ...none, same: null }; // a new letter: a substitution
  const first = compareAny(prev.any, next.any, vars);
  return first.same === false && next.also ? (compareAny(prev.any, next.also, vars).same ? { ...none, same: true } : first) : first;
};

// ── The usual mistakes ──────────────────────────────────────────────────────

const isSum = (e: Expr): e is Extract<Expr, { a: Expr; b: Expr }> => e.t === 'add' || e.t === 'sub';
const constant = (e: Expr) => varsOf(e).size === 0;
const isPow = (e: Expr): e is { t: 'pow'; a: Expr; b: Expr } => e.t === 'pow';

/** What an expression becomes when one well-known rule is broken in one place. */
const brokenExprs = (root: Expr): { slip: SlipId; e: Expr }[] => nodes(root).flatMap(({ e, put }) => {
  const out: { slip: SlipId; e: Expr }[] = [];
  const add = (slip: SlipId, x: Expr) => out.push({ slip, e: put(x) });
  if (isPrime(e)) return hasPrime(e.a) ? out : brokenDerivatives(e.a).map((b) => ({ slip: b.slip, e: put(b.e) }));
  if (e.t === 'mul') for (const [k, s] of [[e.a, e.b], [e.b, e.a]]) {
    if (!isSum(s)) continue;
    const [first, ...rest] = termsOf(s);
    if (constant(k) && evalExpr(k) < 0) add('distributeSign', sumOf([bin('mul', k, first), ...rest.map((r) => negate(bin('mul', k, r)))]));
    add('distribute', sumOf([bin('mul', k, first), ...rest]));
    add('distribute', sumOf([first, ...rest.map((r) => bin('mul', k, r))]));
  }
  if (e.t === 'neg' && isSum(e.a)) { const [first, ...rest] = termsOf(e.a); add('distributeSign', sumOf([negate(first), ...rest])); }
  if (e.t === 'sub' && isSum(e.b)) { const [first, ...rest] = termsOf(e.b); add('distributeSign', sumOf([...termsOf(e.a), negate(first), ...rest])); }
  if (e.t === 'sub' && e.b.t === 'mul') for (const [k, s] of [[e.b.a, e.b.b], [e.b.b, e.b.a]]) {
    if (!isSum(s)) continue;
    const [first, ...rest] = termsOf(s);
    add('distributeSign', sumOf([...termsOf(e.a), negate(bin('mul', k, first)), ...rest.map((r) => bin('mul', k, r))]));
  }
  if (isPow(e)) {
    const k = constant(e.b) ? evalExpr(e.b) : NaN;
    if (isSum(e.a) && k > 1) { const [a, b] = [e.a.a, e.a.b]; add('square', bin('add', bin('pow', a, e.b), bin('pow', b, e.b))); if (e.a.t === 'sub') add('square', bin('sub', bin('pow', a, e.b), bin('pow', b, e.b))); }
    if (isPow(e.a)) add('powerRule', bin('pow', e.a.a, bin('add', e.a.b, e.b)));
    if (e.a.t === 'neg' && k % 2 === 0) add('negativeSquare', { t: 'neg', a: bin('pow', e.a.a, e.b) });
    if (constant(e.a) && k > 1) add('powerRule', bin('mul', e.a, e.b));
  }
  if (e.t === 'neg' && isPow(e.a) && constant(e.a.b) && evalExpr(e.a.b) % 2 === 0) add('negativeSquare', bin('pow', { t: 'neg', a: e.a.a }, e.a.b));
  if (e.t === 'mul') {
    const p = isPow(e.a) ? e.a : bin('pow', e.a, num(1)), q = isPow(e.b) ? e.b : bin('pow', e.b, num(1));
    if ((isPow(e.a) || isPow(e.b)) && isPow(p) && isPow(q) && show(p.a) === show(q.a)) add('powerRule', bin('pow', p.a, bin('mul', p.b, q.b)));
  }
  if (e.t === 'fn' && e.f === 'sqrt' && isSum(e.a)) add('rootSum', { ...e.a, a: { t: 'fn', f: 'sqrt', a: e.a.a }, b: { t: 'fn', f: 'sqrt', a: e.a.b } });
  if (isSum(e)) {
    const terms = termsOf(e);
    // a/b + c/d → (a+c)/(b+d)
    const split = (x: Expr) => (x.t === 'div' ? { n: x.a, d: x.b, s: 1 } : x.t === 'neg' && x.a.t === 'div' ? { n: x.a.a, d: x.a.b, s: -1 } : null);
    if (terms.length === 2) {
      const [p, q] = terms.map(split);
      if (p && q) { add('fractionAdd', bin('div', bin('add', p.n, bin('mul', num(q.s), q.n)), bin('add', p.d, q.d))); add('fractionAdd', bin('div', bin('add', p.n, bin('mul', num(q.s), q.n)), p.d)); add('fractionAdd', bin('div', bin('add', p.n, bin('mul', num(q.s), q.n)), bin('mul', p.d, q.d))); }
    }
    // 3x + 2 → 5x
    const [x] = [...varsOf(e)];
    const q = x && varsOf(e).size === 1 ? ratioOf(e, x) : null;
    if (q && q.d.length === 1 && q.n.length > 1) {
      const c = q.n.map((v) => v / q.d[0]), filled = c.flatMap((v, i) => (v ? [i] : []));
      if (filled.length === 2) for (const i of filled) if (i) add('unlike', bin('mul', num(c[filled[0]] + c[filled[1]]), bin('pow', { t: 'var', n: x }, num(i))));
    }
    // 2 + 3 × 4 → 20
    if (e.b.t === 'mul' || e.b.t === 'div') add('order', bin(e.b.t, bin(e.t, e.a, e.b.a), e.b.b));
  }
  return out;
});

const line1 = (l: Expr, rel: Rel, r: Expr, vars: string[]): Line => ({ kind: 'relation', exprs: [], any: [[{ l, rel, r }]], vars, source: '' });
const FLIP: Record<Rel, Rel> = { '=': '=', '≠': '≠', '<': '>', '>': '<', '≤': '≥', '≥': '≤' };

/** Which usual mistake turns the line before into this one? */
export const findSlip = (prev: Line, next: Line): SlipId | undefined => {
  const same = (l: Line) => compare(l, next).same === true;
  if (prev.kind === 'expr') {
    const last = prev.exprs[prev.exprs.length - 1];
    const hit = brokenExprs(last).find((b) => same({ ...prev, exprs: [b.e] }));
    if (hit) return hit.slip;
    if (same({ ...prev, exprs: [negate(last)] })) return 'signOnly';
    return constant(last) ? 'arithmetic' : undefined;
  }
  if (prev.any.length !== 1 || prev.any[0].length !== 1 || next.kind !== 'relation' || prev.vars.length > 1) return undefined;
  const { l, rel, r } = prev.any[0][0], v = prev.vars;
  if (rel !== '=' && same(line1(l, FLIP[rel], r, v))) return 'flip';
  const L = termsOf(l), R = termsOf(r), broken: { slip: SlipId; l: Expr; r: Expr }[] = [];
  const x = v[0];
  const li = x ? ratioOf(l, x) : null, ri = x ? ratioOf(r, x) : null;
  // ax = b, solved the wrong way round
  if (li && ri && li.d.length === 1 && li.n.length === 2 && ri.n.length === 1 && ri.d.length === 1) {
    const a = li.n[1] / li.d[0], c = li.n[0] / li.d[0], b = ri.n[0] / ri.d[0], X: Expr = { t: 'var', n: x };
    if (Math.abs(c) < 1e-12) for (const w of [b - a, b + a, a / b, b * a]) if (!near(w, b / a)) broken.push({ slip: 'inverse', l: X, r: num(w) });
    if (Math.abs(c) < 1e-12) broken.push({ slip: 'signOnly', l: X, r: num(-b / a) });
    else { broken.push({ slip: 'divideAll', l: bin('add', X, num(c)), r: num(b / a) }, { slip: 'divideAll', l: bin('add', X, num(c / a)), r: num(b) }); }
  }
  for (const [from, to, left] of [[L, R, true], [R, L, false]] as const) from.forEach((t, i) => {
    if (constant(t) && near(evalExpr(t), 0)) return;
    const rest = sumOf(from.filter((_, j) => j !== i)), other = sumOf([...to, t]);
    broken.push({ slip: 'signMove', l: left ? rest : other, r: left ? other : rest });
  });
  broken.push(...brokenExprs(l).map((b) => ({ slip: b.slip, l: b.e, r })), ...brokenExprs(r).map((b) => ({ slip: b.slip, l, r: b.e })));
  const hit = broken.find((b) => same(line1(b.l, rel, b.r, v)));
  if (hit) return hit.slip;
  // The letters are handled right and only a number is off: an arithmetic slip.
  const n = next.any.length === 1 && next.any[0].length === 1 ? next.any[0][0] : null;
  const nl = n && x ? ratioOf(n.l, x) : null, nr = n && x ? ratioOf(n.r, x) : null;
  if (n && nl && nr && li && ri && [li, ri, nl, nr].every((q) => q.d.length === 1)) {
    const slope = (p: Ratio, q: Ratio) => pAdd(p.n.map((c) => c / p.d[0]), q.n.map((c) => c / q.d[0]), -1).slice(1);
    const s = slope(li, ri), t = slope(nl, nr);
    if (s.length === t.length && s.length && s.every((c, i) => near(c, t[i]) || near(c, -t[i]))) return 'arithmetic';
  }
  return undefined;
};

// ── Checking the page ───────────────────────────────────────────────────────

const plainNumber = (e: Expr): boolean => {
  const a = e.t === 'neg' ? e.a : e;
  if (a.t === 'num') return true;
  const top = a.t === 'div' && a.a.t === 'neg' && e === a ? a.a.a : a.t === 'div' ? a.a : null; // -1/2 reads as (-1)/2
  if (a.t === 'div' && top?.t === 'num' && a.b.t === 'num') { const f = asFraction(top.v / a.b.v); return !!f && f.q === a.b.v && f.q > 1; }
  return false;
};
/** Nothing left to work out in a number: 3√2, (1+√5)/2, 7/3, but not 6/2 or √9. */
/** √8 still has a 2 to take out. */
const openRoot = (e: Expr) => nodes(e).some((n) => { if (n.e.t !== 'fn' || n.e.f !== 'sqrt') return false; const v = evalExpr(n.e.a); return !Number.isInteger(v) || [2, 3, 5, 7, 11, 13].some((k) => v % (k * k) === 0); });
const finishedNumber = (e: Expr): boolean => plainNumber(e) || (constant(e) && !openRoot(e) && nodes(e).some((n) => n.e.t === 'fn' || n.e.t === 'var') && !asFraction(evalExpr(e))
  && nodes(e).every((n) => n.e.t === 'num' || n.e.t === 'neg' || !constant(n.e) || n.e.t === 'fn' || n.e.t === 'var' || nodes(n.e).some((k) => k.e.t === 'fn' || k.e.t === 'var') || plainNumber(n.e)));

/** Is this the end of the exercise? */
const finished = (start: Line, line: Line): boolean => {
  if (start.kind === 'expr') {
    const last = line.kind === 'expr' ? line.exprs[line.exprs.length - 1] : line.any[0][line.any[0].length - 1].r;
    if (start.exprs.some(hasPrime)) return derivativeDone(last, finishedNumber);
    if (!start.vars.length) return finishedNumber(last);
    const [x] = start.vars;
    if (start.vars.length > 1 || show(last) === show(start.exprs[0])) return false;
    const q = ratioOf(last, x);
    if (!q || q.d.length > 1) return false;
    // A tidy sum (one term per power), or a product when the start was a sum.
    const tidy = (e: Expr) => termsOf(e).length === (ratioOf(e, x)?.n.filter((c) => Math.abs(c) > 1e-10).length || 1) && !nodes(e).some((n) => n.e.t === 'mul' && (isSum(n.e.a) || isSum(n.e.b) || (constant(n.e.a) && constant(n.e.b)))) && !nodes(e).some((n) => isPow(n.e) && isSum(n.e.a));
    if (last.t !== 'mul') return tidy(last);
    return isSum(start.exprs[0]) && tidy(start.exprs[0]) ? q.n.length > 2 : tidy(last);
  }
  const [x] = start.vars;
  if (start.vars.length === 2 && pairPoint(start)) return start.vars.every((v) => line.any.length === 1 && line.any[0].some((p) => p.rel === '=' && p.l.t === 'var' && p.l.n === v && finishedNumber(p.r)));
  if (start.vars.length !== 1) return false;
  const alone = (e: Expr) => e.t === 'var' && e.n === x;
  return line.any.every((g) => g.every((p) => (alone(p.l) && finishedNumber(p.r)) || (alone(p.r) && finishedNumber(p.l))));
};

const roundedMatch = (prev: Line, next: Line): boolean => {
  const decimals = (e: Expr) => { const a = e.t === 'neg' ? e.a : e; return a.t === 'num' ? (String(a.v).split('.')[1]?.length ?? 0) : 0; };
  const fits = (true_: number, e: Expr) => decimals(e) > 0 && Math.abs(true_ - evalExpr(e)) <= 0.5001 * 10 ** -decimals(e);
  if (prev.kind === 'expr') { const last = next.kind === 'expr' ? next.exprs[next.exprs.length - 1] : null; return !!last && constant(prev.exprs[0]) && fits(evalExpr(prev.exprs[prev.exprs.length - 1]), last); }
  if (prev.vars.length !== 1 || next.kind !== 'relation' || next.vars[0] !== prev.vars[0] || prev.any.flat().some((p) => p.rel !== '=')) return false;
  const roots = turning(prev.any.flat(), prev.vars[0]).at.filter((v) => says(prev.any, { [prev.vars[0]]: v }));
  const given = next.any.map((g) => (g.length === 1 && g[0].rel === '=' && g[0].l.t === 'var' ? g[0].r : null));
  return roots.length > 0 && given.length === roots.length && roots.every((r) => given.some((e) => e && (fits(r, e) || near(r, evalExpr(e)))));
};

const names = (vs: number[]) => [...new Set(vs.map((v) => show(niceNumber(v))))].slice(0, 4);

/** Check every line against the start of the exercise and the line before it. */
export const checkWork = (problem: string, lines: string[], decimalComma = false): StepCheck[] => {
  const start = readLine(problem, decimalComma);
  let prev = start, broken = false;
  // Two unknowns are found one at a time: "x = 3", and later "y = 1".
  const pair = start && pairPoint(start) ? start : null, found = new Set<string>();
  const ends = (line: Line) => { if (pair) for (const [v, e] of valuesIn(line)) if (finishedNumber(e)) found.add(v); return finished(start!, line) || (!!pair && pair.vars.every((v) => found.has(v))); };
  return lines.map((raw): StepCheck => {
    const line = readLine(raw, decimalComma);
    if (!line) return { status: 'unreadable' };
    if (!start || !prev) return { status: 'unsure' };
    const c = compare(start, line);
    if (c.same === true) { prev = line; broken = false; return { status: ends(line) ? 'done' : 'ok' }; }
    if (roundedMatch(start, line)) { prev = line; broken = false; return { status: 'rounded' }; }
    if (c.same === null) return { status: 'unsure' };
    const step = prev === start ? c : compare(prev, line);
    if (broken && step.same) { prev = line; return { status: 'carried' }; }
    const equations = start.kind === 'relation' && [...start.any.flat(), ...line.any.flat()].every((p) => p.rel === '=');
    if (equations && c.finite && c.lost.length && !c.extra.length && line.any.flat().length && c.lost.length < turning(start.any.flat(), start.vars[0]).at.length) {
      return { status: 'lost', values: names(c.lost) }; // the next line may still bring it back
    }
    if (equations && c.finite && c.extra.length && !c.lost.length) return { status: 'extra', values: names(c.extra) };
    const slip = (pair && pairSlip([prev, pair], line, pair.vars)) || findSlip(prev, line);
    prev = line;
    broken = true;
    return { status: 'wrong', ...(slip && { slip }) };
  });
};

// ── The next move ───────────────────────────────────────────────────────────

export type MoveId = 'expand' | 'clear' | 'collect' | 'gather' | 'constant' | 'divide' | 'divideFlip' | 'zero' | 'factor' | 'product' | 'root' | 'formula' | 'surd' | 'compute' | 'fractions' | 'multiplyOut' | RuleMove | PairMove | 'dTidy';
/** What to do next, what with, and the line it gives. */
export interface Move { move: MoveId; what: string; line: string }

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const polyExpr = (p: Poly, x: string): Expr => {
  const terms = trim(p).map((c, i) => ({ c, i })).filter((t) => Math.abs(t.c) > 1e-10).reverse().map(({ c, i }) => {
    const v: Expr = i === 1 ? { t: 'var', n: x } : bin('pow', { t: 'var', n: x }, num(i));
    const k = Math.abs(c), size = i === 0 ? niceNumber(k) : near(k, 1) ? v : bin('mul', niceNumber(k), v);
    return c < 0 ? negate(size) : size;
  });
  return sumOf(terms);
};
const hasBrackets = (e: Expr) => nodes(e).some((n) => (n.e.t === 'mul' && (isSum(n.e.a) || isSum(n.e.b))) || (n.e.t === 'pow' && isSum(n.e.a)) || (n.e.t === 'neg' && isSum(n.e.a)) || (n.e.t === 'sub' && isSum(n.e.b)));

/** A sensible next step for the exercises school is full of; null when only a teacher would know. */
export const nextMove = (source: string, decimalComma = false): Move | null => {
  const line = readLine(source, decimalComma);
  if (!line || line.vars.length > 1) return null;
  const [x] = line.vars;
  if (line.kind === 'expr') {
    const e = line.exprs[line.exprs.length - 1];
    if (hasPrime(e)) return derivativeMove(e);
    if (x) {
      const q = ratioOf(e, x);
      if (!q || q.d.length > 1) return null;
      const tidy = show(polyExpr(q.n.map((c) => c / q.d[0]), x));
      return termsOf(e).length === q.n.filter((c) => Math.abs(c) > 1e-10).length && !hasBrackets(e) ? null : { move: hasBrackets(e) ? 'multiplyOut' : 'collect', what: x, line: tidy };
    }
    // The first operation, from the inside out: powers, then × and ÷, then + and −.
    const all = nodes(e).reverse().filter((n) => n.e.t !== 'num' && !plainNumber(n.e) && ('b' in n.e ? plainNumber(n.e.a) && plainNumber(n.e.b) : n.e.t === 'fn' && plainNumber(n.e.a)));
    const first = all.find((n) => n.e.t === 'pow' || n.e.t === 'fn') ?? all.find((n) => n.e.t === 'mul' || n.e.t === 'div') ?? all[all.length - 1];
    if (!first) return null;
    const v = evalExpr(first.e);
    if (!Number.isFinite(v) || !asFraction(v)) return null;
    const fractions = isSum(first.e) && [first.e.a, first.e.b].some((s) => s.t === 'div' || (s.t === 'neg' && s.a.t === 'div'));
    return { move: fractions ? 'fractions' : 'compute', what: show(first.e), line: show(first.put(niceNumber(v))) };
  }
  if (line.any.length === 2 && x && line.any.every((g) => g.length === 1 && g[0].rel === '=' && g[0].l.t === 'var' && constant(g[0].r) && !finishedNumber(g[0].r))) {
    // x = (2 ± √8)/2 → x = 1 ± √2
    const [u, v] = line.any.map((g) => evalExpr(g[0].r)), mid = asFraction((u + v) / 2), sq = asFraction(((u - v) / 2) ** 2);
    if (!mid || !sq) return null;
    let out = 1, left = sq.p * sq.q; // √(p/q) = √(pq)/q
    for (let k = 2; k * k <= left; k++) while (left % (k * k) === 0) { left /= k * k; out *= k; }
    const size = niceNumber(out / sq.q), root = `${near(out / sq.q, 1) ? '' : show(size)}√(${left})`;
    return { move: 'surd', what: '', line: left === 1 ? `${x} = ${show(niceNumber(Math.max(u, v)))} or ${x} = ${show(niceNumber(Math.min(u, v)))}` : `${x} = ${mid.p ? `${show(niceNumber(mid.p / mid.q))} ` : ''}±${mid.p ? ' ' : ''}${root}` };
  }
  if (line.any.length !== 1 || line.any[0].length !== 1 || !x) return null;
  const { l, rel, r } = line.any[0][0], write = (a: Expr, b: Expr, w: Rel = rel) => `${show(a)} ${w} ${show(b)}`;
  const L = ratioOf(l, x), R = ratioOf(r, x);
  if (!L || !R || L.d.length > 1 || R.d.length > 1) return null;
  const p = L.n.map((c) => c / L.d[0]), q = R.n.map((c) => c / R.d[0]), deg = Math.max(p.length, q.length) - 1;
  const X: Expr = { t: 'var', n: x };

  if (deg === 1) {
    const parts = [...p, ...q].map(asFraction);
    if (parts.some((f) => !f)) return null;
    const m = parts.reduce((k, f) => (k * f!.q) / gcd(k, f!.q), 1);
    if (hasBrackets(l) || hasBrackets(r)) return { move: 'expand', what: '', line: write(polyExpr(p, x), polyExpr(q, x)) };
    const count = (e: Expr, c: Poly) => termsOf(e).length > Math.max(1, c.filter((v) => Math.abs(v) > 1e-10).length);
    if (count(l, p) || count(r, q)) return { move: 'collect', what: x, line: write(polyExpr(p, x), polyExpr(q, x)) };
    const onlyX = p.length === 2 && Math.abs(p[0]) < 1e-10 && q.length === 1;
    if (m > 1 && !onlyX) return { move: 'clear', what: String(m), line: write(polyExpr(p.map((c) => c * m), x), polyExpr(q.map((c) => c * m), x)) };
    if (q.length === 2 && p.length === 1) return { move: 'gather', what: show(polyExpr([0, q[1]], x)), line: write(r, l, FLIP[rel]) };
    if (q.length === 2) return { move: 'gather', what: show(polyExpr([0, q[1]], x)), line: write(polyExpr(pAdd(p, [0, q[1]], -1), x), polyExpr([q[0]], x)) };
    if (Math.abs(p[0]) > 1e-10) return { move: 'constant', what: show(niceNumber(p[0])), line: write(polyExpr([0, p[1]], x), polyExpr([q[0] - p[0]], x)) };
    if (near(p[1], 1)) return null;
    return { move: p[1] < 0 && rel !== '=' ? 'divideFlip' : 'divide', what: show(niceNumber(p[1])), line: write(X, niceNumber(q[0] / p[1]), p[1] < 0 ? FLIP[rel] : rel) };
  }
  if (deg !== 2 || rel !== '=') return null;
  const f = pAdd(p, q, -1), zero = r.t === 'num' && r.v === 0;
  if (f.length !== 3) return { move: 'gather', what: show(polyExpr([0, 0, q[2]], x)), line: write(polyExpr(f, x), num(0)) };
  const roots = realRoots(f), answer = (rs: number[]) => rs.map((v) => `${x} = ${show(niceNumber(v))}`).join(' or ');
  if (zero && l.t !== 'add' && l.t !== 'sub' && (l.t === 'mul' || l.t === 'pow') && roots.every(asFraction)) return { move: 'product', what: '', line: answer(roots) };
  if (Math.abs(f[1]) < 1e-10) {
    const k = -f[0] / f[2];
    if (k < 0) return null;
    if (l.t === 'pow') return asFraction(Math.sqrt(k)) ? { move: 'root', what: show(niceNumber(k)), line: `${x} = ±${show(niceNumber(Math.sqrt(k)))}` } : { move: 'root', what: show(niceNumber(k)), line: `${x} = ±√(${show(niceNumber(k))})` };
    return { move: 'constant', what: show(niceNumber(f[0])), line: write(bin('pow', X, num(2)), niceNumber(k)) };
  }
  if (!zero || hasBrackets(l)) return { move: 'zero', what: '', line: write(polyExpr(f, x), num(0)) };
  if (!roots.length) return null;
  const fr = roots.map(asFraction);
  if (fr.every((g) => g && g.q <= 12)) {
    const bracket = (g: { p: number; q: number }): Expr => polyExpr([-g.p, g.q], x);
    const two = fr.length === 1 ? [fr[0]!, fr[0]!] : [fr[0]!, fr[1]!], k = f[2] / (two[0].q * two[1].q);
    const prod = fr.length === 1 ? bin('pow', bracket(two[0]), num(2)) : bin('mul', bracket(two[0]), bracket(two[1]));
    return { move: 'factor', what: '', line: write(near(k, 1) ? prod : bin('mul', niceNumber(k), prod), num(0)) };
  }
  const [c, b, a] = f;
  return { move: 'formula', what: '', line: `${x} = (${show(niceNumber(-b))} ± √(${show(niceNumber(b * b - 4 * a * c))}))/${show(niceNumber(2 * a))}` };
};

/** The next move, knowing the whole page: with two unknowns the last line alone isn't enough. */
export const nextMoveFor = (problem: string, good: string[], decimalComma = false): Move | null => {
  const start = readLine(problem, decimalComma), at = good.at(-1) ?? problem;
  if (start?.exprs.some(hasPrime)) {
    // The rules are done: only shorter writing is left, never opening brackets.
    const last = readLine(at, decimalComma)?.exprs.at(-1);
    if (last && !hasPrime(last)) { const short = show(neat(last)); return short === show(last) ? null : { move: 'dTidy', what: '', line: short }; }
  }
  if (!start || !pairPoint(start)) return nextMove(at, decimalComma);
  const m = pairMove(start, good.map((l) => readLine(l, decimalComma)).filter((l): l is Line => !!l));
  return m === 'single' ? nextMove(at, decimalComma) : m;
};

/** The solutions of a one-letter equation, for the "answer" of a saved question. */
export const solutionsOf = (problem: string, decimalComma = false): string[] | null => {
  const line = readLine(problem, decimalComma);
  if (!line) return null;
  if (line.kind === 'expr') { const e = line.exprs[0]; return line.vars.length ? null : asFraction(evalExpr(e)) ? names([evalExpr(e)]) : null; }
  if (line.vars.length !== 1 || line.any.flat().some((p) => p.rel !== '=')) return null;
  const t = turning(line.any.flat(), line.vars[0]);
  const good = t.at.filter((v) => says(line.any, { [line.vars[0]]: v }));
  return t.exact && good.length && good.every(asFraction) ? names(good) : null;
};

/** The exercise with a solution put in: 2(2 + 3) = 10, and what both sides come to. */
export const proofOf = (problem: string, decimalComma = false): { line: string; value: string }[] => {
  const line = readLine(problem, decimalComma), sols = solutionsOf(problem, decimalComma);
  if (line && pairPoint(line)) return pairProof(line).map((l) => ({ line: l, value: '' }));
  if (!line || line.kind !== 'relation' || !sols || line.any.length !== 1 || line.any[0].length !== 1) return [];
  const { l, r } = line.any[0][0], [x] = line.vars;
  return sols.slice(0, 2).flatMap((s) => {
    const v = parseExpr(tidyMath(s));
    if (!v) return [];
    const put = (e: Expr): Expr => (e.t === 'var' ? (e.n === x ? v : e) : e.t === 'num' ? e : 'b' in e ? { ...e, a: put(e.a), b: put(e.b) } : { ...e, a: put(e.a) });
    return [{ line: `${show(put(l), 'tex')} = ${show(put(r), 'tex')}`, value: show(niceNumber(evalExpr(l, { [x]: evalExpr(v) })), 'tex') }];
  });
};
