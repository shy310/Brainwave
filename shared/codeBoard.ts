/**
 * A student's own Python, one step at a time: what to say about a step, and
 * what to ask before it. Everything comes from running the program (python.ts).
 */
import type { Shown, Step } from './python.js';

export interface Change { name: string; old?: string; now: string; same?: string }
/** One thing that happened in a step; the page puts it into words. */
export type Said =
  | { k: 'call'; name: string } | { k: 'back'; name: string; value: string }
  | { k: 'round'; changes: Change[] } | { k: 'over' } | { k: 'test'; yes: boolean }
  | { k: 'set'; change: Change } /** A line gave it the value it already had. */ | { k: 'keeps'; name: string; value: string } | { k: 'print'; text: string }
  | { k: 'error'; type: string; message: string } | { k: 'nothing' };

/** `b = a` when both are 2 already: nothing looks different, but the line did do something. */
const kept = (s: Step, line: string): Change | null => {
  if (s.test !== undefined || s.ret !== undefined || s.call || s.error) return null;
  const name = /^([\p{L}_][\p{L}\p{N}_]*)\s*(?:[-+*/%]|\/\/|\*\*)?=(?!=)/u.exec(line)?.[1], v = name && s.frames.at(-1)?.vars.find((x) => x.name === name);
  return v ? { name: v.name, now: v.text } : null;
};

/** The variables whose value is different after step `i`. A list with two names counts once. */
export const changesAt = (steps: Step[], i: number): Change[] => {
  const now = steps[i], before = steps[i - 1], out: Change[] = [];
  now.frames.forEach((f, k) => {
    const then: Shown[] | undefined = before?.frames[k]?.name === f.name ? before.frames[k].vars : undefined;
    for (const v of f.vars) {
      const old = then?.find((x) => x.name === v.name);
      if (old?.text === v.text && old.same === v.same) continue;
      if (old && v.same && old.same === v.same) continue;
      // The other name got a new value, so this one only stopped being "the same".
      if (old?.text === v.text && old.same && !v.same) continue;
      out.push({ name: v.name, ...(old && { old: old.text }), now: v.text, ...(v.same && { same: v.same }) });
    }
  });
  return out;
};

