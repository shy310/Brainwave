import { programOf } from './codeScene.js';
import { seeded } from './numbers.js';

/**
 * A program cut into its lines: put them back so that it prints what was asked for. A line knows nothing about how far
 * in it stood, because in Python that is half of the meaning. The program is really run, so every order that prints the
 * right thing is right, not only the one written here.
 */
export const LINE_PARTS = ['order', 'repeat', 'choose', 'make'] as const;
export type LinePart = (typeof LINE_PARTS)[number];
export const LINE_KINDS = {
  order: ['add', 'twice', 'cost', 'steps', 'swap'],
  repeat: ['upTo', 'sum', 'running', 'down', 'stairs'],
  choose: ['child', 'halfOrTriple', 'largest', 'evens', 'stars'],
  make: ['double', 'areas', 'most', 'row', 'upwards'],
} as const;
export type LineKind = (typeof LINE_KINDS)[LinePart][number];
export const LINE_ROUNDS = 5;
export const IN = 4;

export interface Tile { id: number; text: string }
export interface Placed extends Tile { depth: number }
export interface LineTask { kind: LineKind; /** One way to write it. */ solution: string[]; tiles: Tile[]; /** One line belongs nowhere. */ extra: boolean; /** The numbers in the text of the task. */ values: Record<string, number>; wanted: string }

type Made = { lines: string[]; values: Record<string, number>; extra?: string };
const MAKE: Record<LineKind, (from: (lo: number, hi: number) => number) => Made> = {
  add: (r) => { const a = r(3, 9), b = r(11, 19); return { values: { a, b }, lines: [`x = ${a}`, `x = x + ${b}`, 'print(x)'] }; },
  twice: (r) => { const a = r(3, 9); return { values: { a }, lines: [`x = ${a}`, 'print(x)', 'x = x * 2', 'print(x)'] }; },
  cost: (r) => { const a = r(3, 9), b = r(11, 15); return { values: { a, b }, lines: [`count = ${a}`, `price = ${b}`, 'total = count * price', 'print(total)'] }; },
  steps: (r) => { const a = r(11, 19), b = r(2, 5), c = r(6, 9); return { values: { a, b, c }, lines: [`x = ${a}`, `x = x - ${b}`, `x = x * ${c}`, 'print(x)'], extra: `x = x + ${b}` }; },
  swap: (r) => { const a = r(2, 5), b = r(6, 9); return { values: { a, b }, lines: [`a = ${a}`, `b = ${b}`, 'keep = a', 'a = b', 'b = keep', 'print(a, b)'] }; },
  upTo: (r) => { const n = r(3, 5); return { values: { n: n - 1 }, lines: [`for i in range(${n}):`, '    print(i)'] }; },
  sum: (r) => { const n = r(4, 6); return { values: { n: n - 1 }, lines: ['total = 0', `for i in range(1, ${n}):`, '    total = total + i', 'print(total)'] }; },
  running: (r) => { const n = r(4, 5); return { values: { n: n - 1 }, lines: ['total = 0', `for i in range(1, ${n}):`, '    total = total + i', '    print(total)'] }; },
  down: (r) => { const n = r(3, 5); return { values: { n }, lines: [`n = ${n}`, 'while n > 0:', '    print(n)', '    n = n - 1'] }; },
  stairs: (r) => { const n = r(3, 5); return { values: { n }, lines: ['row = ""', `for i in range(${n}):`, '    row = row + "*"', '    print(row)'], extra: 'row = "*"' }; },
  child: (r) => { const a = r(6, 12), b = r(20, 60), p = r(3, 6); return { values: { a, b, p: p * 2, h: p }, lines: [`for age in [${a}, ${b}]:`, `    price = ${p * 2}`, '    if age < 13:', `        price = ${p}`, '    print(price)'] }; },
  halfOrTriple: (r) => { const n = r(2, 6) * 2 + 1; return { values: { n }, lines: [`n = ${n}`, 'if n % 2 == 0:', '    n = n // 2', 'else:', '    n = n * 3', 'print(n)'] }; },
  largest: (r) => { const a = r(2, 4), b = r(7, 9), c = r(5, 6); return { values: { a, b, c }, lines: ['best = 0', `for x in [${a}, ${b}, ${c}]:`, '    if x > best:', '        best = x', 'print(best)'] }; },
  evens: (r) => { const a = r(1, 2) * 2 + 1, b = r(3, 4) * 2, c = r(4, 5) * 2 + 1, d = r(1, 2) * 2; return { values: { a, b, c, d }, lines: ['count = 0', `for x in [${a}, ${b}, ${c}, ${d}]:`, '    if x % 2 == 0:', '        count = count + 1', 'print(count)'], extra: 'count = x' }; },
  stars: (r) => { const n = r(4, 5); return { values: { n }, lines: [`for i in range(1, ${n + 1}):`, '    if i % 3 == 0:', '        print("*")', '    else:', '        print(i)'] }; },
  double: (r) => { const a = r(6, 9); return { values: { a }, lines: ['def double(x):', '    return x * 2', `print(double(${a}))`] }; },
  areas: (r) => { const a = r(2, 3), b = r(4, 5), c = r(6, 7), d = r(8, 9); return { values: { a, b, c, d }, lines: ['def area(a, b):', '    return a * b', `one = area(${a}, ${b})`, `two = area(${c}, ${d})`, 'print(one + two)'] }; },
  most: (r) => { const a = r(2, 4), b = r(7, 9), c = r(5, 6); return { values: { a, b, c }, lines: ['def most(numbers):', '    best = 0', '    for x in numbers:', '        if x > best:', '            best = x', '    return best', `print(most([${a}, ${b}, ${c}]))`] }; },
  row: (r) => { const a = r(3, 4), b = r(5, 6); return { values: { a, b }, lines: ['def row(n):', '    print("*" * n)', `row(${a})`, `row(${b})`, `row(${a})`], extra: 'n = "*"' }; },
  upwards: (r) => { const n = r(3, 4); return { values: { n }, lines: ['def count(n):', '    if n > 0:', '        count(n - 1)', '        print(n)', `count(${n})`] }; },
};

