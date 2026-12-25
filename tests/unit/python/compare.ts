import { runPython, type Step } from '../../../shared/python';

export interface Case {
  code: string; syntax?: string; endless?: boolean; out: string; error: [string, string, number] | null; skip: number[]; loose: boolean;
  calls: { name: string; args?: Record<string, string>; steps: [number, Record<string, string>][]; ret: string | null; failed?: boolean }[];
}

const sorted = (o: Record<string, string> = {}) => JSON.stringify(Object.entries(o).sort());
const names = (s: Step) => Object.fromEntries(s.frames.at(-1)!.vars.map((v) => [v.name, v.text]));

/** What differs from the real Python; '' when nothing does, null when the reader refuses the program. */
export const differs = (c: Case): string | null => {
  const run = runPython(c.code);
  if (run.why !== undefined) return null;
  if (c.syntax) return `Python doesn't accept this: ${c.syntax}`;
  if (c.endless) return 'Python never ends here';
  const last = run.steps.at(-1)!;
  if (last.out !== c.out) return `printed ${JSON.stringify(last.out)}, not ${JSON.stringify(c.out)}`;
  const error = last.error ? [last.error.type, last.error.message, last.line] : null;
  if (JSON.stringify(error) !== JSON.stringify(c.error)) return `error ${JSON.stringify(error)}, not ${JSON.stringify(c.error)}`;
  // Every function call on its own: which lines ran, and what the variables were after each.
  const calls: { args?: Record<string, string>; steps: [number, Record<string, string>][] }[] = [{ steps: [] }], open = [0];
  for (const s of run.steps) {
    if (s.call) { calls.push({ args: names(s), steps: [] }); open.length = s.frames.length - 1; open.push(calls.length - 1); continue; }
    open.length = s.frames.length;
    if (!s.error && !c.skip.includes(s.line)) calls[open.at(-1)!].steps.push([s.line, names(s)]);
  }
  if (c.loose) return error || sorted(calls[0].steps.at(-1)?.[1]) === sorted(c.calls[0].steps.at(-1)?.[1]) ? '' : `ends with ${sorted(calls[0].steps.at(-1)?.[1])}`;
  if (calls.length !== c.calls.length) return `${calls.length} calls, not ${c.calls.length}`;
  for (const [i, call] of calls.entries()) {
    const real = c.calls[i], steps = real.failed ? real.steps.slice(0, -1) : real.steps;
    if (sorted(call.args) !== sorted(real.args)) return `call ${i} got ${sorted(call.args)}, not ${sorted(real.args)}`;
    if (call.steps.length !== steps.length) return `call ${i}: lines ${call.steps.map((s) => s[0]).join(' ')}, not ${steps.map((s) => s[0]).join(' ')}`;
    for (const [k, [line, vars]] of call.steps.entries()) if (line !== steps[k][0] || sorted(vars) !== sorted(steps[k][1])) return `call ${i}, step ${k}: line ${line} ${sorted(vars)}, not line ${steps[k][0]} ${sorted(steps[k][1])}`;
  }
  return '';
};
