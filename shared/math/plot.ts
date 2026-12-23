// Safe function plotting for video scenes and notes: only arithmetic in `x` is
// allowed. A small parser of our own, because a full maths library (mathjs, 580 kB)
// would otherwise ride along in the app's first download just to draw a curve.
// It follows mathjs' rules for precedence; tests/unit/plot.test.ts compares the two.

export interface PlotFn { evaluate: (scope: { x: number }) => number }
type Eval = (x: number) => number;

/** name → [fewest arguments, most arguments, function]. */
const FUNCTIONS: Record<string, [number, number, (...a: number[]) => number]> = {
  sqrt: [1, 1, Math.sqrt], cbrt: [1, 1, Math.cbrt], abs: [1, 1, Math.abs], exp: [1, 1, Math.exp],
  ln: [1, 1, Math.log], log: [1, 2, (v, base) => (base === undefined ? Math.log(v) : Math.log(v) / Math.log(base))],
  log10: [1, 1, Math.log10], log2: [1, 1, Math.log2],
  sin: [1, 1, Math.sin], cos: [1, 1, Math.cos], tan: [1, 1, Math.tan], asin: [1, 1, Math.asin], acos: [1, 1, Math.acos], atan: [1, 1, Math.atan],
  sinh: [1, 1, Math.sinh], cosh: [1, 1, Math.cosh], tanh: [1, 1, Math.tanh],
  floor: [1, 1, Math.floor], ceil: [1, 1, Math.ceil],
  round: [1, 2, (v, digits = 0) => { const k = 10 ** digits; return (Math.sign(v) * Math.round(Math.abs(v) * k)) / k; }],
  pow: [2, 2, (a, b) => a ** b], min: [1, 9, Math.min], max: [1, 9, Math.max],
};
const FN = new Map(Object.entries(FUNCTIONS));
const CONSTANTS = new Map([['pi', Math.PI], ['e', Math.E]]);

const factorial = (n: number) => {
  if (!Number.isInteger(n) || n < 0) return NaN;
  let r = 1;
  for (let i = 2; i <= n && Number.isFinite(r); i++) r *= i;
  return r;
};

type Token = { t: 'num'; v: number } | { t: 'name'; v: string } | { t: 'op'; v: string };

const tokenize = (src: string): Token[] | null => {
  const out: Token[] = [];
  const re = /\s*(?:(\d+(?:\.\d*)?(?:[eE][+-]?\d+)?|\.\d+(?:[eE][+-]?\d+)?)|([A-Za-z][A-Za-z0-9]*)|([-+*/^(),!]))/y;
  while (re.lastIndex < src.length) {
    const m = re.exec(src);
    if (!m) return null;
    if (m[1] !== undefined) out.push({ t: 'num', v: Number(m[1]) });
    else if (m[2] !== undefined) out.push({ t: 'name', v: m[2] });
    else out.push({ t: 'op', v: m[3] });
  }
  return out;
};

class Invalid extends Error {}