const depthOf = (line: string) => (line.length - line.trimStart().length) / IN;
export const codeOf = (placed: readonly { text: string; depth: number }[]) => placed.map((p) => ' '.repeat(p.depth * IN) + p.text).join('\n');
const printed = (code: string) => { const ran = programOf(code); return ran.steps?.at(-1)?.error ? null : ran.steps ? (ran.steps.at(-1)?.out ?? '').trimEnd() : null; };

export const makeLineTask = (kind: LineKind, random: () => number): LineTask => {
  const { lines, values, extra } = MAKE[kind]((lo, hi) => lo + Math.floor(random() * (hi - lo + 1)));
  const texts = [...lines.map((l) => l.trim()), ...(extra ? [extra] : [])];
  let tiles: Tile[];
  do {
    tiles = texts.map((text, id) => ({ id, text }));
    for (let i = tiles.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [tiles[i], tiles[j]] = [tiles[j], tiles[i]]; }
  } while (tiles.every((t, i) => t.text === texts[i]));
  return { kind, solution: lines, tiles, extra: !!extra, values, wanted: printed(lines.join('\n'))! };
};
export const makeLines = (part: LinePart, seed: string): LineTask[] => { const random = seeded(seed); return LINE_KINDS[part].map((k) => makeLineTask(k, random)); };

/** Where a line goes when it is put under another one: inside it, when that one opens a block. */
export const depthUnder = (above: Placed | undefined) => (above ? Math.min(MOST_DEPTH, above.depth + (above.text.endsWith(':') ? 1 : 0)) : 0);
export const MOST_DEPTH = 3;

/** What is wrong with how the lines stand: what a compiler calls "invalid syntax" has only four causes here. */
export type Slip = 'empty' | 'jump' | 'else' | 'return';
const slipOf = (placed: readonly Placed[]): { line: number; slip: Slip } | null => {
  /** The lines this one stands inside of. */
  const around: Placed[] = [];
  for (const [i, p] of placed.entries()) {
    const above = placed[i - 1];
    if (p.depth > (above ? above.depth + (above.text.endsWith(':') ? 1 : 0) : 0)) return { line: i + 1, slip: 'jump' };
    if (above?.text.endsWith(':') && p.depth <= above.depth) return { line: i, slip: 'empty' };
    const before = around[p.depth];
    around.length = p.depth;
    if (p.text === 'else:' && !before?.text.startsWith('if ')) return { line: i + 1, slip: 'else' };
    if (p.text.startsWith('return') && !around.some((a) => a.text.startsWith('def '))) return { line: i + 1, slip: 'return' };
    around.push(p);
  }
  return placed.at(-1)?.text.endsWith(':') ? { line: placed.length, slip: 'empty' } : null;
};

export type Outcome =
  | { k: 'right' }
  /** Python can't start it, or stops in this line. */
  | { k: 'unread'; line: number; slip?: Slip }
  | { k: 'stopped'; line: number; type: string }
  | { k: 'endless' }
  | { k: 'nothing' } | { k: 'more' | 'fewer'; got: number; want: number } | { k: 'other'; /** The first line of the output that isn't right. */ at: number };
export const tryOut = (placed: readonly Placed[], wanted: string): { outcome: Outcome; out: string } => {
  const slip = slipOf(placed);
  if (slip) return { outcome: { k: 'unread', ...slip }, out: '' };
  const ran = programOf(codeOf(placed));
  if (!ran.steps) return { outcome: ran.reason === 'long' ? { k: 'endless' } : ran.line === undefined ? { k: 'nothing' } : { k: 'unread', line: ran.line }, out: '' };
  const last = ran.steps.at(-1), out = (last?.out ?? '').trimEnd();
  if (last?.error) return { outcome: { k: 'stopped', line: last.line, type: last.error.type }, out };
  if (out === wanted) return { outcome: { k: 'right' }, out };
  if (!out) return { outcome: { k: 'nothing' }, out };
  const got = out.split('\n'), want = wanted.split('\n');
  return { outcome: got.length !== want.length ? { k: got.length > want.length ? 'more' : 'fewer', got: got.length, want: want.length } : { k: 'other', at: got.findIndex((l, i) => l !== want[i]) + 1 }, out };
};

/** The first line that isn't as in our way of writing it comes to its place; what the student put after it stays. */
export const helpOne = (task: LineTask, placed: readonly Placed[]): Placed[] => {
  const want = task.solution.map((l) => ({ text: l.trim(), depth: depthOf(l) }));
  const k = want.findIndex((w, i) => placed[i]?.text !== w.text || placed[i].depth !== w.depth);
  if (k < 0) return placed.slice(0, want.length);
  const start = placed.slice(0, k), used = new Set(start.map((p) => p.id));
  const tile = placed.slice(k).find((p) => p.text === want[k].text) ?? task.tiles.find((t) => t.text === want[k].text && !used.has(t.id))!;
  return [...start, { id: tile.id, text: tile.text, depth: want[k].depth }, ...placed.slice(k).filter((p) => p.id !== tile.id)];
};
