import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useT } from '@/i18n';
import { cn } from '@/lib/cn';
import { reducedMotion } from '@/ui/motion';
import type { Shown, Step } from '@shared/python';

/** The longest value shown whole; a longer one gets "…". */
const WIDEST = 26;
const short = (s: string, max = WIDEST) => (Array.from(s).length > max ? `${Array.from(s).slice(0, max - 1).join('')}…` : s);
/** With many functions running, the program itself and the newest ones are shown. */
const FRAMES = 4;

/** Walks through the steps in between when a cue runs several lines at once; back, or without motion, it is there at once. */
export const useWalk = (target: number): number => {
  const [at, setAt] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    if (from.current === target) return;
    const start = from.current;
    if (target < start || reducedMotion()) { from.current = target; setAt(target); return; }
    const wait = Math.min(480, 2600 / (target - start));
    const timer = setInterval(() => {
      from.current++;
      setAt(from.current);
      if (from.current >= target) clearInterval(timer);
    }, wait);
    from.current++;
    setAt(from.current);
    if (from.current >= target) clearInterval(timer);
    return () => clearInterval(timer);
  }, [target]);
  return at;
};

const width = (v: Shown) => v.name.length + 2 + (v.cells?.length ? Math.min(WIDEST, v.cells.reduce((n, c) => n + c.length + 1.6, 0)) : Math.min(WIDEST, v.text.length) + 4);
/** How many rows these take side by side, on a box this wide. */
const packed = (widths: number[], box: number) => { let rows = 1, left = box; for (const w of widths) { if (left < w && left < box) { rows++; left = box; } left -= w + 2; } return rows; };
/** Room for the fullest moment of the program, so nothing jumps while it runs: beside the code (a wide stage), or under it. */
export const roomFor = (steps: Step[], box: number): CSSProperties => {
  const most = (rows: (f: Step['frames'][number]) => number) => Math.min(9, Math.max(1, ...steps.map((s) => s.frames.slice(-FRAMES).reduce((n, f) => n + rows(f), 0))));
  const lines = Math.min(4, (steps.at(-1)?.out ?? '').split('\n').filter((x, i, all) => x || i < all.length - 1).length);
  return {
    '--rows': most((f) => (f.vars.length || f.name ? packed([...(f.name ? [f.name.length] : []), ...f.vars.map(width)], box) : 0)),
    '--rows-wide': most((f) => (f.name ? packed([f.name.length, ...f.vars.map(width)], 30) : f.vars.length)),
    '--wide': `${Math.min(34, Math.max(11, ...steps.flatMap((s) => s.frames.flatMap((f) => (f.name ? [Math.min(30, f.vars.reduce((n, v) => n + width(v) + 2, f.name.length + 2))] : f.vars.map(width))))))}ch`,
    '--lines': lines,
  } as CSSProperties;
};

const Cells = ({ v, old }: { v: Shown; old?: Shown }) => {
  let left = WIDEST;
  const cells = v.cells!.map((c) => { left -= c.length + 1.6; return left > 0 || v.cells!.length === 1 ? short(c, 14) : null; }), more = cells.includes(null);
  return (
    <span className="inline-flex flex-wrap items-center gap-[0.2em]">
      <span className="text-white/60">{v.brackets![0]}</span>
      {cells.map((c, i) => c !== null && <span key={i} className={cn('rounded-md px-[0.4em] transition-colors duration-300', old?.cells && old.cells[i] !== v.cells![i] ? 'bg-accent-400 text-brand-950' : 'bg-white/14')}>{c}</span>)}
      {more && <span>…</span>}
      <span className="text-white/60">{v.brackets![1]}</span>
    </span>
  );
};

