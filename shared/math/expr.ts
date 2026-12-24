// School maths as a small tree: read what a student types, work it out, print it
// back. No library: it runs on every keystroke and must know "2x" and "3½".

export type Expr =
  | { t: 'num'; v: number }
  | { t: 'var'; n: string }
  | { t: 'neg'; a: Expr }
  | { t: 'add' | 'sub' | 'mul' | 'div' | 'pow'; a: Expr; b: Expr }
  | { t: 'fn'; f: string; a: Expr };

export const num = (v: number): Expr => (v < 0 ? { t: 'neg', a: { t: 'num', v: -v } } : { t: 'num', v });
export const bin = (t: 'add' | 'sub' | 'mul' | 'div' | 'pow', a: Expr, b: Expr): Expr => ({ t, a, b });

const FNS: Record<string, (x: number) => number> = {
  sqrt: (x) => (x < 0 ? NaN : Math.sqrt(x)), abs: Math.abs, sin: Math.sin, cos: Math.cos, tan: Math.tan,
  ln: (x) => (x <= 0 ? NaN : Math.log(x)), log: (x) => (x <= 0 ? NaN : Math.log10(x)), exp: Math.exp,
};
const CONSTS: Record<string, number> = { pi: Math.PI, e: Math.E };
const SUPER = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const VULGAR: Record<string, string> = { '½': '(1/2)', '⅓': '(1/3)', '⅔': '(2/3)', '¼': '(1/4)', '¾': '(3/4)', '⅕': '(1/5)', '⅛': '(1/8)' };