/** Recursive descent: sum → product → implicit product → unary → power → postfix → atom. */
const parse = (tokens: Token[]): Eval => {
  let i = 0, depth = 0;
  const op = (...v: string[]) => { const k = tokens[i]; return k?.t === 'op' && v.includes(k.v) ? k.v : null; };
  const take = (v: string) => { if (!op(v)) throw new Invalid(); i++; };
  const startsFactor = () => { const k = tokens[i]; return Boolean(k) && (k.t !== 'op' || k.v === '('); };

  const sum = (): Eval => {
    if (++depth > 60) throw new Invalid();
    let left = product();
    for (let o = op('+', '-'); o; o = op('+', '-')) {
      i++;
      const a = left, b = product();
      left = o === '+' ? (x) => a(x) + b(x) : (x) => a(x) - b(x);
    }
    depth--;
    return left;
  };
  const product = (): Eval => {
    let left = implicit();
    for (let o = op('*', '/'); o; o = op('*', '/')) {
      i++;
      const a = left;
      // "1/2 x" is half of x (a fraction, then times x), while "1/(2x)" and "a/b c" divide by the whole product.
      const fraction = o === '/' && isPlainNumber(i - 2) && tokens[i]?.t === 'num' && tokens[i + 1] && !(tokens[i + 1].t === 'op' && tokens[i + 1].v !== '(');
      if (fraction) {
        const d = (tokens[i++] as { v: number }).v;
        const rest = implicit();
        left = (x) => (a(x) / d) * rest(x);
        continue;
      }
      const b = implicit();
      left = o === '*' ? (x) => a(x) * b(x) : (x) => a(x) / b(x);
    }
    return left;
  };
  /** A number standing on its own before a "/": not the end of a longer product such as "3x 2". */
  const isPlainNumber = (at: number) => tokens[at]?.t === 'num' && (at === 0 || (tokens[at - 1].t === 'op' && tokens[at - 1].v !== ')' && tokens[at - 1].v !== '^' && tokens[at - 1].v !== '!'));
  const implicit = (): Eval => {
    let left = unary();
    while (startsFactor()) {
      // Two bare numbers next to each other ("2 3", "x^2 3") is a typo, not a product.
      if (tokens[i].t === 'num' && tokens[i - 1].t === 'num') throw new Invalid();
      const a = left, b = power();
      left = (x) => a(x) * b(x);
    }
    return left;
  };
  const unary = (): Eval => {
    const o = op('-', '+');
    if (!o) return power();
    if (++depth > 60) throw new Invalid();
    i++;
    const a = unary();
    depth--;
    return o === '-' ? (x) => -a(x) : a;
  };
  const power = (): Eval => {
    const base = postfix();
    if (!op('^')) return base;
    i++;
    const exp = unary(); // right-associative, and "2^-x" works
    return (x) => base(x) ** exp(x);
  };
  const postfix = (): Eval => {
    let a = atom();
    while (op('!')) { i++; const inner = a; a = (x) => factorial(inner(x)); }
    return a;
  };
  const atom = (): Eval => {
    const k = tokens[i++];
    if (!k) throw new Invalid();
    if (k.t === 'num') { const v = k.v; return () => v; }
    if (k.t === 'op') {
      if (k.v !== '(') throw new Invalid();
      const inner = sum();
      take(')');
      return inner;
    }
    const fn = FN.get(k.v);
    if (fn) {
      take('(');
      const args = [sum()];
      while (op(',')) { i++; args.push(sum()); }
      take(')');
      if (args.length < fn[0] || args.length > fn[1]) throw new Invalid();
      return (x) => fn[2](...args.map((a) => a(x)));
    }
    if (k.v === 'x') return (x) => x;
    const c = CONSTANTS.get(k.v);
    if (c === undefined) throw new Invalid();
    return () => c;
  };

  const whole = sum();
  if (i !== tokens.length) throw new Invalid();
  return whole;
};

/** Compile `y = f(x)` if it is plain math in x; otherwise null. */
export const compilePlot = (expr: string): PlotFn | null => {
  const src = expr.replace(/^\s*(y|f\(x\))\s*=\s*/i, '').replace(/\*\*/g, '^').replace(/[·×⋅]/g, '*').replace(/÷/g, '/').replace(/[−–]/g, '-').replace(/π/g, ' pi ').trim();
  if (!src || src.length > 200) return null;
  const tokens = tokenize(src);
  if (!tokens?.length) return null;
  try {
    const fn = parse(tokens);
    return { evaluate: ({ x }) => fn(x) };
  } catch (err) {
    if (err instanceof Invalid) return null;
    throw err;
  }
};

/** Sample a function for drawing. The line breaks where there is no value (NaN, infinities) and at asymptotes. */
export const samplePlot = (expr: string, xMin: number, xMax: number, steps = 200): { x: number; y: number }[][] => {
  const fn = compilePlot(expr);
  if (!fn || !(xMax > xMin)) return [];
  const at = (x: number) => { const y = fn.evaluate({ x }); return Number.isFinite(y) && Math.abs(y) < 1e6 ? y : NaN; };
  const lines: { x: number; y: number }[][] = [];
  let current: { x: number; y: number }[] = [];
  const cut = () => { if (current.length) lines.push(current); current = []; };
  for (let i = 0; i <= steps; i++) {
    const x = xMin + ((xMax - xMin) * i) / steps;
    const y = at(x);
    if (Number.isNaN(y)) { cut(); continue; }
    const prev = current[current.length - 1];
    if (prev && Math.sign(prev.y) !== Math.sign(y) && jumps(at, prev, { x, y })) cut();
    current.push({ x, y });
  }
  cut();
  return lines;
};

/** Does the function blow up between two samples of opposite sign? Close in on the sign change: a real crossing gets small, an asymptote grows. */
const jumps = (at: (x: number) => number, a: { x: number; y: number }, b: { x: number; y: number }) => {
  const size = Math.abs(a.y) + Math.abs(b.y);
  let lo = a.x, hi = b.x, yLo = a.y;
  let gap = size;
  for (let k = 0; k < 20; k++) {
    const mid = (lo + hi) / 2, y = at(mid);
    if (Number.isNaN(y)) return true;
    if (Math.sign(y) === Math.sign(yLo)) { lo = mid; yLo = y; } else { hi = mid; }
    gap = Math.abs(at(hi) - at(lo));
  }
  return !(gap <= size);
};