const code = (lines: string[], step: Step) => (lines[step.line - 1] ?? '').trim();
const isFor = (line: string) => /^for\b/.test(line);
const bare = (label: string) => label.replace(/\(.*$/s, '');

export const tell = (steps: Step[], i: number, lines: string[]): Said[] => {
  const s = steps[i];
  if (s.error) return [{ k: 'error', ...s.error }];
  if (s.call) return [{ k: 'call', name: s.frames.at(-1)!.name }];
  const said: Said[] = [], changes = changesAt(steps, i);
  if (s.test !== undefined) said.push(isFor(code(lines, s)) ? (s.test ? { k: 'round', changes } : { k: 'over' }) : { k: 'test', yes: s.test });
  else said.push(...changes.slice(0, 3).map((change) => ({ k: 'set' as const, change })));
  const same = changes.length ? null : kept(s, code(lines, s));
  if (same) said.push({ k: 'keeps', name: same.name, value: same.now });
  if (s.printed.trim()) said.push({ k: 'print', text: s.printed.replace(/\n$/, '') });
  if (s.ret !== undefined) said.push({ k: 'back', name: bare(s.frames.at(-1)!.name), value: s.ret });
  return said.length ? said : [{ k: 'nothing' }];
};

/** A question about the step that comes next. */
export type Guess =
  | { ask: 'value'; name: string; right: string } | { ask: 'print'; right: string } | { ask: 'back'; right: string }
  | { ask: 'test'; what: string; right: boolean }
  /** What the loop's variable is next. null: the loop is over. */
  | { ask: 'round'; name: string; right: string | null };

/** Long answers are no fun to type, least of all on a phone. */
const TYPED = 24;
/** Nothing to work out: a number or a text as it stands. */
const LITERAL = /^(?:-?[\d._]+|(['"])(?:(?!\1).)*\1|True|False|None|\[\s*\]|\{\s*\})$/;
/** Also a list of such things: `[1, 2]`, `{"a": 1}`. */
const literal = (s: string) => LITERAL.test(s) || (/^[[({]/.test(s) && /^[[\](){}\s\d.,:-]*$/.test(s.replace(/(['"])(?:(?!\1).)*\1/g, '')));
const noComment = (line: string) => line.replace(/\s+#(?:(?!["']).)*$/, '');

const question = (steps: Step[], i: number, lines: string[]): Guess | null => {
  const s = steps[i], line = noComment(code(lines, s));
  if (s.error || s.call || /\binput\s*\(/.test(line)) return null;
  const changes = changesAt(steps, i);
  if (s.test !== undefined) {
    if (!isFor(line)) { const what = /^(?:while|elif|if)\b\s*(.+?)\s*:(?=[^:]*$)/.exec(line)?.[1] ?? ''; return !what || what.length > 40 || literal(what) ? null : { ask: 'test', what, right: s.test }; }
    const name = /^for\s+([\p{L}_][\p{L}\p{N}_]*)\s+in\b/u.exec(line)?.[1];
    if (!name) return null;
    const now = s.frames.at(-1)!.vars.find((v) => v.name === name)?.text ?? '';
    return s.test && now.length > TYPED ? null : { ask: 'round', name, right: s.test ? now : null };
  }
  if (s.ret !== undefined) return literal(line.replace(/^return\s*/, '')) || line === 'return' || s.ret.length > TYPED ? null : { ask: 'back', right: s.ret };
  if (s.printed.trim()) {
    const text = s.printed.trim(), inside = /^print\s*\((.*)\)$/s.exec(line)?.[1].trim();
    return inside === undefined || literal(inside) || text.includes('\n') || text.length > TYPED ? null : { ask: 'print', right: text };
  }
  const change = changes.length ? changes[0] : kept(s, line);
  if (!change || changes.length > 1 || change.now.length > TYPED) return null;
  const given = /^[\p{L}_][\p{L}\p{N}_]*\s*=\s*(.+)$/su.exec(line)?.[1].trim();
  return given && literal(given) ? null : { ask: 'value', name: change.name, right: change.now };
};

/**
 * What to ask before each step (by index). A line that runs again and again is
 * asked about when it's new and at its last time, not every time.
 */
export const guessesFor = (steps: Step[], lines: string[]): Map<number, Guess> => {
  const byLine = new Map<number, [number, Guess][]>();
  steps.forEach((s, i) => { const q = question(steps, i, lines); if (q) byLine.set(s.line, [...(byLine.get(s.line) ?? []), [i, q]]); });
  return new Map([...byLine.values()].flatMap((all) => (all.length <= 4 ? all : [...all.slice(0, 2), all.at(-1)!])).sort((a, b) => a[0] - b[0]));
};

const LATIN = (s: string) => s.replace(/[٠-٩۰-۹]/g, (d) => String(d.charCodeAt(0) & 15));
/** Quotes and spaces don't matter; 6 and 6.0 do, because Python tells them apart. */
const tidy = (s: string) => LATIN(s).trim().replace(/["“”„״‘’׳`]/g, "'").replace(/^'(.*)'$/s, '$1').replace(/\s+/g, '').replace(/[−–]/g, '-');
export type Verdict = 'right' | 'nearly' | 'wrong';
/** `nearly`: the right number, but not how Python writes it (6 instead of 6.0). */
export const judge = (g: Guess, answer: string | boolean | null): Verdict => {
  if (g.ask === 'test' || answer === null || typeof answer === 'boolean' || g.right === null) return answer === g.right ? 'right' : 'wrong';
  const a = tidy(answer), b = tidy(g.right);
  if (a === b) return 'right';
  return a !== '' && /^-?[\d.]+$/.test(a) && /^-?[\d.]+$/.test(b) && Number(a.replace(',', '.')) === Number(b) ? 'nearly' : 'wrong';
};

/** Little programs that show what beginners stumble over. */
export const SAMPLES = {
  swap: 'a = 1\nb = 2\na = b\nb = a\nprint(a, b)',
  adding: 'total = 0\nfor n in [4, 7, 2]:\n    if n > 3:\n        total += n\nprint(total)',
  twoNames: 'a = [1, 2]\nb = a\nb.append(3)\nprint(a)',
  giveBack: 'def double(x):\n    print(x * 2)\n\ny = double(5)\nprint(y)',
  typed: 'age = input("Age: ")\nprint(age * 2)',
  downToOne: 'n = 10\nrounds = 0\nwhile n > 1:\n    if n % 2 == 0:\n        n = n // 2\n    else:\n        n = 3 * n + 1\n    rounds += 1\nprint(rounds)',
  itself: 'def digits(n):\n    if n < 10:\n        return 1\n    return 1 + digits(n // 10)\n\nprint(digits(705))',
  broken: 'names = ["Ada", "Lin", "Sam"]\ni = 0\nwhile i <= len(names):\n    print(names[i])\n    i += 1',
} as const;
export type SampleId = keyof typeof SAMPLES;
