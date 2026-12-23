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
  ln: (x) => (x <= 0 ? NaN : Math.log(x)), log: (x) => (x <= 0 ? NaN : Math.log10(x)),
};
const CONSTS: Record<string, number> = { pi: Math.PI, e: Math.E };
const SUPER = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const VULGAR: Record<string, string> = { '½': '(1/2)', '⅓': '(1/3)', '⅔': '(2/3)', '¼': '(1/4)', '¾': '(3/4)', '⅕': '(1/5)', '⅛': '(1/8)' };

/** One spelling for the many ways to type the same sign. `decimalComma`: "0,5" is a number (Russian). */
export const tidyMath = (raw: string, decimalComma = false): string => {
  let s = raw.normalize('NFC').replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069$]/g, '')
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
  const tokens = src.match(/\d+(?:\.\d+)?|\.\d+|sqrt|abs|sin|cos|tan|ln|log|pi|[a-zA-Zα-ωΑ-Ω]|[-+*/^()|[\]]|\S/g) ?? [];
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
  const signed = (): Expr => {
    if (peek() === '-') { i++; return { t: 'neg', a: signed() }; }
    if (peek() === '+') { i++; return signed(); }
    return power();
  };
  const power = (): Expr => {
    const a = atom();
    if (peek() !== '^') return a;
    i++;
    return bin('pow', a, signed());
  };
  const atom = (): Expr => {
    const k = tokens[i++];
    if (k === undefined) return fail();
    if (/^[\d.]/.test(k)) return { t: 'num', v: Number(k) };
    if (k === '(' || k === '[') { const outer = bars; bars = 0; const a = sum(); bars = outer; if (tokens[i++] !== (k === '(' ? ')' : ']')) fail(); return a; }
    if (k === '|') { bars++; const a = sum(); if (tokens[i++] !== '|') fail(); bars--; return { t: 'fn', f: 'abs', a }; }
    if (k in FNS) {
      if (peek() === '^') { i++; const p = atom(); return bin('pow', { t: 'fn', f: k, a: power() }, p); }
      return { t: 'fn', f: k, a: power() };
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
    case 'fn': return FNS[e.f](evalExpr(e.a, at));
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
    case 'fn': return e.f === 'sqrt' && tex ? `\\sqrt{${show(e.a, as)}}` : e.f === 'abs' ? `|${show(e.a, as)}|` : e.f === 'sqrt' ? `√(${show(e.a, as)})` : `${tex ? `\\${e.f}` : e.f}${wrap(show(e.a, as))}`;
    default: {
      const l = at(e.a, 2), r = at(e.b, 3, e.b.t === 'div' && !tex);
      const dot = tex ? ' \\cdot ' : ' × ';
      return /^[\d.]/.test(r) || (tex && r.startsWith('\\frac') && /\d$/.test(l)) ? `${l}${dot}${r}` : `${l}${r}`;
    }
  }
};