/** What every variable holds, the function that is running, and what was printed. */
export const Memory = ({ steps, at, box }: { steps: Step[]; at: number; /** How many characters fit under the code. */ box: number }) => {
  const t = useT().videos.program;
  const now = steps[at - 1], before = steps[at - 2];
  const room = useMemo(() => roomFor(steps, box), [steps, box]);
  const frames = now?.frames ?? [];
  const hidden = Math.max(0, frames.length - FRAMES);
  const out = (now?.out ?? '').replace(/\n$/, '').split('\n').slice(-4);
  return (
    <div className="flex w-0 min-w-full flex-col gap-[0.4em] font-mono leading-[1.5] @2xl:w-auto @2xl:min-w-(--wide) @2xl:gap-[0.6em]" style={room}>
      <div className="flex min-h-[calc(var(--rows)*1.85em)] flex-col gap-[0.35em] @2xl:min-h-[calc(var(--rows-wide)*1.85em)]" data-testid="variables">
        {!frames.some((f) => f.vars.length || f.name) && <p className="w-fit font-sans text-white/70" dir="auto">{t.empty}</p>}
        {frames.map((f, k) => {
          if (k > 0 && k <= hidden) return k === 1 ? <p key={k} className="text-white/70" dir="ltr">… +{hidden}</p> : null;
          // The same function call as a moment ago; a new one starts with an empty table.
          const then = before?.frames[k]?.name === f.name && !(now.call && k === frames.length - 1) ? before.frames[k].vars : undefined;
          const top = k === frames.length - 1;
          return (
            <div key={k} className={cn('flex flex-wrap gap-x-[1.2em] gap-y-[0.35em]', k === 0 && '@2xl:flex-col', k > 0 && 'animate-fade-in rounded-lg border-s-2 ps-[0.6em]', k > 0 && (top ? 'border-accent-400' : 'border-white/30'))}>
              {f.name && <p className={cn(!top && 'text-white/70')}>{short(f.name, 30)}</p>}
              {f.vars.map((v) => {
                const old = then?.find((x) => x.name === v.name), changed = before && old?.text !== v.text;
                return (
                  <p key={v.name} className="flex items-baseline gap-[0.5em]" data-changed={changed || undefined}>
                    <span className="text-brand-200">{short(v.name, 14)}</span>
                    {v.same ? <span className="font-sans text-white/80" dir="auto">{t.same(v.same)}</span> : v.cells ? <Cells v={v} old={changed ? old ?? { ...v, cells: [] } : undefined} /> : (
                      <>
                        {changed && old && !old.cells && <span className="whitespace-pre text-white/70">{short(old.text, 12)} →</span>}
                        <span className={cn('whitespace-pre rounded-md px-[0.4em] transition-colors duration-300', changed ? 'bg-accent-400 text-brand-950' : 'bg-white/14')}>{short(v.text)}</span>
                      </>
                    )}
                  </p>
                );
              })}
            </div>
          );
        })}
      </div>
      {Boolean(steps.at(-1)?.out) && (
        <div className="flex min-h-[calc(var(--lines)*1.5em+0.4em)] gap-[0.8em] border-t border-white/20 pt-[0.4em] @2xl:min-h-[calc(var(--lines)*1.5em+2em)] @2xl:flex-col @2xl:gap-0">
          <p className="w-fit shrink-0 font-sans text-white/70" dir="auto">{t.printed}</p>
          <pre className="font-mono" data-testid="printed">{now?.out ? out.map((x, i) => <span key={i} className={cn('block', now.printed && i === out.length - 1 && 'text-accent-300')}>{short(x, 30) || ' '}</span>) : null}</pre>
        </div>
      )}
    </div>
  );
};

/** What the line that just ran decided, gave back, or broke on. */
export const Verdict = ({ step, loop }: { step: Step; loop: boolean }) => {
  const t = useT().videos.program;
  const pill = 'ms-[0.6em] rounded-md px-[0.4em]';
  if (step.error) return <span className={cn(pill, 'bg-coral-600 text-white')}>{step.error.type}</span>;
  if (step.ret !== undefined) return <span className={cn(pill, 'bg-white/20')}>→ {short(step.ret, 14)}</span>;
  if (step.test === undefined || (loop && step.test)) return null;
  return <span className={cn(pill, step.test ? 'bg-accent-400 text-brand-950' : 'bg-white/20', loop && 'font-sans')} dir={loop ? 'auto' : undefined}>{loop ? t.loopOver : step.test ? 'True' : 'False'}</span>;
};

/** The same in words, for people who listen to the page. */
export const StepInWords = ({ step }: { step?: Step }) => {
  const t = useT().videos.program;
  if (!step) return null;
  const vars = step.frames.at(-1)!.vars.map((v) => `${v.name} = ${v.text}`);
  return <p className="sr-only">{[t.line(step.line), ...vars, step.out && `${t.printed}: ${step.out.trim()}`, step.error && `${step.error.type}: ${step.error.message}`].filter(Boolean).join('. ')}</p>;
};
