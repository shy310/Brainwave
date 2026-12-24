/**
 * Runs small Python programs and remembers what every variable holds after
 * every line, so a lesson can show it. The numbers on screen are computed here
 * and never come from the AI, which often gets loops wrong.
 *
 * It knows the part of Python that lessons use. Everything else is refused with
 * a reason (Refused), never guessed. tests/unit/python.test.ts compares it with
 * what the real Python said.
 */
export type Value = null | boolean | bigint | number | string | List | Tuple | Dict | Range | Iter | Func | Type | Module;
interface List { t: 'list'; v: Value[] }
interface Tuple { t: 'tuple'; v: Value[] }
interface Dict { t: 'dict'; m: Map<string, [Value, Value]> }
interface Range { t: 'range'; a: bigint; b: bigint; s: bigint }
/** What zip(), enumerate() and .items() give: fine to loop over, not to keep. */
interface Iter { t: 'iter'; v: Value[] }
interface Func { t: 'func'; name: string; params: string[]; defaults: Value[]; body: Stmt[]; line: number; locals: Set<string>; globals: Set<string>; env: Env }
interface Type { t: 'type'; name: string }
interface Module { t: 'module'; name: string }

/** Why a program can't be run here: a line that can't be read (with a guess at what's missing), something this reader doesn't know, or too much of something. */
export type Reason = 'unreadable' | 'unknown' | 'long';
export type Missing = 'colon' | 'indent' | 'bracket' | 'quote' | 'equals';
/** Something this reader doesn't know. The program may be fine. */
export class Refused extends Error { line = 0; constructor(message: string, public reason: Reason = 'unknown', public missing?: Missing) { super(message); } }
/** input() was called and nothing has been typed for it yet. */
class Asks extends Error {}
/** An error that Python itself would show. */
class PyError extends Error { constructor(public type: string, message: string) { super(message); } }
const refuse = (what: string): never => { throw new Refused(what); };
const unreadable = (line: number, what: string, missing?: Missing): never => { const e = new Refused(what, 'unreadable', missing); e.line = line; throw e; };
/** Refuses something in a line that is known already while reading. */
const at = (line: number, what: string): never => { const e = new Refused(what); e.line = line; throw e; };
const tooLong = (what: string): never => { throw new Refused(what, 'long'); };
const fail = (type: string, message: string): never => { throw new PyError(type, message); };

const MAX_STEPS = 400, MAX_WORK = 60_000, MAX_SIZE = 2_000, MAX_DEPTH = 40, MAX_DIGITS = 200;

// ── Reading ────────────────────────────────────────────────────────────────
interface Token { t: 'name' | 'num' | 'str' | 'fstr' | 'op' | 'nl' | 'in' | 'out' | 'end'; v: string; line: number }
const KEYWORDS = new Set(['and', 'or', 'not', 'in', 'is', 'if', 'elif', 'else', 'while', 'for', 'def', 'return', 'break', 'continue', 'pass', 'global', 'True', 'False', 'None',
  'class', 'import', 'from', 'try', 'except', 'finally', 'raise', 'with', 'as', 'lambda', 'yield', 'del', 'assert', 'nonlocal', 'async', 'await']);
const OPS = ['**=', '//=', '**', '//', '==', '!=', '<=', '>=', '+=', '-=', '*=', '/=', '%=', '->', '+', '-', '*', '/', '%', '<', '>', '=', '(', ')', '[', ']', '{', '}', ',', ':', '.'];

