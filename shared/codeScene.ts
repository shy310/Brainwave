/**
 * A "code" scene whose program really runs. The script says where to run to,
 * {run l3}, and what should be true then, {run l3 total=6}; the values on
 * screen come from python.ts, and every claim is compared with them.
 */
import { runPython, type Ran, type Step } from './python.js';

const cache = new Map<string, Ran>();
/** Everything a program does, step by step. Remembered, because the player asks for it at every cue. */
export const programOf = (code: string): Ran => {
  let ran = cache.get(code);
  if (!ran) { ran = runPython(code); if (cache.size > 30) cache.clear(); cache.set(code, ran); }
  return ran;
};

/** How many steps are done once line `to` ("l3") has run next, or the whole program ("end"). null: that line doesn't come again. */
export const runTo = (steps: Step[], from: number, to: string): number | null => {
  if (to === 'end') return steps.length;
  const line = Number(to.slice(1));
  for (let i = from; i < steps.length; i++) if (steps[i].line === line && !steps[i].call) return i + 1;
  return null;
};

const plain = (s: string) => s.trim().replace(/^(["'`])(.*)\1$/s, '$2').replace(/\s+/g, ' ').trim();
/** 6.0 and 6 are different answers to "what does it print", so nothing is rounded or tidied here. */
const same = (a: string, b: string) => plain(a) === plain(b);

/** What `name` is after a step: a variable, "print" (what was printed last, or everything), "error", "return". */
export const valueAt = (step: Step | undefined, name: string): string[] => {
  if (!step) return [];
  if (name === 'print') { const all = step.out.trim(); return [...new Set([all, all.split('\n').at(-1)!])]; }
  if (name === 'error') return [step.error?.type ?? 'none'];
  if (name === 'return') return step.ret === undefined ? [] : [step.ret];
  for (const f of [...step.frames].reverse()) { const v = f.vars.find((x) => x.name === name); if (v) return [v.text]; }
  return [];
};

/** "total=6, i=3" → [["total", "6"], ["i", "3"]] */
export const claimsOf = (text: string): [name: string, value: string][] =>
  text.split(/,\s*(?=[\p{L}_][\p{L}\p{N}_]*\s*=)/u).map((x) => /^\s*([\p{L}_][\p{L}\p{N}_]*)\s*==?\s*(.+)$/su.exec(x)).filter((m) => m !== null).map((m) => [m[1], m[2].trim()]);

const nameIt = (name: string) => (name === 'print' ? 'the last printed line' : name === 'error' ? 'the error' : name === 'return' ? 'what is returned' : `"${name}"`);

/** What is wrong with a claim, or null. */
export const wrongClaim = (step: Step | undefined, [name, value]: [string, string]): string | null => {
  const real = valueAt(step, name);
  if (!real.length) return `${nameIt(name)} has no value yet, not ${value}`;
  return real.some((r) => same(r, value)) ? null : `${nameIt(name)} is ${real[0] || 'empty'}, not ${value}`;
};

/** A question's check, "run l4 total": what is right there, or null when it can't be read. */
export const askedValue = (code: string, from: number, check: string): string[] | null => {
  const m = /^run\s+(?:line\s*|l)?(\d+|end)[\s:,]+([\p{L}_][\p{L}\p{N}_]*)$/iu.exec(check.trim());
  const steps = programOf(code).steps;
  if (!m || !steps) return null;
  const at = runTo(steps, from, /end/i.test(m[1]) ? 'end' : `l${m[1]}`);
  const real = at === null ? [] : valueAt(steps[at - 1], m[2]);
  return real.length ? real : null;
};
export const isAsked = (option: string, real: string[]) => real.some((r) => same(option.replace(/^\$(.*)\$$/, '$1'), r));

/** The lines that come next, to tell the AI where its cue went wrong. */
export const linesAfter = (steps: Step[], from: number) => {
  const next = steps.slice(from, from + 12).map((s) => s.line);
  return next.length ? `the lines that run next are ${next.join(', ')}${steps.length > from + 12 ? ', …' : ''}` : 'the program is already finished';
};