/** One spelling for the many ways to type the same sign. `decimalComma`: "0,5" is a number (Russian). */
export const tidyMath = (raw: string, decimalComma = false): string => {
  let s = raw.normalize('NFC').replace(/[′’‘´`]/g, "'").replace(/[″”“"]/g, "''").replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069$]/g, '')
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660)).replace(/٫/g, '.').replace(/،/g, ',').replace(/؛/g, ';')
    .replace(/(\d)\s*([½⅓⅔¼¾⅕⅛])/g, (_, d: string, f: string) => `(${d}+${VULGAR[f]})`).replace(/[½⅓⅔¼¾⅕⅛]/g, (f) => VULGAR[f])
    .replace(/[−–—]/g, '-').replace(/[×·⋅∙∗]/g, '*').replace(/[÷∶]/g, '/').replace(/\u00a0/g, ' ')
    .replace(new RegExp(`[${SUPER}]+`, 'g'), (d) => `^${[...d].map((c) => SUPER.indexOf(c)).join('')}`)
    .replace(/√\s*(\d+(?:\.\d+)?|[a-zA-Z])/g, 'sqrt($1)').replace(/√/g, 'sqrt').replace(/π/g, ' pi ');
  for (let i = 0; i < 4 && /\\(?:d|t)?frac/.test(s); i++) s = s.replace(/\\[dt]?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, '(($1)/($2))');
  s = s.replace(/\\sqrt\s*\{([^{}]*)\}/g, 'sqrt($1)').replace(/\\(?:left|right|,|;|!|quad)/g, '').replace(/\\(?:cdot|times)/g, '*').replace(/\\div/g, '/')
    .replace(/\\(?:leq?|le)\b/g, '≤').replace(/\\(?:geq?|ge)\b/g, '≥').replace(/\\pm/g, '±').replace(/\\(pi|sin|cos|tan|ln|log)/g, '$1').replace(/\{/g, '(').replace(/\}/g, ')')
    .replace(/<=|=</g, '≤').replace(/>=/g, '≥').replace(/!=|<>/g, '≠').replace(/\+\s*-(?=\s*\w+\s*$)|\+\/-/g, (m) => (m === '+/-' ? '±' : m));
  s = s.replace(/(\d),(\d{3})(?!\d)/g, decimalComma ? '$1.$2' : '$1$2');
  if (decimalComma) s = s.replace(/(\d),(\d)/g, '$1.$2');
  return s.trim();
};

/** Read an expression (already tidied). Null when it isn't one. */
export const parseExpr = (src: string): Expr | null => {
  if (src.length > 200) return null;
  const tokens = src.match(/\d+(?:\.\d+)?|\.\d+|sqrt|abs|sin|cos|tan|ln|log|exp|pi|d\/d[a-z]|[a-zA-Zα-ωΑ-Ω]|[-+*/^()|[\]']|\S/g) ?? [];
  let i = 0, bars = 0, depth = 0;
  const peek = () => tokens[i];
  const fail = (): never => { throw new Error('syntax'); };
  const startsAtom = (k: string | undefined) => !!k && (/^[\d.a-zA-Zα-ωΑ-Ω([]/.test(k) || (k === '|' && bars === 0));
  const sum = (): Expr => {
    if (++depth > 40) fail();
    let a = product();
    while (peek() === '+' || peek() === '-') { const op = tokens[i++]; a = bin(op === '+' ? 'add' : 'sub', a, product()); }
    depth--;
    return a;
  };
  const product = (): Expr => {
    let a = signed();
    for (;;) {
      if (peek() === '*' || peek() === '/') { const op = tokens[i++]; a = bin(op === '*' ? 'mul' : 'div', a, signed()); }
      else if (startsAtom(peek())) {
        if (/^[\d.]/.test(peek()) && /^[\d.]/.test(tokens[i - 1])) fail(); // "2 3" is not a product
        a = bin('mul', a, power());
      } else return a;
    }
  };
  const signed = (bare = false): Expr => {
    if (peek() === '-') { i++; return { t: 'neg', a: signed(bare) }; }
    if (peek() === '+') { i++; return signed(bare); }
    return power(bare);
  };
  /** (…)' is the derivative; a function's own argument leaves the mark alone: sin(x)' is (sin x)'. */
  const primed = (a: Expr): Expr => { while (peek() === "'") { i++; a = prime(a); } return a; };
  const power = (inFn = false): Expr => {
    const a = inFn ? atom() : primed(atom());
    if (peek() !== '^') return a;
    i++;
    const p = bin('pow', a, signed(inFn));
    return inFn ? p : primed(p);
  };
  const atom = (): Expr => {
    const k = tokens[i++];
    if (k === undefined) return fail();
    if (/^[\d.]/.test(k)) return { t: 'num', v: Number(k) };
    if (k === '(' || k === '[') { const outer = bars; bars = 0; const a = sum(); bars = outer; if (tokens[i++] !== (k === '(' ? ')' : ']')) fail(); return a; }
    if (k === '|') { bars++; const a = sum(); if (tokens[i++] !== '|') fail(); bars--; return { t: 'fn', f: 'abs', a }; }
    if (/^d\/d/.test(k)) return prime(peek() === '(' ? power() : product()); // d/dx (…)
    if (k in FNS) {
      if (peek() === '^') { i++; const p = atom(); return bin('pow', { t: 'fn', f: k, a: power(true) }, p); }
      return { t: 'fn', f: k, a: peek() === '(' ? atom() : power(true) }; // sin(x)² is (sin x)², sin x² is sin(x²)
    }
    if (k in CONSTS || /^[a-zA-Zα-ωΑ-Ω]$/.test(k)) return { t: 'var', n: k };
    return fail();
  };
  try { const a = sum(); return i === tokens.length ? a : null; } catch { return null; }
};

export const evalExpr = (e: Expr, at: Record<string, number> = {}): number => {
  switch (e.t) {
    case 'num': return e.v;
    case 'var': return at[e.n] ?? CONSTS[e.n] ?? NaN;
    case 'neg': return -evalExpr(e.a, at);
    case 'fn': return isPrime(e) ? evalExpr(derived(e), at) : FNS[e.f](evalExpr(e.a, at));
    default: {
      const a = evalExpr(e.a, at), b = evalExpr(e.b, at);
      if (e.t === 'add') return a + b;
      if (e.t === 'sub') return a - b;
      if (e.t === 'mul') return a * b;
      if (e.t === 'div') return Math.abs(b) < 1e-10 ? NaN : a / b;
      if (a === 0 && b <= 0) return NaN;
      // An odd root of a negative number exists: (-8)^(1/3) = -2.
      if (a < 0 && !Number.isInteger(b)) { const q = Math.round(1 / b); return Math.abs(1 / b - q) < 1e-9 && q % 2 ? -((-a) ** b) : NaN; }
      return a ** b;
    }
  }
};

export const varsOf = (e: Expr, into = new Set<string>()): Set<string> => {
  if (e.t === 'var') { if (!(e.n in CONSTS)) into.add(e.n); }
  else if (e.t !== 'num') { varsOf(e.a, into); if ('b' in e) varsOf(e.b, into); }
  return into;
};

/** Every node, and how to put another in its place. */
export const nodes = (e: Expr, put: (x: Expr) => Expr = (x) => x): { e: Expr; put: (x: Expr) => Expr }[] => {
  const out = [{ e, put }];
  if (e.t === 'neg' || e.t === 'fn') out.push(...nodes(e.a, (x) => put({ ...e, a: x })));
  else if (e.t !== 'num' && e.t !== 'var') out.push(...nodes(e.a, (x) => put({ ...e, a: x })), ...nodes(e.b, (x) => put({ ...e, b: x })));
  return out;
};

/** A sum as signed terms: 3x - 2 + y → 3x, -2, y. */
export const termsOf = (e: Expr): Expr[] =>
  e.t === 'add' ? [...termsOf(e.a), ...termsOf(e.b)]
    : e.t === 'sub' ? [...termsOf(e.a), ...termsOf(e.b).map(negate)]
      : e.t === 'neg' && (e.a.t === 'add' || e.a.t === 'sub') ? termsOf(e.a).map(negate) : [e];
export const negate = (e: Expr): Expr => (e.t === 'neg' ? e.a : { t: 'neg', a: e });
export const sumOf = (terms: Expr[]): Expr => terms.length
  ? terms.slice(1).reduce<Expr>((a, t) => (t.t === 'neg' ? bin('sub', a, t.a) : bin('add', a, t)), terms[0]) : num(0);

/** A decimal as the fraction it came from (2.333… → 7/3), when there is a simple one. */
export const asFraction = (v: number): { p: number; q: number } | null => {
  for (let q = 1; q <= 1000; q++) { const p = Math.round(v * q); if (Math.abs(v - p / q) < 1e-9 * Math.max(1, Math.abs(v))) return { p, q }; }
  return null;
};
/** A number as a student would write it: a whole number or a fraction, else a short decimal. */
export const niceNumber = (v: number): Expr => {
  const f = asFraction(v);
  if (!f) return num(Number(v.toFixed(4)));
  const top = bin('div', num(Math.abs(f.p)), num(f.q));
  return f.q === 1 ? num(f.p) : f.p < 0 ? { t: 'neg', a: top } : top;
};

const LEVEL: Record<Expr['t'], number> = { add: 1, sub: 1, neg: 2, mul: 3, div: 3, pow: 4, fn: 5, num: 5, var: 5 };
/** -3x binds like a minus sign: 5 - (-3x) needs its brackets. */
const level = (e: Expr): number => ((e.t === 'mul' || e.t === 'div') && level(e.a) === 2 ? 2 : LEVEL[e.t]);
/** Print for typing (`text`) or for KaTeX (`tex`). */
export const show = (e: Expr, as: 'text' | 'tex' = 'text'): string => {
  const tex = as === 'tex';
  const wrap = (s: string) => (tex && s.includes('\\frac') ? `\\left(${s}\\right)` : `(${s})`);
  const at = (x: Expr, min: number, strict = false) => { const s = show(x, as); return level(x) < min || (strict && level(x) === min) ? wrap(s) : s; };
  switch (e.t) {
    case 'num': return String(Number(e.v.toFixed(6)));
    case 'var': return e.n === 'pi' ? (tex ? '\\pi ' : 'π') : e.n;
    case 'neg': return `-${at(e.a, 3)}`;
    case 'add': return `${show(e.a, as)} + ${at(e.b, 2, true)}`;
    case 'sub': return `${show(e.a, as)} - ${at(e.b, 2, true)}`;
    case 'div': return tex ? `\\frac{${show(e.a, as)}}{${show(e.b, as)}}` : `${at(e.a, 2)}/${at(e.b, 3, true)}`;
    case 'pow': return tex ? `${at(e.a, 5)}^{${show(e.b, as)}}` : `${at(e.a, 5)}^${at(e.b, 5)}`;
    case 'fn': return isPrime(e) ? `${tex ? `\\left(${show(e.a, as)}\\right)` : `(${show(e.a, as)})`}'` : e.f === 'sqrt' && tex ? `\\sqrt{${show(e.a, as)}}` : e.f === 'abs' ? `|${show(e.a, as)}|` : e.f === 'sqrt' ? `√(${show(e.a, as)})` : `${tex ? `\\${e.f}` : e.f}${wrap(show(e.a, as))}`;
    default: {
      const l = at(e.a, 2), r = at(e.b, 3, e.b.t === 'div' && !tex);
      const dot = tex ? ' \\cdot ' : ' × ';
      return /^[\d.]/.test(r) || (tex && r.startsWith('\\frac') && /\d$/.test(l)) ? `${l}${dot}${r}` : `${l}${r}`;
    }
  }
};

// ── Derivatives ─────────────────────────────────────────────────────────────

type Fn = { t: 'fn'; f: "'"; a: Expr };
/** (a)' as a node of its own, so a half-finished line can be read and checked. */
export const prime = (a: Expr): Fn => ({ t: 'fn', f: "'", a });
export const isPrime = (e: Expr): e is Fn => e.t === 'fn' && e.f === "'";
export const hasPrime = (e: Expr): boolean => nodes(e).some((n) => isPrime(n.e));

const plain = (e: Expr): number | null => (e.t === 'num' ? e.v : e.t === 'neg' && e.a.t === 'num' ? -e.a.v : null);
/** × that drops 1 and 0, and works out numbers next to each other. */
export const times = (a: Expr, b: Expr): Expr => {
  const p = plain(a), q = plain(b);
  if (p !== null && q !== null) return num(p * q);
  if (p === 0 || q === 0) return num(0);
  if (p === 1) return b;
  if (q === 1) return a;
  if (a.t === 'neg') return negate(times(a.a, b));
  if (b.t === 'neg') return negate(times(a, b.a));
  if (q !== null) return times(b, a);
  if (p !== null && b.t === 'mul' && plain(b.a) !== null) return times(num(p * plain(b.a)!), b.b);
  if (a.t === 'div' && !(plain(a.a) !== null && plain(a.b) !== null)) return over(times(a.a, b), a.b);
  if (b.t === 'div' && !(plain(b.a) !== null && plain(b.b) !== null)) return over(times(a, b.a), b.b);
  if (p !== null && b.t === 'div') return niceNumber(p * evalExpr(b));
  if (p === null && b.t === 'mul' && plain(b.a) !== null) return times(b.a, times(a, b.b));
  // 2x sin x, not 2 sin x · x: letters first, functions last. A line with marks keeps the order of its rule.
  const flat = (e: Expr): Expr[] => (e.t === 'mul' ? [...flat(e.a), ...flat(e.b)] : [e]);
  const parts = [...flat(a), ...flat(b)];
  if (parts.some(hasPrime)) return bin('mul', a, b);
  const weight = (e: Expr) => (plain(e) !== null ? 0 : e.t === 'var' || (e.t === 'pow' && e.a.t === 'var' && e.a.n !== 'e') ? 1 : e.t === 'fn' || (e.t === 'pow' && e.a.t === 'fn') ? 4 : e.t === 'pow' && e.a.t === 'var' ? 3 : 2);
  return parts.map((e, i) => ({ e, i })).sort((u, v) => weight(u.e) - weight(v.e) || u.i - v.i).map((u) => u.e).reduce((u, v) => bin('mul', u, v));
};
export const plus = (a: Expr, b: Expr): Expr => {
  const p = plain(a), q = plain(b);
  return p !== null && q !== null ? num(p + q) : p === 0 ? b : q === 0 ? a : b.t === 'neg' ? bin('sub', a, b.a) : bin('add', a, b);
};
const common = (a: number, b: number): number => (b ? common(b, a % b) : Math.abs(a));
/** ÷ that cancels a number, or powers of the same letter: 2x/(2y), x²/x. */
const over = (a: Expr, b: Expr): Expr => {
  if (plain(a) === 0 || plain(b) === 1) return a;
  if (a.t === 'neg') return negate(over(a.a, b));
  const lead = (e: Expr): [number, Expr] => { const p = plain(e); return p !== null ? [p, num(1)] : e.t === 'mul' && plain(e.a) !== null ? [plain(e.a)!, e.b] : [1, e]; };
  const [p, u] = lead(a), [q, v] = lead(b), g = Number.isInteger(p) && Number.isInteger(q) && p && q ? common(p, q) : 1;
  if (g > 1) return over(times(num(p / g), u), times(num(q / g), v));
  const letter = (e: Expr): [string, number] | null => (e.t === 'var' ? [e.n, 1] : e.t === 'pow' && e.a.t === 'var' && Number.isInteger(plain(e.b)) ? [e.a.n, plain(e.b)!] : null);
  const m = letter(u), n = letter(v);
  if (m && n && m[0] === n[0]) {
    const k = m[1] - n[1], x: Expr = { t: 'var', n: m[0] };
    return k >= 0 ? over(times(num(p), raised(x, num(k))), num(q)) : over(num(p), times(num(q), raised(x, num(-k))));
  }
  return bin('div', a, b);
};
const raised = (a: Expr, n: Expr): Expr => { const k = plain(n); return k === 1 ? a : k === 0 ? num(1) : k !== null && a.t === 'pow' && a.a.t === 'var' && plain(a.b) !== null ? bin('pow', a.a, num(k * plain(a.b)!)) : bin('pow', a, n); };
/** Small tidying of a whole line: ×1, +0, 2 × 3. Never opens a bracket. */
export const neat = (e: Expr): Expr => {
  switch (e.t) {
    case 'neg': { const a = neat(e.a); return plain(a) === 0 ? a : negate(a); }
    case 'add': return plus(neat(e.a), neat(e.b));
    case 'sub': return plus(neat(e.a), negate(neat(e.b)));
    case 'mul': return times(neat(e.a), neat(e.b));
    case 'div': return over(neat(e.a), neat(e.b));
    case 'pow': return raised(neat(e.a), neat(e.b));
    case 'fn': return { ...e, a: neat(e.a) };
    default: return e;
  }
};

export type RuleSlip = 'derivConstant' | 'powerDown' | 'productRule' | 'quotientRule' | 'chainRule' | 'trigSign' | 'expRule';
/** Every rule asks this first; an answer above 0 breaks it in the way students do. */
export type Break = (rule: RuleSlip) => number;

export const derive = (e: Expr, x: string, how: Break = () => 0): Expr => {
  const d = (a: Expr) => derive(a, x, how), still = (a: Expr) => !varsOf(a).has(x);
  /** outer'(u) · u' */
  const chain = (outer: Expr, u: Expr) => (u.t === 'var' ? outer : how('chainRule') ? outer : times(d(u), outer));
  if (still(e)) return how('derivConstant') ? e : num(0);
  switch (e.t) {
    case 'neg': return negate(d(e.a));
    case 'add': return plus(d(e.a), d(e.b));
    case 'sub': return plus(d(e.a), negate(d(e.b)));
    case 'mul': {
      if (still(e.a)) return times(e.a, d(e.b));
      if (still(e.b)) return times(e.b, d(e.a));
      return how('productRule') ? times(d(e.a), d(e.b)) : plus(times(d(e.a), e.b), times(e.a, d(e.b)));
    }
    case 'div': {
      if (still(e.b)) return over(d(e.a), e.b);
      const top = still(e.a) ? num(0) : times(d(e.a), e.b), cross = times(e.a, d(e.b)), low = bin('pow', e.b, num(2));
      switch (how('quotientRule')) {
        case 1: return over(still(e.a) ? num(1) : d(e.a), d(e.b));
        case 2: return over(plus(cross, negate(top)), low);
        case 3: return over(plus(top, negate(cross)), e.b);
        case 4: return over(plus(top, cross), low);
        default: return over(plus(top, negate(cross)), low);
      }
    }
    case 'pow': {
      if (still(e.b)) {
        const n = evalExpr(e.b), less = Number.isFinite(n) ? niceNumber(n - 1) : bin('sub', e.b, num(1));
        const k = how('powerDown');
        return chain(k === 1 ? raised(e.a, less) : times(e.b, raised(e.a, k === 2 ? e.b : k === 3 ? niceNumber(n + 1) : less)), e.a);
      }
      const natural = e.a.t === 'var' && e.a.n === 'e', ln: Expr = natural ? num(1) : { t: 'fn', f: 'ln', a: e.a };
      if (still(e.a)) { const k = natural ? how('expRule') : how('expRule') * 2; return chain(k === 1 || k === 4 ? times(e.b, bin('pow', e.a, bin('sub', e.b, num(1)))) : k === 2 ? e : times(ln, e), e.b); }
      return times(e, plus(times(d(e.b), { t: 'fn', f: 'ln', a: e.a }), over(times(e.b, d(e.a)), e.a)));
    }
    case 'fn': {
      const u = e.a, f = (name: string): Expr => ({ t: 'fn', f: name, a: u });
      const turn = (v: Expr) => (how('trigSign') ? negate(v) : v);
      switch (e.f) {
        case "'": return d(derive(u, x));
        case 'sin': return chain(turn(f('cos')), u);
        case 'cos': return chain(turn(negate(f('sin'))), u);
        case 'tan': return chain(bin('div', num(1), bin('pow', f('cos'), num(2))), u);
        case 'exp': return chain(e, u);
        case 'ln': case 'log': {
          const low = e.f === 'ln' ? u : bin('mul', u, { t: 'fn', f: 'ln', a: num(10) });
          return bin('div', u.t === 'var' || how('chainRule') ? num(1) : d(u), low);
        }
        case 'sqrt': return bin('div', u.t === 'var' || how('chainRule') ? num(1) : d(u), bin('mul', num(2), e));
        default: return times(d(u), bin('div', u, e)); // |u|
      }
    }
    default: return num(1);
  }
};

/** The letter a derivative is taken by: the only one there is, or x among others. */
export const byLetter = (e: Expr): string => { const v = [...varsOf(e)]; return v.length === 1 ? v[0] : 'x'; };
const known = new WeakMap<Expr, Expr>();
/** What (a)' comes to. */
export const derived = (e: Fn): Expr => { let v = known.get(e); if (!v) known.set(e, (v = derive(e.a, byLetter(e.a)))); return v; };