const tokenize = (code: string): Token[] => {
  const out: Token[] = [], indents = [0];
  let depth = 0, opened = 0;
  code.replace(/\r/g, '').split('\n').forEach((raw, i) => {
    const line = i + 1;
    let s = raw;
    if (!depth) {
      const body = raw.trimStart();
      if (!body || body.startsWith('#')) return;
      const lead = raw.slice(0, raw.length - body.length);
      if (lead.includes('\t')) at(line, 'tabs for indentation');
      if (lead.length > indents.at(-1)!) { indents.push(lead.length); out.push({ t: 'in', v: '', line }); }
      while (lead.length < indents.at(-1)!) { indents.pop(); out.push({ t: 'out', v: '', line }); }
      if (lead.length !== indents.at(-1)) unreadable(line, `the indentation of line ${line}`, 'indent');
      s = body;
    }
    while ((s = s.trimStart()) && !s.startsWith('#')) {
      let m: RegExpExecArray | null;
      if (/^[a-zA-Z]{0,2}("""|''')/.test(s)) at(line, 'text in triple quotes');
      if ((m = /^([a-zA-Z]{0,2})("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/.exec(s))) {
        const kind = m[1].toLowerCase();
        if (kind !== '' && kind !== 'f') at(line, `${m[1]}"…" text`);
        out.push({ t: kind ? 'fstr' : 'str', v: m[2].slice(1, -1), line });
      } else if ((m = /^(?:\d[\d_]*\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/.exec(s))) {
        if (/^[\p{L}_]/u.test(s.slice(m[0].length)) || /^0\d/.test(m[0]) ) unreadable(line, `the number in line ${line}`);
        out.push({ t: 'num', v: m[0].replace(/_/g, ''), line });
      } else if ((m = /^[\p{L}_][\p{L}\p{N}_]*/u.exec(s))) out.push({ t: 'name', v: m[0], line });
      else {
        const op = OPS.find((x) => s.startsWith(x)) ?? unreadable(line, `"${s[0]}" in line ${line}`, /["']/.test(s[0]) ? 'quote' : undefined);
        if ('([{'.includes(op) && !depth++) opened = line;
        if (')]}'.includes(op) && --depth < 0) unreadable(line, `line ${line}, where a bracket closes that was never opened`, 'bracket');
        out.push({ t: 'op', v: op, line });
        m = [op] as unknown as RegExpExecArray;
      }
      s = s.slice(m[0].length);
    }
    if (depth <= 0) out.push({ t: 'nl', v: '', line });
  });
  if (depth > 0) unreadable(opened, `line ${opened}, where a bracket never closes`, 'bracket');
  const line = out.at(-1)?.line ?? 1;
  while (indents.length > 1) { indents.pop(); out.push({ t: 'out', v: '', line }); }
  out.push({ t: 'end', v: '', line });
  return out;
};

type Expr =
  | { k: 'val'; v: Value } | { k: 'name'; id: string } | { k: 'fstr'; parts: (string | { e: Expr; spec: string; repr: boolean })[] }
  | { k: 'list' | 'tuple'; v: Expr[] } | { k: 'dict'; v: [Expr, Expr][] } | { k: 'comp'; e: Expr; to: Target; of: Expr; if?: Expr }
  | { k: 'bin'; op: string; a: Expr; b: Expr } | { k: 'neg' | 'not'; e: Expr } | { k: 'and' | 'or'; a: Expr; b: Expr }
  | { k: 'cmp'; first: Expr; rest: { op: string; e: Expr }[] } | { k: 'cond'; test: Expr; yes: Expr; no: Expr }
  | { k: 'call'; f: Expr; args: Expr[]; named: [string, Expr][] } | { k: 'attr'; e: Expr; name: string } | { k: 'at'; e: Expr; i: Expr } | { k: 'cut'; e: Expr; a?: Expr; b?: Expr; s?: Expr };
type Target = Extract<Expr, { k: 'name' | 'at' }> | { k: 'many'; v: Target[] };
type Stmt = { line: number } & (
  | { k: 'expr'; e: Expr } | { k: 'set'; to: Target[]; e: Expr } | { k: 'aug'; to: Target; op: string; e: Expr }
  | { k: 'if'; tests: { line: number; test: Expr; body: Stmt[] }[]; other: Stmt[] } | { k: 'while'; test: Expr; body: Stmt[] } | { k: 'for'; to: Target; of: Expr; body: Stmt[] }
  | { k: 'def'; name: string; params: string[]; defaults: Expr[]; body: Stmt[] } | { k: 'return'; e?: Expr } | { k: 'break' | 'continue' | 'pass' } | { k: 'global'; names: string[] });

const unescape = (s: string) => s.replace(/\\(.)/g, (_m, c: string) => ({ n: '\n', t: '\t', '\\': '\\', "'": "'", '"': '"' } as Record<string, string>)[c] ?? refuse(`"\\${c}" in a text`));

class Parser {
  private i = 0;
  constructor(private ts: Token[]) {}
  private get now(): Token { return this.ts[this.i]; }
  private kind() { return this.now.t; }
  private is(v: string) { const x = this.now; return (x.t === 'op' || x.t === 'name') && x.v === v; }
  private eat(v: string) { if (!this.is(v)) return false; this.i++; return true; }
  private need(v: string) {
    if (this.eat(v)) return;
    // The end of a line belongs to that line, also when the next one is already read.
    const line = this.kind() === 'nl' || this.kind() === 'end' ? this.ts[Math.max(0, this.i - 1)].line : this.now.line;
    unreadable(line, `line ${line}, where "${v}" was expected`, v === ':' ? (this.is('=') ? 'equals' : 'colon') : ')]}'.includes(v) ? 'bracket' : undefined);
  }
  private name(): string { const x = this.now; if (x.t !== 'name' || KEYWORDS.has(x.v)) unreadable(x.line, `line ${x.line}, where a name was expected`); this.i++; return x.v; }
  private endLine() { if (this.now.t !== 'nl') unreadable(this.now.line, `"${this.now.v}" in line ${this.now.line}`); this.i++; }

  program(): Stmt[] {
    const out: Stmt[] = [];
    try { while (this.now.t !== 'end') out.push(this.statement()); } catch (err) { if (err instanceof Refused) err.line ||= this.now.line; throw err; }
    return out;
  }
  private block(): Stmt[] {
    this.need(':');
    if (this.kind() !== 'nl') return [this.simple()];
    this.i++;
    if (this.kind() !== 'in') unreadable(this.now.line, `line ${this.now.line}, which should be indented`, 'indent');
    this.i++;
    const out: Stmt[] = [];
    while (this.kind() !== 'out' && this.kind() !== 'end') out.push(this.statement());
    this.i++;
    return out;
  }
  /** Inside a function, inside a loop: where `return` and `break` belong. */
  private inside = { fn: false, loop: false };
  private within(where: Partial<Parser['inside']>): Stmt[] { const old = this.inside; this.inside = { ...old, ...where }; const body = this.block(); this.inside = old; return body; }
  private statement(): Stmt {
    const { line, t, v } = this.now;
    if (t === 'name' && (v === 'else' || v === 'elif')) unreadable(line, `"${v}" without its "if" in line ${line}`, 'indent');
    if (t === 'in') unreadable(line, `the indentation of line ${line}`, 'indent');
    if (this.eat('if')) {
      const tests = [{ line, test: this.expr(), body: this.block() }];
      let other: Stmt[] = [];
      for (;;) {
        const at = this.now.line;
        if (this.eat('elif')) { tests.push({ line: at, test: this.expr(), body: this.block() }); continue; }
        if (this.eat('else')) other = this.block();
        return { k: 'if', line, tests, other };
      }
    }
    if (this.eat('while')) { const s: Stmt = { k: 'while', line, test: this.expr(), body: this.within({ loop: true }) }; if (this.is('else')) refuse('"else" after a loop'); return s; }
    if (this.eat('for')) {
      const to = this.targets(); this.need('in');
      const s: Stmt = { k: 'for', line, to, of: this.tuple(), body: this.within({ loop: true }) };
      if (this.is('else')) refuse('"else" after a loop');
      return s;
    }
    if (this.eat('def')) {
      const name = this.name(), params: string[] = [], defaults: Expr[] = [];
      this.need('(');
      while (!this.is(')')) {
        params.push(this.name());
        if (this.eat(':')) this.expr();
        if (this.eat('=')) defaults.push(this.expr()); else if (defaults.length) unreadable(line, `the parameters in line ${line}`);
        if (!this.eat(',')) break;
      }
      this.need(')');
      if (this.eat('->')) this.expr();
      return { k: 'def', line, name, params, defaults, body: this.within({ fn: true, loop: false }) };
    }
    return this.simple();
  }
  private simple(): Stmt {
    const { line, v, t } = this.now;
    if (t === 'name' && KEYWORDS.has(v)) {
      if (this.eat('import')) {
        const name = this.name();
        if (name !== 'math' || this.kind() !== 'nl') at(line, `"import ${name}"`);
        this.endLine();
        return { k: 'set', line, to: [{ k: 'name', id: name }], e: { k: 'val', v: { t: 'module', name } } };
      }
      if (v === 'return' && !this.inside.fn || (v === 'break' || v === 'continue') && !this.inside.loop) unreadable(line, `"${v}" where it doesn’t belong, in line ${line}`, 'indent');
      if (this.eat('return')) { const e = this.now.t === 'nl' ? undefined : this.tuple(); this.endLine(); return { k: 'return', line, e }; }
      if (v === 'break' || v === 'continue' || v === 'pass') { this.i++; this.endLine(); return { k: v, line }; }
      if (this.eat('global')) { const names = [this.name()]; while (this.eat(',')) names.push(this.name()); this.endLine(); return { k: 'global', line, names }; }
      if (!['not', 'True', 'False', 'None'].includes(v)) refuse(`"${v}"`);
    }
    const first = this.tuple();
    if (this.eat(':')) { this.expr(); if (!this.is('=')) unreadable(line, `line ${line}`); }
    const op = this.now;
    if (op.t === 'op' && /^(\*\*|\/\/|[-+*/%])=$/.test(op.v)) { this.i++; const e = this.tuple(); this.endLine(); const to = this.target(first); if (to.k === 'many') unreadable(line, `line ${line}`); return { k: 'aug', line, to, op: op.v.slice(0, -1), e }; }
    if (!this.is('=')) { this.endLine(); return { k: 'expr', line, e: first }; }
    const all = [first];
    while (this.eat('=')) all.push(this.tuple());
    this.endLine();
    return { k: 'set', line, to: all.slice(0, -1).map((x) => this.target(x)), e: all.at(-1)! };
  }
  private target(e: Expr): Target {
    if (e.k === 'name' || e.k === 'at') return e;
    if (e.k === 'tuple' || e.k === 'list') return { k: 'many', v: e.v.map((x) => this.target(x)) };
    return unreadable(this.ts[Math.max(0, this.i - 1)].line, 'what stands left of "="');
  }
  private targets(): Target {
    const paren = this.eat('('), v: Target[] = [{ k: 'name', id: this.name() }];
    let many = false;
    while (this.eat(',')) { many = true; v.push({ k: 'name', id: this.name() }); }
    if (paren) this.need(')');
    if (this.is(',') || this.is('(')) refuse('a loop with nested names');
    return many ? { k: 'many', v } : v[0];
  }
  private tuple(): Expr {
    const first = this.expr();
    if (!this.is(',')) return first;
    const v = [first];
    while (this.eat(',')) { if (this.now.t === 'nl' || this.is('=') || this.is(')')) break; v.push(this.expr()); }
    return { k: 'tuple', v };
  }
  expr(): Expr {
    const yes = this.or();
    if (!this.eat('if')) return yes;
    const test = this.or(); this.need('else');
    return { k: 'cond', test, yes, no: this.expr() };
  }
  private or(): Expr { let a = this.and(); while (this.eat('or')) a = { k: 'or', a, b: this.and() }; return a; }
  private and(): Expr { let a = this.not(); while (this.eat('and')) a = { k: 'and', a, b: this.not() }; return a; }
  private not(): Expr { return this.eat('not') ? { k: 'not', e: this.not() } : this.compare(); }
  private compare(): Expr {
    const first = this.sum(), rest: { op: string; e: Expr }[] = [];
    for (;;) {
      let op = ['==', '!=', '<=', '>=', '<', '>', 'in', 'is'].find((x) => this.is(x));
      if (op) this.i++; else if (this.is('not') && this.ts[this.i + 1].v === 'in') { this.i += 2; op = 'not in'; } else break;
      if (op === 'is' && this.eat('not')) op = 'is not';
      rest.push({ op, e: this.sum() });
    }
    return rest.length ? { k: 'cmp', first, rest } : first;
  }
  private sum(): Expr { let a = this.product(); while (this.is('+') || this.is('-')) { const op = this.ts[this.i++].v; a = { k: 'bin', op, a, b: this.product() }; } return a; }
  private product(): Expr { let a = this.unary(); while (['*', '/', '//', '%'].some((x) => this.is(x))) { const op = this.ts[this.i++].v; a = { k: 'bin', op, a, b: this.unary() }; } return a; }
  private unary(): Expr { if (this.eat('-')) return { k: 'neg', e: this.unary() }; if (this.eat('+')) refuse('a "+" in front of a number'); const a = this.postfix(); return this.eat('**') ? { k: 'bin', op: '**', a, b: this.unary() } : a; }
  private postfix(): Expr {
    let e = this.atom();
    for (;;) {
      if (this.eat('.')) e = { k: 'attr', e, name: this.name() };
      else if (this.eat('(')) {
        const args: Expr[] = [], named: [string, Expr][] = [];
        while (!this.is(')')) {
          if (this.now.t === 'name' && this.ts[this.i + 1].v === '=' && this.ts[this.i + 1].t === 'op') { const n = this.name(); this.i++; named.push([n, this.expr()]); }
          else { if (named.length) refuse('the order of the arguments'); const x = this.expr(); args.push(this.is('for') ? refuse('a loop inside a call') : x); }
          if (!this.eat(',')) break;
        }
        this.need(')');
        e = { k: 'call', f: e, args, named };
      } else if (this.eat('[')) {
        const a = this.is(':') ? undefined : this.tuple();
        if (this.eat(']')) { e = { k: 'at', e, i: a! }; continue; }
        this.need(':');
        const b = this.is(':') || this.is(']') ? undefined : this.expr();
        const s = this.eat(':') && !this.is(']') ? this.expr() : undefined;
        this.need(']');
        e = { k: 'cut', e, a, b, s };
      } else return e;
    }
  }
  private atom(): Expr {
    const x = this.now;
    this.i++;
    if (x.t === 'num') return { k: 'val', v: /^\d+$/.test(x.v) ? BigInt(x.v) : Number(x.v) };
    if (x.t === 'str' || x.t === 'fstr') {
      if (this.now.t === 'str' || this.now.t === 'fstr') refuse('two texts next to each other');
      return x.t === 'str' ? { k: 'val', v: unescape(x.v) } : { k: 'fstr', parts: this.format(x.v) };
    }
    if (x.t === 'name') {
      if (x.v === 'True' || x.v === 'False') return { k: 'val', v: x.v === 'True' };
      if (x.v === 'None') return { k: 'val', v: null };
      if (KEYWORDS.has(x.v)) refuse(`"${x.v}" in line ${x.line}`);
      return { k: 'name', id: x.v };
    }
    if (x.t === 'op' && x.v === '(') {
      if (this.eat(')')) return { k: 'tuple', v: [] };
      const e = this.tuple();
      if (this.is('for')) refuse('a loop in round brackets');
      this.need(')');
      return e;
    }
    if (x.t === 'op' && x.v === '[') {
      const v: Expr[] = [];
      while (!this.is(']')) {
        v.push(this.expr());
        if (v.length === 1 && this.eat('for')) {
          const to = this.targets(); this.need('in');
          const of = this.or(), test = this.eat('if') ? this.or() : undefined;
          this.need(']');
          return { k: 'comp', e: v[0], to, of, if: test };
        }
        if (!this.eat(',')) break;
      }
      this.need(']');
      return { k: 'list', v };
    }
    if (x.t === 'op' && x.v === '{') {
      const v: [Expr, Expr][] = [];
      while (!this.is('}')) { const k = this.expr(); if (!this.is(':')) refuse('a set'); this.i++; v.push([k, this.expr()]); if (this.is('for')) refuse('a loop in curly brackets'); if (!this.eat(',')) break; }
      this.need('}');
      return { k: 'dict', v };
    }
    return unreadable(x.line, `line ${x.line}`);
  }
  private format(raw: string) {
    const parts: (string | { e: Expr; spec: string; repr: boolean })[] = [];
    let text = '';
    for (let i = 0; i < raw.length; i++) {
      const c = raw[i];
      if ((c === '{' || c === '}') && raw[i + 1] === c) { text += c; i++; continue; }
      if (c === '}') refuse('a "}" in a text');
      if (c !== '{') { text += c === '\\' ? c + raw[++i] : c; continue; }
      let depth = 0, end = i + 1, colon = -1;
      for (; end < raw.length && !(raw[end] === '}' && !depth); end++) {
        if ('([{'.includes(raw[end])) depth++;
        else if (')]}'.includes(raw[end])) depth--;
        else if (raw[end] === ':' && !depth && colon < 0) colon = end;
      }
      if (end >= raw.length) refuse('a "{" in a text');
      let inner = raw.slice(i + 1, colon < 0 ? end : colon);
      const repr = inner.endsWith('!r');
      if (repr) inner = inner.slice(0, -2);
      if (/=\s*$/.test(inner)) refuse('"=}" in a text');
      const p = new Parser(tokenize(inner.trim())), e = p.tuple();
      if (p.now.t !== 'nl') refuse(`"{${inner}}" in a text`);
      if (text) parts.push(unescape(text));
      text = '';
      parts.push({ e, spec: colon < 0 ? '' : raw.slice(colon + 1, end), repr });
      i = end;
    }
    if (text) parts.push(unescape(text));
    return parts;
  }
}

// ── Values ─────────────────────────────────────────────────────────────────
type Num = bigint | number;
const isNum = (v: Value): v is Num | boolean => typeof v === 'bigint' || typeof v === 'number' || typeof v === 'boolean';
const num = (v: Num | boolean): Num => (typeof v === 'boolean' ? (v ? 1n : 0n) : v);
const obj = (v: Value): Exclude<Value, null | boolean | bigint | number | string> | null => (typeof v === 'object' ? v : null);
const typeName = (v: Value): string => {
  if (v === null) return 'NoneType';
  switch (typeof v) { case 'boolean': return 'bool'; case 'bigint': return 'int'; case 'number': return 'float'; case 'string': return 'str'; default: }
  const t = obj(v)!.t;
  return t === 'func' ? 'function' : t === 'iter' ? refuse('what this loop helper gives back') : t;
};
/** Rounds like Python: exact halves go to the even neighbour. */
const fixed = (x: number, n: number): string => {
  if (!Number.isFinite(x) || Math.abs(x) >= 1e15 || n > 20) return refuse('such a big number with decimals');
  const s = (Object.is(x, -0) ? '-' : '') + x.toFixed(n), exact = Math.abs(x).toFixed(100), dot = exact.indexOf('.');
  if (!/^50*$/.test(exact.slice(dot + 1 + n))) return s;
  const down = exact.slice(0, n ? dot + 1 + n : dot);
  return Number(down.at(-1)) % 2 === 0 ? (x < 0 ? '-' : '') + down : s;
};
const floatText = (x: number): string => {
  if (Number.isNaN(x)) return 'nan';
  if (!Number.isFinite(x)) return x > 0 ? 'inf' : '-inf';
  if (x === 0) return Object.is(x, -0) ? '-0.0' : '0.0';
  const [m, e] = x.toExponential().split('e'), exp = Number(e);
  if (exp < -4 || exp >= 16) return `${m}e${exp < 0 ? '-' : '+'}${String(Math.abs(exp)).padStart(2, '0')}`;
  const s = exp < 0 ? `${x < 0 ? '-' : ''}0.${'0'.repeat(-exp - 1)}${m.replace(/[-.]/g, '')}` : String(x);
  return s.includes('.') ? s : `${s}.0`;
};
/** How Python writes a value: 'text' in quotes, 2.0 with its dot. */
export const repr = (v: Value, depth = 0): string => { const s = write(v, depth); return s.length > MAX_SIZE ? tooLong('such a long value') : s; };
const write = (v: Value, depth: number): string => {
  if (v === null) return 'None';
  if (typeof v === 'boolean') return v ? 'True' : 'False';
  if (typeof v === 'bigint') return String(v);
  if (typeof v === 'number') return floatText(v);
  if (typeof v === 'string') { const q = v.includes("'") && !v.includes('"') ? '"' : "'"; return q + v.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/\t/g, '\\t').replaceAll(q, `\\${q}`) + q; }
  if (depth > 6) return refuse('a list inside itself');
  switch (v.t) {
    case 'list': return `[${v.v.map((x) => repr(x, depth + 1)).join(', ')}]`;
    case 'tuple': return `(${v.v.map((x) => repr(x, depth + 1)).join(', ')}${v.v.length === 1 ? ',' : ''})`;
    case 'dict': return `{${[...v.m.values()].map(([k, x]) => `${repr(k, depth + 1)}: ${repr(x, depth + 1)}`).join(', ')}}`;
    case 'range': return `range(${v.a}, ${v.b}${v.s === 1n ? '' : `, ${v.s}`})`;
    case 'type': return `<class '${v.name}'>`;
    default: return refuse(v.t === 'func' ? `showing the function ${v.name}` : 'keeping what this loop helper gives back');
  }
};
const text = (v: Value): string => (typeof v === 'string' ? v : repr(v));
const truth = (v: Value): boolean => {
  const o = obj(v);
  if (!o) return Boolean(v);
  return o.t === 'dict' ? o.m.size > 0 : o.t === 'range' ? rangeSize(o) > 0 : o.t === 'func' || o.t === 'type' || o.t === 'module' ? true : o.v.length > 0;
};
const rangeSize = (r: Range): number => { const n = r.s > 0n ? (r.b - r.a + r.s - 1n) / r.s : (r.a - r.b - r.s - 1n) / -r.s; return n > 0n ? Number(n) : 0; };
const chars = (s: string) => Array.from(s);
const keyOf = (v: Value): string => {
  if (isNum(v)) { const n = num(v); return `n${typeof n === 'number' && Number.isInteger(n) ? BigInt(n) : n}`; }
  if (v === null) return 'None';
  if (typeof v === 'string') return `s${v}`;
  if (v.t === 'tuple') return `(${v.v.map((x) => { const k = keyOf(x); return `${k.length}:${k}`; }).join(',')})`;
  return fail('TypeError', `unhashable type: '${typeName(v)}'`);
};
const equal = (a: Value, b: Value): boolean => {
  if (isNum(a) && isNum(b)) return num(a) == num(b); // eslint-disable-line eqeqeq
  const x = obj(a), y = obj(b);
  if (!x || !y) return a === b;
  if (x === y) return true;
  if (x.t === 'iter' || y.t === 'iter' || x.t === 'range' || y.t === 'range') return refuse('comparing these');
  if ((x.t === 'list' && y.t === 'list') || (x.t === 'tuple' && y.t === 'tuple')) return x.v.length === y.v.length && x.v.every((p, i) => equal(p, y.v[i]));
  if (x.t === 'dict' && y.t === 'dict') return x.m.size === y.m.size && [...x.m].every(([k, [, p]]) => y.m.has(k) && equal(p, y.m.get(k)![1]));
  if (x.t === 'module' || y.t === 'module') return false;
  return x.t === 'type' && y.t === 'type' && x.name === y.name;
};
const less = (a: Value, b: Value, op: string): number => {
  if (isNum(a) && isNum(b)) { const x = num(a), y = num(b); return x < y ? -1 : x > y ? 1 : x == y ? 0 : NaN; } // eslint-disable-line eqeqeq
  if (typeof a === 'string' && typeof b === 'string') { const x = chars(a), y = chars(b); for (let i = 0; i < Math.min(x.length, y.length); i++) if (x[i] !== y[i]) return x[i].codePointAt(0)! < y[i].codePointAt(0)! ? -1 : 1; return Math.sign(x.length - y.length); }
  const x = obj(a), y = obj(b);
  if ((x?.t === 'list' && y?.t === 'list') || (x?.t === 'tuple' && y?.t === 'tuple')) {
    for (let i = 0; i < Math.min(x.v.length, y.v.length); i++) if (!equal(x.v[i], y.v[i])) return less(x.v[i], y.v[i], op);
    return Math.sign(x.v.length - y.v.length);
  }
  return fail('TypeError', `'${op}' not supported between instances of '${typeName(a)}' and '${typeName(b)}'`);
};
const small = (n: bigint): bigint => (n > 10n ** BigInt(MAX_DIGITS) || n < -(10n ** BigInt(MAX_DIGITS)) ? tooLong('such a big number') : n);
const sized = <T,>(v: T[]): T[] => (v.length > MAX_SIZE ? tooLong('such a long list') : v);
const bad = (op: string, a: Value, b: Value): never => fail('TypeError', `unsupported operand type(s) for ${op}: '${typeName(a)}' and '${typeName(b)}'`);

/** x ** n, rounded once from the exact result: Math.pow is sometimes one off in the last digit. */
const power = (x: number, n: number): number => {
  if (n === 0.5 && x >= 0) return Math.sqrt(x);
  if (!Number.isInteger(n) || Math.abs(n) > 200 || !Number.isFinite(x) || (x === 0 && n < 0)) return refuse('this power');
  if (x === 0 || n === 0) return x === 0 && n % 2 === 0 ? (n === 0 ? 1 : 0) : n === 0 ? 1 : x;
  let m = Math.abs(x), e = 0;
  while (!Number.isInteger(m)) { m *= 2; e--; }
  const big = BigInt(m) ** BigInt(Math.abs(n)), sign = x < 0 && n % 2 !== 0 ? -1 : 1;
  // One more than the digits a number can keep, and a last bit that says "a little more than this".
  const up = BigInt(big.toString(2).length + 70), inverse = (1n << up) / big;
  const r = n > 0 ? Number(big) * 2 ** (e * n) : Number(inverse | 1n) * 2 ** (e * n - Number(up));
  return Number.isFinite(r) && r > 1e-300 ? sign * r : refuse('this power');
};

const binary = (op: string, a: Value, b: Value, sign = op): Value => {
  if (isNum(a) && isNum(b)) {
    const x = num(a), y = num(b);
    if (typeof x === 'bigint' && typeof y === 'bigint') {
      switch (op) {
        case '+': return small(x + y);
        case '-': return small(x - y);
        case '*': return small(x * y);
        case '/': return y === 0n ? fail('ZeroDivisionError', 'division by zero') : Number(x) / Number(y);
        case '//': case '%': {
          if (y === 0n) return fail('ZeroDivisionError', op === '%' ? 'integer modulo by zero' : 'integer division or modulo by zero');
          const r = x % y, m = r !== 0n && r < 0n !== y < 0n ? r + y : r;
          return op === '%' ? m : (x - m) / y;
        }
        default:
          if (y < 0n) return x === 0n ? refuse('zero to a negative power') : power(Number(x), Number(y));
          if (y > 600n) tooLong('such a big number');
          return small(x ** y);
      }
    }
    const p = Number(x), q = Number(y);
    switch (op) {
      case '+': return p + q;
      case '-': return p - q;
      case '*': return p * q;
      case '/': return q === 0 ? fail('ZeroDivisionError', 'float division by zero') : p / q;
      case '//': case '%': {
        if (q === 0) return fail('ZeroDivisionError', op === '%' ? 'float modulo by zero' : 'float floor division by zero');
        // The same steps as Python itself, down to the sign of a zero.
        let m = p % q, d = (p - m) / q;
        if (m === 0) m = q < 0 ? -0 : 0; else if (m < 0 !== q < 0) { m += q; d -= 1; }
        if (op === '%') return m;
        if (d === 0) return p / q < 0 || Object.is(p / q, -0) ? -0 : 0;
        return d - Math.floor(d) > 0.5 ? Math.floor(d) + 1 : Math.floor(d);
      }
      default: return power(p, q);
    }
  }
  const x = obj(a), y = obj(b);
  if (op === '+') {
    if (typeof a === 'string' && typeof b === 'string') return a.length + b.length > MAX_SIZE ? tooLong('such a long text') : a + b;
    if (typeof a === 'string') return fail('TypeError', `can only concatenate str (not "${typeName(b)}") to str`);
    if (x?.t === 'list' && y?.t === 'list') return { t: 'list', v: sized([...x.v, ...y.v]) };
    if (x?.t === 'tuple' && y?.t === 'tuple') return { t: 'tuple', v: sized([...x.v, ...y.v]) };
    if (x?.t === 'list' || x?.t === 'tuple') return fail('TypeError', `can only concatenate ${x.t} (not "${typeName(b)}") to ${x.t}`);
  }
  if (op === '*') {
    const [seq, by] = isNum(a) ? [b, a] : [a, b], n = typeof by === 'boolean' ? num(by) : by;
    if (typeof n === 'bigint') {
      const many = Number(n > 0n ? n : 0n), o = obj(seq);
      if (typeof seq === 'string') return seq.length * many > MAX_SIZE ? tooLong('such a long text') : seq.repeat(many);
      if (o?.t === 'list' || o?.t === 'tuple') { if (o.v.length * many > MAX_SIZE) tooLong('such a long list'); return { t: o.t, v: Array.from({ length: many }, () => o.v).flat() }; }
    }
    const isSeq = (v: Value) => typeof v === 'string' || obj(v)?.t === 'list' || obj(v)?.t === 'tuple';
    if (isSeq(a) || isSeq(b)) return fail('TypeError', `can't multiply sequence by non-int of type '${typeName(isSeq(a) ? b : a)}'`);
  }
  if (op === '%' && typeof a === 'string') return refuse('"%" with a text');
  return bad(sign === '**' ? '** or pow()' : sign, a, b);
};

// ── Running ────────────────────────────────────────────────────────────────
interface Env { vars: Map<string, Value>; up: Env | null; fn: Func | null; label: string }
/** One variable as it stands. */
export interface Shown { name: string; text: string; /** A list, tuple or dict, cell by cell. */ cells?: string[]; brackets?: string; /** It is the very same list as this other name. */ same?: string }
/** What a program looks like right after one of its lines. */
export interface Step {
  line: number;
  /** The program itself first, then every function that is running. */
  frames: { name: string; vars: Shown[] }[];
  /** Everything printed so far, and what this line added. */
  out: string; printed: string;
  /** What a condition or a loop decided. */
  test?: boolean;
  /** What a function gives back. */
  ret?: string;
  /** This line starts a function. */
  call?: boolean;
  error?: { type: string; message: string };
}
export interface Run { steps: Step[] }

const BUILTINS = new Set(['abs', 'all', 'any', 'ascii', 'bin', 'breakpoint', 'bytearray', 'bytes', 'callable', 'chr', 'classmethod', 'compile', 'complex', 'delattr', 'dir', 'divmod', 'eval', 'exec', 'filter', 'format', 'frozenset', 'getattr', 'globals', 'hasattr', 'hash', 'help', 'hex', 'id', 'input', 'isinstance', 'issubclass', 'iter', 'locals', 'map', 'memoryview', 'next', 'object', 'oct', 'open', 'ord', 'pow', 'property', 'repr', 'set', 'setattr', 'slice', 'staticmethod', 'super', 'vars', 'Exception', 'quit', 'exit']);
const KNOWN = new Set(['input', 'print', 'len', 'range', 'str', 'int', 'float', 'bool', 'list', 'tuple', 'sum', 'min', 'max', 'abs', 'round', 'sorted', 'reversed', 'enumerate', 'zip', 'type', 'dict', 'ord', 'chr', 'any', 'all']);
class Break extends Error {} class Continue extends Error {} class Return extends Error { constructor(public value: Value) { super(); } }

const assigned = (body: Stmt[], names = new Set<string>(), globals = new Set<string>()): { names: Set<string>; globals: Set<string> } => {
  const add = (t: Target): void => { if (t.k === 'name') names.add(t.id); else if (t.k === 'many') t.v.forEach(add); };
  for (const s of body) {
    if (s.k === 'set') s.to.forEach(add);
    else if (s.k === 'aug') add(s.to);
    else if (s.k === 'def') names.add(s.name);
    else if (s.k === 'global') s.names.forEach((n) => globals.add(n));
    else if (s.k === 'for') { add(s.to); assigned(s.body, names, globals); }
    else if (s.k === 'while') assigned(s.body, names, globals);
    else if (s.k === 'if') { s.tests.forEach((t) => assigned(t.body, names, globals)); assigned(s.other, names, globals); }
  }
  return { names, globals };
};

class Machine {
  steps: Step[] = [];
  private out = '';
  private seen = 0;
  private work = 0;
  private stack: Env[] = [{ vars: new Map(), up: null, fn: null, label: '' }];
  private line = 0;
  /** What the student typed for input(), in order; none: input() isn't known here. */
  constructor(private typed?: string[]) {}

  private show(env: Env, before: Map<object, string>): Shown[] {
    const list: Shown[] = [];
    for (const [name, v] of env.vars) {
      const o = obj(v);
      if (o?.t === 'func' || o?.t === 'module') continue;
      const cells = o?.t === 'list' || o?.t === 'tuple' ? o.v.map((x) => repr(x)) : o?.t === 'dict' ? [...o.m.values()].map(([k, x]) => `${repr(k)}: ${repr(x)}`) : undefined;
      const same = o?.t === 'list' || o?.t === 'dict' ? before.get(o) : undefined;
      if (o && !same) before.set(o, name);
      list.push({ name, text: repr(v), ...(cells && { cells, brackets: { list: '[]', tuple: '()', dict: '{}' }[o!.t as 'list'] }), ...(same && { same }) });
    }
    return list;
  }
  private step(line: number, more: Partial<Step> = {}) {
    if (this.steps.length >= MAX_STEPS) tooLong('a program that runs this long');
    const names = new Map<object, string>();
    this.steps.push({ line, frames: this.stack.map((e) => ({ name: e.label, vars: this.show(e, names) })), out: this.out, printed: this.out.slice(this.seen), ...more });
    this.seen = this.out.length;
  }
  get at() { return this.line; }
  run(body: Stmt[]): Run {
    try { this.block(body); } catch (err) {
      if (err instanceof RangeError) tooLong('a program this deep');
      if (err instanceof Break || err instanceof Continue || err instanceof Return) refuse('a "break", "continue" or "return" where it doesn’t belong');
      if (!(err instanceof PyError)) throw err;
      this.step(this.line, { error: { type: err.type, message: err.message } });
    }
    return { steps: this.steps };
  }
  private block(body: Stmt[]) { for (const s of body) this.statement(s); }
  private statement(s: Stmt) {
    this.line = s.line;
    switch (s.k) {
      case 'expr': this.eval(s.e); return this.step(s.line);
      case 'set': { const v = this.eval(s.e); this.line = s.line; s.to.forEach((t) => this.assign(t, v)); return this.step(s.line); }
      case 'aug': {
        const at = s.to.k === 'at' ? { k: 'at' as const, e: { k: 'val' as const, v: this.eval(s.to.e) }, i: { k: 'val' as const, v: this.eval(s.to.i) } } : s.to;
        const a = this.eval(at as Expr), b = this.eval(s.e), o = obj(a), p = obj(b);
        this.line = s.line;
        // "+=" on a list changes that very list, also under its other names.
        if (s.op === '+' && o?.t === 'list') { if (!p && typeof b !== 'string') fail('TypeError', `'${typeName(b)}' object is not iterable`); o.v.push(...this.items(b)); sized(o.v); this.assign(at, o); } else if (s.op === '*' && o?.t === 'list') refuse('"*=" with a list'); else this.assign(at, binary(s.op, a, b, `${s.op}=`));
        return this.step(s.line);
      }
      case 'if':
        for (const t of s.tests) {
          this.line = t.line;
          const yes = truth(this.eval(t.test));
          this.step(t.line, { test: yes });
          if (yes) return this.block(t.body);
        }
        return this.block(s.other);
      case 'while':
        for (;;) {
          this.line = s.line;
          const yes = truth(this.eval(s.test));
          this.step(s.line, { test: yes });
          if (!yes || !this.round(s.body)) return;
        }
      case 'for': {
        const of = this.eval(s.of), live = obj(of), fixedItems = live?.t === 'list' ? null : this.items(of);
        const size = live?.t === 'dict' ? live.m.size : 0;
        for (let i = 0; ; i++) {
          this.line = s.line;
          if (live?.t === 'dict' && live.m.size !== size) fail('RuntimeError', 'dictionary changed size during iteration');
          const all = fixedItems ?? (live as List).v;
          if (i >= all.length) return this.step(s.line, { test: false });
          this.assign(s.to, all[i]);
          this.step(s.line, { test: true });
          if (!this.round(s.body)) return;
        }
      }
      case 'def': {
        const { names, globals } = assigned(s.body);
        for (const g of globals) names.delete(g);
        this.env.vars.set(s.name, { t: 'func', name: s.name, params: s.params, defaults: s.defaults.map((d) => this.eval(d)), body: s.body, line: s.line, locals: new Set([...names, ...s.params]), globals, env: this.env });
        return;
      }
      case 'return': { const v = s.e ? this.eval(s.e) : null; if (!this.env.fn) throw new Return(v); this.step(s.line, { ret: repr(v) }); throw new Return(v); }
      case 'break': this.step(s.line); throw new Break();
      case 'continue': this.step(s.line); throw new Continue();
      case 'pass': return this.step(s.line);
      case 'global': return;
    }
  }
  /** One time through a loop's body; false after "break". */
  private round(body: Stmt[]): boolean {
    try { this.block(body); return true; } catch (err) { if (err instanceof Continue) return true; if (err instanceof Break) return false; throw err; }
  }
  private get env() { return this.stack[this.stack.length - 1]; }
  private assign(t: Target, v: Value): void {
    if (t.k === 'name') {
      const fn = this.env.fn;
      (fn?.globals.has(t.id) ? this.stack[0] : this.env).vars.set(t.id, v);
    } else if (t.k === 'many') {
      const all = this.items(v);
      if (all.length < t.v.length) fail('ValueError', `not enough values to unpack (expected ${t.v.length}, got ${all.length})`);
      if (all.length > t.v.length) refuse('more values than names');
      t.v.forEach((x, i) => this.assign(x, all[i]));
    } else {
      const o = obj(this.eval(t.e)), i = this.eval(t.i);
      if (o?.t === 'list') o.v[this.index(i, o.v.length, 'list assignment index', 'list')] = v;
      else if (o?.t === 'dict') o.m.set(keyOf(i), [o.m.get(keyOf(i))?.[0] ?? i, v]);
      else if (o?.t === 'tuple') fail('TypeError', "'tuple' object does not support item assignment");
      else if (!o) { const x = this.eval(t.e); fail('TypeError', `'${typeName(x)}' object does not support item assignment`); } else refuse('changing this');
    }
  }
  private index(i: Value, n: number, what: string, kind: string): number {
    if (typeof i === 'boolean' || (typeof i !== 'bigint')) return typeof i === 'number' || typeof i === 'string' || i === null ? (kind === 'string' ? fail('TypeError', `string indices must be integers, not '${typeName(i)}'`) : fail('TypeError', `${kind} indices must be integers or slices, not ${typeName(i)}`)) : refuse('this index');
    const at = Number(i < 0n ? i + BigInt(n) : i);
    return at < 0 || at >= n ? fail('IndexError', `${what} out of range`) : at;
  }
  /** Everything a loop would go through. */
  private items(v: Value): Value[] {
    if (typeof v === 'string') return chars(v);
    const o = obj(v);
    if (!o || o.t === 'func' || o.t === 'type' || o.t === 'module') return fail('TypeError', `'${typeName(v)}' object is not iterable`);
    if (o.t === 'dict') return [...o.m.values()].map(([k]) => k);
    if (o.t !== 'range') return [...o.v];
    const n = rangeSize(o);
    if (n > MAX_SIZE) tooLong('a loop this long');
    return Array.from({ length: n }, (_, i) => o.a + BigInt(i) * o.s);
  }
  private lookup(id: string): Value {
    const fn = this.env.fn;
    if (fn?.locals.has(id)) return this.env.vars.has(id) ? this.env.vars.get(id)! : fail('UnboundLocalError', `cannot access local variable '${id}' where it is not associated with a value`);
    for (let e: Env | null = fn?.globals.has(id) ? this.stack[0] : this.env; e; e = e.up) if (e.vars.has(id)) return e.vars.get(id)!;
    if (KNOWN.has(id)) return { t: 'type', name: id };
    if (BUILTINS.has(id) || /Error$/.test(id)) refuse(`${id}()`);
    return fail('NameError', `name '${id}' is not defined`);
  }
  private eval(e: Expr): Value { const v = this.value(e); return typeof v === 'string' && v.length > MAX_SIZE ? tooLong('such a long text') : v; }
  private value(e: Expr): Value {
    if (++this.work > MAX_WORK) tooLong('a program that runs this long');
    switch (e.k) {
      case 'val': return e.v;
      case 'name': { const v = this.lookup(e.id), o = obj(v); if (o?.t === 'type' && !['int', 'str', 'float', 'bool', 'list', 'tuple', 'dict'].includes(o.name)) refuse(`${o.name} without brackets`); return v; }
      case 'fstr': return e.parts.map((p) => (typeof p === 'string' ? p : this.format(this.eval(p.e), p.spec, p.repr))).join('');
      case 'list': return { t: 'list', v: e.v.map((x) => this.eval(x)) };
      case 'tuple': return { t: 'tuple', v: e.v.map((x) => this.eval(x)) };
      case 'dict': { const m = new Map<string, [Value, Value]>(); for (const [k, x] of e.v) { const key = this.eval(k), id = keyOf(key); m.set(id, [m.get(id)?.[0] ?? key, this.eval(x)]); } return { t: 'dict', m }; }
      case 'comp': {
        // Its variable lives only inside the brackets.
        const all = this.items(this.eval(e.of)), out: Value[] = [], names = e.to.k === 'many' ? e.to.v : [e.to], { vars } = this.env, fn = this.env.fn;
        const old = names.map((n) => (n as { id: string }).id).map((id) => [id, vars.has(id), vars.get(id), fn?.locals.has(id)] as const);
        for (const [id] of old) fn?.locals.add(id);
        for (const x of all) { this.assign(e.to, x); if (!e.if || truth(this.eval(e.if))) out.push(this.eval(e.e)); }
        for (const [id, had, v, local] of old) { if (had) vars.set(id, v!); else vars.delete(id); if (fn && !local) fn.locals.delete(id); }
        return { t: 'list', v: sized(out) };
      }
      case 'and': { const a = this.eval(e.a); return truth(a) ? this.eval(e.b) : a; }
      case 'or': { const a = this.eval(e.a); return truth(a) ? a : this.eval(e.b); }
      case 'not': return !truth(this.eval(e.e));
      case 'neg': { const v = this.eval(e.e); return isNum(v) ? -num(v) : fail('TypeError', `bad operand type for unary -: '${typeName(v)}'`); }
      case 'bin': return binary(e.op, this.eval(e.a), this.eval(e.b));
      case 'cond': return truth(this.eval(e.test)) ? this.eval(e.yes) : this.eval(e.no);
      case 'cmp': {
        let a = this.eval(e.first);
        for (const { op, e: next } of e.rest) { const b = this.eval(next); if (!this.compare(op, a, b)) return false; a = b; }
        return true;
      }
      case 'at': {
        const v = this.eval(e.e), i = this.eval(e.i), o = obj(v);
        if (typeof v === 'string') { const s = chars(v); return s[this.index(i, s.length, 'string index', 'string')]; }
        if (o?.t === 'list' || o?.t === 'tuple') return o.v[this.index(i, o.v.length, `${o.t} index`, o.t)];
        if (o?.t === 'dict') return o.m.has(keyOf(i)) ? o.m.get(keyOf(i))![1] : fail('KeyError', repr(i));
        return o ? refuse('an index here') : fail('TypeError', `'${typeName(v)}' object is not subscriptable`);
      }
      case 'cut': {
        const v = this.eval(e.e), o = obj(v), all = typeof v === 'string' ? chars(v) : o?.t === 'list' || o?.t === 'tuple' ? o.v : refuse('a slice here');
        const [a, b, s] = [e.a, e.b, e.s].map((x) => { const y = x ? this.eval(x) : null; return y === null ? null : typeof y === 'bigint' ? Number(y) : refuse('a slice without whole numbers'); });
        const step = s ?? 1, n = all.length;
        if (!step) fail('ValueError', 'slice step cannot be zero');
        const clamp = (x: number) => (step > 0 ? Math.min(n, Math.max(0, x < 0 ? x + n : x)) : Math.min(n - 1, Math.max(-1, x < 0 ? x + n : x)));
        const from = a === null ? (step > 0 ? 0 : n - 1) : clamp(a), to = b === null ? (step > 0 ? n : -1) : clamp(b), out: Value[] = [];
        for (let i = from; step > 0 ? i < to : i > to; i += step) out.push(all[i]);
        return typeof v === 'string' ? out.join('') : { t: o!.t as 'list' | 'tuple', v: out };
      }
      case 'attr': {
        const o = obj(this.eval(e.e));
        if (o?.t === 'module' && (e.name === 'pi' || e.name === 'e')) return e.name === 'pi' ? Math.PI : Math.E;
        return refuse(`.${e.name} without brackets`);
      }
      case 'call': return this.call(e);
    }
  }
  private compare(op: string, a: Value, b: Value): boolean {
    switch (op) {
      case '==': return equal(a, b);
      case '!=': return !equal(a, b);
      case 'is': case 'is not': {
        if (a !== null && b !== null && (!obj(a) || !obj(b)) && typeof a !== 'boolean' && typeof b !== 'boolean') refuse('"is" with numbers or texts');
        return (a === b) === (op === 'is');
      }
      case 'in': case 'not in': {
        const o = obj(b);
        const found = typeof b === 'string' ? (typeof a === 'string' ? b.includes(a) : fail('TypeError', `'in <string>' requires string as left operand, not ${typeName(a)}`)) : o?.t === 'dict' ? o.m.has(keyOf(a)) : !o ? fail('TypeError', `argument of type '${typeName(b)}' is not iterable`) : this.items(b).some((x) => equal(x, a));
        return found === (op === 'in');
      }
      default: { const c = less(a, b, op); return op === '<' ? c < 0 : op === '>' ? c > 0 : op === '<=' ? c <= 0 : c >= 0; }
    }
  }
  private format(v: Value, spec: string, asRepr: boolean): string {
    const base = asRepr ? repr(v) : v;
    if (!spec) return text(base);
    const m = /^([<>^])?(0)?(\d+)?(,)?(?:\.(\d+))?([dfs%])?$/.exec(spec) ?? refuse(`":${spec}" in a text`);
    const [, align, zero, width, comma, places, type] = m;
    let s: string;
    if (type === 'f' || type === '%' || (places && !type)) {
      if (!isNum(base) || !type) return refuse(`":${spec}" in a text`);
      s = fixed(Number(num(base)) * (type === '%' ? 100 : 1), places ? Number(places) : 6) + (type === '%' ? '%' : '');
    } else if (type === 'd' && typeof base !== 'bigint') return refuse(`":${spec}" with this value`);
    else if (type === 's' && typeof base !== 'string') return refuse(`":${spec}" with this value`);
    else s = text(base);
    if (comma) { if (!isNum(base)) refuse('"," in a text'); s = s.replace(/^(-?)(\d+)/, (_m, a: string, d: string) => a + d.replace(/\B(?=(\d{3})+$)/g, ',')); }
    if (zero && (!isNum(base) || align || comma)) refuse(`":${spec}" in a text`);
    const gap = Number(width ?? 0) - chars(s).length;
    if (gap <= 0) return s;
    if (gap > 200) tooLong('a text this wide');
    if (zero) return s.startsWith('-') ? `-${'0'.repeat(gap)}${s.slice(1)}` : '0'.repeat(gap) + s;
    const how = align ?? (isNum(base) && typeof base !== 'boolean' ? '>' : typeof base === 'string' ? '<' : refuse(`":${spec}" with this value`));
    return how === '<' ? s + ' '.repeat(gap) : how === '>' ? ' '.repeat(gap) + s : ' '.repeat(Math.floor(gap / 2)) + s + ' '.repeat(Math.ceil(gap / 2));
  }
  private call(e: Extract<Expr, { k: 'call' }>): Value {
    if (e.f.k === 'attr') {
      if (e.f.e.k === 'name' && !this.stack.some((s) => s.vars.has((e.f as { e: { id: string } }).e.id))) refuse(`${e.f.e.id}.${e.f.name}()`);
      const on = this.eval(e.f.e), args = e.args.map((x) => this.eval(x));
      if (e.named.length && !(e.f.name === 'sort' && e.named.length === 1 && e.named[0][0] === 'reverse')) refuse(`"${e.named[0][0]}=" here`);
      return this.method(on, e.f.name, args, e.named.length ? truth(this.eval(e.named[0][1])) : false);
    }
    if (e.f.k !== 'name') return refuse('calling this');
    const f = obj(this.lookup(e.f.id));
    const args = e.args.map((x) => this.eval(x)), named = new Map(e.named.map(([k, x]) => [k, this.eval(x)]));
    if (f?.t === 'func') return this.enter(f, args, named);
    if (f?.t !== 'type') return fail('TypeError', `'${typeName(this.lookup(e.f.id))}' object is not callable`);
    return this.builtin(f.name, args, named);
  }
  private enter(f: Func, args: Value[], named: Map<string, Value>): Value {
    if (this.stack.length > MAX_DEPTH) tooLong('a function that calls itself this often');
    const vars = new Map<string, Value>(), first = f.params.length - f.defaults.length;
    if (args.length > f.params.length) fail('TypeError', `${f.name}() takes ${f.defaults.length ? refuse('this call') : f.params.length} positional argument${f.params.length === 1 ? '' : 's'} but ${args.length} ${args.length === 1 ? 'was' : 'were'} given`);
    const missing: string[] = [];
    f.params.forEach((p, i) => {
      if (i < args.length) { if (named.has(p)) refuse('an argument given twice'); vars.set(p, args[i]); } else if (named.has(p)) vars.set(p, named.get(p)!); else if (i >= first) vars.set(p, f.defaults[i - first]); else missing.push(p);
    });
    if ([...named.keys()].some((k) => !f.params.includes(k))) refuse('an argument with another name');
    if (missing.length) fail('TypeError', missing.length === 1 ? `${f.name}() missing 1 required positional argument: '${missing[0]}'` : refuse('a call with several missing arguments'));
    const from = this.line;
    this.stack.push({ vars, up: f.env, fn: f, label: `${f.name}(${f.params.map((p) => repr(vars.get(p)!)).join(', ')})` });
    this.line = f.line;
    this.step(f.line, { call: true });
    let value: Value = null;
    // After an error every function stays on the stack: that is where Python stopped.
    try { this.block(f.body); } catch (err) { if (!(err instanceof Return)) throw err; value = err.value; }
    this.stack.pop();
    this.line = from;
    return value;
  }
  private builtin(name: string, a: Value[], named: Map<string, Value>): Value {
    const allowed: Record<string, string[]> = { print: ['sep', 'end'], sorted: ['reverse'], enumerate: ['start'] };
    for (const k of named.keys()) if (!allowed[name]?.includes(k)) refuse(`"${k}=" in ${name}()`);
    const one = (): Value => (a.length === 1 ? a[0] : refuse(`${name}() with ${a.length} arguments`));
    const size = (v: Value): number => { const o = obj(v); return typeof v === 'string' ? chars(v).length : o?.t === 'dict' ? o.m.size : o?.t === 'range' ? rangeSize(o) : o?.t === 'list' || o?.t === 'tuple' ? o.v.length : fail('TypeError', `object of type '${typeName(v)}' has no len()`); };
    switch (name) {
      case 'print': {
        const part = (k: string, d: string) => { const v = named.get(k); return v === undefined ? d : typeof v === 'string' ? v : refuse(`"${k}=" with this value`); };
        this.out += a.map(text).join(part('sep', ' ')) + part('end', '\n');
        if (this.out.length > 5_000) tooLong('so much printed text');
        return null;
      }
      case 'input': {
        if (!this.typed || a.length > 1) return refuse('input()');
        const said = a.length ? text(a[0]) : '', next = this.typed.shift();
        if (next === undefined) throw new Asks(said);
        this.out += `${said}${next}\n`;
        return next;
      }
      case 'len': return BigInt(size(one()));
      case 'range': {
        const n = a.map((x) => (typeof x === 'bigint' ? x : fail('TypeError', `'${typeName(x)}' object cannot be interpreted as an integer`)));
        if (!n.length || n.length > 3) refuse(`range() with ${n.length} arguments`);
        if (n[2] === 0n) fail('ValueError', 'range() arg 3 must not be zero');
        return { t: 'range', a: n.length > 1 ? n[0] : 0n, b: n.length > 1 ? n[1] : n[0], s: n[2] ?? 1n };
      }
      case 'str': return a.length ? text(one()) : '';
      case 'bool': return truth(one());
      case 'type': return { t: 'type', name: typeName(one()) };
      case 'int': {
        const v = one();
        if (typeof v === 'string') return /^\s*[+-]?\d+\s*$/.test(v) ? small(BigInt(v.trim().replace('+', ''))) : fail('ValueError', `invalid literal for int() with base 10: ${repr(v)}`);
        if (!isNum(v)) return fail('TypeError', `int() argument must be a string, a bytes-like object or a real number, not '${typeName(v)}'`);
        const n = num(v);
        return typeof n === 'bigint' ? n : Number.isFinite(n) ? BigInt(Math.trunc(n)) : refuse('int() of infinity');
      }
      case 'float': {
        const v = one();
        if (typeof v === 'string') return /^\s*[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?\s*$/i.test(v) ? Number(v) : /inf|nan|_/i.test(v) ? refuse('this text as a number') : fail('ValueError', `could not convert string to float: ${repr(v)}`);
        return isNum(v) ? Number(num(v)) : refuse('float() of this');
      }
      case 'list': return { t: 'list', v: a.length ? this.items(one()) : [] };
      case 'tuple': return { t: 'tuple', v: a.length ? this.items(one()) : [] };
      case 'dict': return a.length ? refuse('dict() of something') : { t: 'dict', m: new Map() };
      case 'sum': { if (this.items(one()).some((x) => typeof x === 'number')) return this.exactSum(this.items(a[0])); return this.items(a[0]).reduce((x, y) => binary('+', x, y), 0n as Value); }
      case 'min': case 'max': {
        const all = a.length === 1 ? this.items(a[0]) : a;
        if (!all.length) fail('ValueError', `${name}() iterable argument is empty`);
        const op = name === 'min' ? '<' : '>';
        return all.reduce((x, y) => { const c = less(y, x, op); return (name === 'min' ? c < 0 : c > 0) ? y : x; });
      }
      case 'abs': { const v = one(); if (!isNum(v)) return fail('TypeError', `bad operand type for abs(): '${typeName(v)}'`); const n = num(v); return typeof n === 'number' ? Math.abs(n) : n < 0n ? -n : n; }
      case 'round': {
        const [v, n] = a;
        if (!isNum(v) || a.length > 2 || (n !== undefined && typeof n !== 'bigint')) return refuse('round() of this');
        const x = num(v);
        if (typeof x === 'bigint') return n === undefined || (n as bigint) >= 0n ? x : refuse('round() to tens');
        if (n !== undefined && (n as bigint) < 0n) refuse('round() to tens');
        return n === undefined ? BigInt(fixed(x, 0)) : Number(fixed(x, Number(n)));
      }
      case 'sorted': return { t: 'list', v: this.sort(this.items(one()), truth(named.get('reverse') ?? false)) };
      case 'reversed': return { t: 'iter', v: this.items(one()).reverse() };
      case 'enumerate': { const from = named.get('start') ?? a[1] ?? 0n; if (typeof from !== 'bigint') return refuse('enumerate() from this'); return { t: 'iter', v: this.items(a[0]).map((x, i) => ({ t: 'tuple', v: [from + BigInt(i), x] })) }; }
      case 'zip': { const all = a.map((x) => this.items(x)); return { t: 'iter', v: Array.from({ length: all.length ? Math.min(...all.map((x) => x.length)) : 0 }, (_, i) => ({ t: 'tuple', v: all.map((x) => x[i]) })) }; }
      case 'ord': { const v = one(); return typeof v === 'string' && chars(v).length === 1 ? BigInt(v.codePointAt(0)!) : refuse('ord() of this'); }
      case 'chr': { const v = one(); return typeof v === 'bigint' && v > 31n && v < 0xd800n ? String.fromCodePoint(Number(v)) : refuse('chr() of this'); }
      case 'any': return this.items(one()).some(truth);
      case 'all': return this.items(one()).every(truth);
      default: return refuse(`${name}()`);
    }
  }
  /** sum() keeps the small part that adding decimals usually loses, so 0.1 ten times is 1.0. */
  private exactSum(all: Value[]): Value {
    if (!all.every(isNum)) return refuse('a sum of these');
    let whole = 0n, i = 0;
    for (; i < all.length && typeof num(all[i] as Num) === 'bigint'; i++) whole += num(all[i] as Num) as bigint;
    // The first decimal number is simply added; only after it nothing gets lost.
    let sum = Number(whole) + (i < all.length ? num(all[i++] as Num) as number : 0), lost = 0;
    for (; i < all.length; i++) {
      const x = num(all[i] as Num);
      if (typeof x === 'bigint') { sum += Number(x); continue; }
      const t = sum + x;
      lost += Math.abs(sum) >= Math.abs(x) ? sum - t + x : x - t + sum;
      sum = t;
    }
    return lost ? sum + lost : sum;
  }
  private sort(all: Value[], reverse: boolean): Value[] {
    const out = [...all].sort((x, y) => less(x, y, '<') * (reverse ? -1 : 1));
    return out;
  }
  private math(name: string, a: Value[]): Value {
    if (a.length !== (name === 'gcd' ? 2 : 1) || !a.every((v) => isNum(v))) return refuse(`math.${name}() like this`);
    const [x, y] = a.map((v) => num(v as Num));
    const near = (up: boolean) => (typeof x === 'bigint' ? x : Number.isFinite(x) ? BigInt(up ? Math.ceil(x) : Math.floor(x)) : refuse(`math.${name}() of infinity`));
    switch (name) {
      case 'sqrt': return x < 0 ? fail('ValueError', 'math domain error') : Math.sqrt(Number(x));
      case 'floor': return near(false);
      case 'ceil': return near(true);
      case 'factorial': { if (typeof x !== 'bigint' || x < 0n) return refuse('math.factorial() of this'); if (x > 100n) return tooLong('such a big number'); let r = 1n; for (let i = 2n; i <= x; i++) r *= i; return r; }
      case 'gcd': { if (typeof x !== 'bigint' || typeof y !== 'bigint') return refuse('math.gcd() of these'); let p = x < 0n ? -x : x, q = y < 0n ? -y : y; while (q) [p, q] = [q, p % q]; return p; }
      default: return refuse(`math.${name}()`);
    }
  }
  private method(on: Value, name: string, a: Value[], reverse: boolean): Value {
    const o = obj(on);
    if (o?.t === 'module') return this.math(name, a);
    const whole = (v: Value | undefined): v is string => typeof v === 'string';
    if (typeof on === 'string') {
      if (!a.length) switch (name) {
        case 'upper': return on.toUpperCase();
        case 'lower': return on.toLowerCase();
        case 'strip': return on.trim();
        case 'split': return { t: 'list', v: on.trim() ? on.trim().split(/\s+/) : [] };
        case 'isdigit': return /^\d+$/.test(on);
        case 'isalpha': return /^\p{L}+$/u.test(on);
        case 'capitalize': return chars(on).map((c, i) => (i ? c.toLowerCase() : c.toUpperCase())).join('');
        case 'title': return /^[\p{L} ]*$/u.test(on) ? on.toLowerCase().replace(/(^| )(\p{L})/gu, (m) => m.toUpperCase()) : refuse('.title() of this text');
        default: return refuse(`.${name}()`);
      }
      if (name === 'join' && a.length === 1) return this.items(a[0]).map((x, i) => (whole(x) ? x : fail('TypeError', `sequence item ${i}: expected str instance, ${typeName(x)} found`))).join(on);
      if (!a.every(whole)) return refuse(`.${name}() with this`);
      const [p, q] = a as string[];
      if (a.length === 2 && name === 'replace' && p) return on.replaceAll(p, () => q);
      if (a.length === 1 && p) switch (name) {
        case 'split': return { t: 'list', v: on.split(p) };
        case 'count': return BigInt(on.split(p).length - 1);
        case 'startswith': return on.startsWith(p);
        case 'endswith': return on.endsWith(p);
        case 'find': { const i = on.indexOf(p); return i < 0 ? -1n : BigInt(chars(on.slice(0, i)).length); }
        default:
      }
      return refuse(`.${name}() like this`);
    }
    if (o?.t === 'list') {
      const v = o.v;
      switch (`${name}/${a.length}`) {
        case 'append/1': v.push(a[0]); sized(v); return null;
        case 'extend/1': v.push(...this.items(a[0])); sized(v); return null;
        case 'pop/0': return v.length ? v.pop()! : fail('IndexError', 'pop from empty list');
        case 'pop/1': return v.length ? v.splice(this.index(a[0], v.length, 'pop index', 'list'), 1)[0] : fail('IndexError', 'pop from empty list');
        case 'insert/2': { if (typeof a[0] !== 'bigint') return refuse('.insert() at this place'); const n = v.length, i = Number(a[0]); v.splice(i < 0 ? Math.max(0, i + n) : Math.min(n, i), 0, a[1]); return null; }
        case 'remove/1': { const i = v.findIndex((x) => equal(x, a[0])); if (i < 0) fail('ValueError', 'list.remove(x): x not in list'); v.splice(i, 1); return null; }
        case 'index/1': { const i = v.findIndex((x) => equal(x, a[0])); return i < 0 ? refuse('.index() of something that isn’t there') : BigInt(i); }
        case 'count/1': return BigInt(v.filter((x) => equal(x, a[0])).length);
        case 'sort/0': v.splice(0, v.length, ...this.sort(v, reverse)); return null;
        case 'reverse/0': v.reverse(); return null;
        case 'copy/0': return { t: 'list', v: [...v] };
        case 'clear/0': v.length = 0; return null;
        default: return refuse(`.${name}() like this`);
      }
    }
    if (o?.t === 'dict') {
      const get = () => o.m.get(keyOf(a[0]));
      switch (`${name}/${a.length}`) {
        case 'get/1': case 'get/2': return get() ? get()![1] : a[1] ?? null;
        case 'keys/0': return { t: 'iter', v: [...o.m.values()].map(([k]) => k) };
        case 'values/0': return { t: 'iter', v: [...o.m.values()].map(([, x]) => x) };
        case 'items/0': return { t: 'iter', v: [...o.m.values()].map(([k, x]) => ({ t: 'tuple', v: [k, x] })) };
        case 'pop/1': case 'pop/2': { const x = get(); if (!x) return a.length > 1 ? a[1] : fail('KeyError', repr(a[0])); o.m.delete(keyOf(a[0])); return x[1]; }
        default: return refuse(`.${name}() like this`);
      }
    }
    return refuse(`.${name}() here`);
  }
}

export type Ran = (Run & { why?: undefined }) | { steps?: undefined; why: string; reason: Reason; line?: number; missing?: Missing };
/** Runs a program, or says what in it this reader doesn't know. */
export const runPython = (code: string): Ran => {
  try { const { steps } = new Machine().run(new Parser(tokenize(code)).program()); return steps.length ? { steps } : { why: 'a program that does nothing', reason: 'unknown' }; } catch (err) { return refused(err, code); }
};
/** Python that is right but that this reader doesn't know. A line with one of these may be fine, whatever went wrong while reading it. */
const BEYOND = [/<<|>>/, /[@|&^~\\;]|\.\.\.|:=|\b(?:lambda|yield|await|async|match|case|type|class)\b/, /\bdef\b.*[*/]/, /\(\s*\*|,\s*\*/, /^\s*[^=(]*\.\w+\s*=(?!=)/, /^\s*[^=]+\)\.\w+\s*=(?!=)/, /\b0\w|\d[jJ]\b|\d\.\.\w|\d_\d|\d[eE][-+]?\d/, /[{[(,]\s*\*/, /\[[^\]]*:[^\]]*\]\s*(?:[-+*/%]|\/\/|\*\*)?=(?!=)/, /\bfor\s+\w+\s*,\s*in\b/, /\[[^\]]*:[^\]]*,/, /\bfor\b[^:]*[[.][^:]*\bin\b/, /^\s*\*/, /^\s*from\b/];
const mayBeFine = (code: string, line: number) => { const text = (code.split('\n')[line - 1] ?? '').replace(/(["'])(?:\\.|(?!\1).)*\1/g, '""').replace(/#.*$/, ''); return BEYOND.some((x) => x.test(text)); };
const refused = (err: unknown, code: string): Extract<Ran, { why: string }> => {
  if (err instanceof Refused && err.reason === 'unreadable' && mayBeFine(code, err.line)) return { why: err.message, reason: 'unknown', line: err.line };
  if (err instanceof Refused) return { why: err.message, reason: err.reason, ...(err.line && { line: err.line }), ...(err.missing && { missing: err.missing }) };
  throw err;
};

/** A student's own program: everything up to where it stops, also when it can't go on here. */
export interface Typed {
  steps: Step[];
  /** What input() wants to know, when `typed` has run out, and the line that asks. */
  asks?: string; asksIn?: number;
  /** Why it can't go on, or couldn't start. */
  stop?: { why: string; reason: Reason; line?: number; missing?: Missing };
}
export const runTyped = (code: string, typed: string[]): Typed => {
  const machine = new Machine([...typed]);
  try {
    const { steps } = machine.run(new Parser(tokenize(code)).program());
    return { steps, ...(!steps.length && { stop: { why: 'a program that does nothing', reason: 'unknown' as const } }) };
  } catch (err) {
    if (err instanceof Asks) return { steps: machine.steps, asks: err.message, asksIn: machine.at };
    if (err instanceof Refused) err.line ||= machine.at;
    return { steps: machine.steps, stop: refused(err, code) };
  }
};
