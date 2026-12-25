// Derivatives in the maths workspace: which rule was broken, which comes next,
// and when a student is done. Checking itself is in steps.ts: (…)' is a value
// like any other, so a half-finished line can be compared with numbers.
import { bin, byLetter, times, derive, evalExpr, hasPrime, isPrime, neat, nodes, num, prime, show, termsOf, varsOf, type Break, type Expr, type RuleSlip } from './expr.js';

const still = (e: Expr) => varsOf(e).size === 0;
const WAYS: Record<RuleSlip, number> = { productRule: 1, chainRule: 1, quotientRule: 4, powerDown: 3, trigSign: 1, expRule: 2, derivConstant: 1 };

/** What (a)' becomes when one rule is broken, once or every time. */
export const brokenDerivatives = (a: Expr): { slip: RuleSlip; e: Expr }[] => (Object.keys(WAYS) as RuleSlip[]).flatMap((slip) => {
  const x = byLetter(a);
  let uses = 0;
  const count: Break = (r) => { if (r === slip) uses++; return 0; };
  derive(a, x, count);
  const at = (way: number, only: number | null): Expr => { let k = 0; return derive(a, x, (r) => (r === slip && (only === null || k++ === only) ? way : 0)); };
  const once = Array.from({ length: Math.min(uses, 6) }, (_, i) => i);
  return Array.from({ length: WAYS[slip] }, (_, w) => w + 1).flatMap((way) => [...once.map((i) => ({ slip, e: at(way, i) })), ...(uses > 1 ? [{ slip, e: at(way, null) }] : [])]);
});

const factors = (e: Expr): Expr[] => (e.t === 'mul' ? [...factors(e.a), ...factors(e.b)] : [e]);
/** No mark left, and no plain arithmetic either: 3 · 2x and x¹ still have a step to go. */
export const derivativeDone = (e: Expr, tidyNumber: (e: Expr) => boolean): boolean => {
  if (hasPrime(e)) return false;
  if (!nodes(e).every(({ e: n }) => {
    if (still(n) && n.t !== 'num' && !tidyNumber(n)) return false;
    if (n.t === 'pow' && still(n.b)) { const k = evalExpr(n.b); return k !== 1 && k !== 0; }
    if (n.t === 'mul') { const f = factors(n).filter((p) => p.t === 'num'); return f.length < 2 && !f.some((p) => p.t === 'num' && (p.v === 1 || p.v === 0)); }
    return true;
  })) return false;
  // Alike terms belong together: x² + 2x².
  const kinds = termsOf(e).map((t) => factors(t.t === 'neg' ? t.a : t).filter((p) => !still(p)).map((p) => show(p)).sort().join('·'));
  return new Set(kinds).size === kinds.length;
};

export type RuleMove = 'dSum' | 'dPower' | 'dKnown' | 'dFactor' | 'dProduct' | 'dQuotient' | 'dChain';

const bare = (e: Expr) => e.t === 'var';
const natural = (e: Expr) => e.t === 'var' && e.n === 'e';
/** x, 5, x³, 4x², sin x, eˣ: one rule and done. */
const single = (e: Expr): 'power' | 'known' | null => {
  if (still(e) || bare(e)) return 'power';
  if (e.t === 'neg') return single(e.a);
  if (e.t === 'mul' && still(e.a)) return single(e.b);
  if (e.t === 'div' && still(e.b)) return single(e.a);
  if (e.t === 'pow') return bare(e.a) && still(e.b) ? 'power' : still(e.a) && bare(e.b) ? 'known' : null;
  return e.t === 'fn' && !isPrime(e) && bare(e.a) ? 'known' : null;
};

/** The next rule for the first (…)' that is still there. */
export const derivativeMove = (line: Expr): { move: RuleMove; what: string; line: string } | null => {
  const at = nodes(line).find((n) => isPrime(n.e) && !hasPrime((n.e as { a: Expr }).a));
  if (!at) return null;
  const a = (at.e as { a: Expr }).a, x = byLetter(a);
  const write = (move: RuleMove, what: string, e: Expr) => ({ move, what, line: show(neat(at.put(e))) });
  const uv = (u: Expr, v: Expr) => `u = ${show(u)}, v = ${show(v)}`;
  const terms = termsOf(a);
  if (terms.length > 1) {
    const kinds = terms.map(single);
    if (kinds.every(Boolean)) return write(kinds.includes('known') ? 'dSum' : 'dPower', '', derive(a, x));
    return write('dSum', '', terms.slice(1).reduce<Expr>((s, t) => (t.t === 'neg' ? bin('sub', s, prime(t.a)) : bin('add', s, prime(t))), terms[0].t === 'neg' ? { t: 'neg', a: prime(terms[0].a) } : prime(terms[0])));
  }
  const kind = single(a);
  if (kind) return write(kind === 'power' ? 'dPower' : 'dKnown', kind === 'known' ? `(${show(a)})' = ${show(derive(a, x))}` : '', derive(a, x));
  if (a.t === 'neg') return write('dFactor', '', { t: 'neg', a: prime(a.a) });
  if (a.t === 'mul') {
    if (still(a.a)) return write('dFactor', show(a.a), bin('mul', a.a, prime(a.b)));
    if (still(a.b)) return write('dFactor', show(a.b), bin('mul', a.b, prime(a.a)));
    return write('dProduct', uv(a.a, a.b), bin('add', bin('mul', prime(a.a), a.b), bin('mul', a.a, prime(a.b))));
  }
  if (a.t === 'div') {
    if (still(a.b)) return write('dFactor', show(bin('div', num(1), a.b)), bin('div', prime(a.a), a.b));
    return write('dQuotient', uv(a.a, a.b), bin('div', bin('sub', bin('mul', prime(a.a), a.b), bin('mul', a.a, prime(a.b))), bin('pow', a.b, num(2))));
  }
  const u = a.t === 'fn' ? a.a : a.t === 'pow' && still(a.b) ? a.a : a.t === 'pow' && still(a.a) ? a.b : null;
  if (!u) return null;
  // The outside's derivative, with the inside left as it is, times (inside)'.
  const outer = derive(a.t === 'fn' ? { ...a, a: { t: 'var', n: x } } : bin('pow', a.t === 'pow' && still(a.b) ? { t: 'var', n: x } : (a as { a: Expr }).a, a.t === 'pow' && still(a.b) ? a.b : { t: 'var', n: x }), x);
  const put = (e: Expr): Expr => (e.t === 'var' ? (e.n === x && !natural(e) ? u : e) : e.t === 'num' ? e : 'b' in e ? { ...e, a: put(e.a), b: put(e.b) } : { ...e, a: put(e.a) });
  return write('dChain', `u = ${show(u)}`, times(put(outer), prime(u)));
};
