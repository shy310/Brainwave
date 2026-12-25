import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { useSearchParams } from 'react-router';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Check, Play, RotateCcw, X } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { useHideTabBar } from '@/app/chrome';
import { cn } from '@/lib/cn';
import { play } from '@/lib/sound';
import { Button } from '@/ui/Button';
import { LiveWave } from '@/ui/LiveWave';
import { RichInline } from '@/ui/Rich';
import { Segmented } from '@/ui/Segmented';
import { Listing, StepText } from '@/features/tutor/CodeSteps';
import { CODE_TEXTS } from '@/features/tutor/codeTexts';
import { track } from '@/features/stats/activity';
import { programOf } from '@shared/codeScene';
import { LINE_PARTS, LINE_ROUNDS, MOST_DEPTH, codeOf, depthUnder, helpOne, makeLines, makeLineTask, tryOut, type LinePart, type LineTask, type Outcome, type Placed, type Tile } from '@shared/lines';
import { GameHead } from './GameHead';
import { LINES_TEXTS, type LinesTexts } from './linesTexts';
import { showAfter } from './showAfter';

const paper = 'rounded-[var(--radius-card)] bg-surface shadow-[var(--shadow-soft)]';

/** Lines in order: a program was cut into its lines. Put it back, and it really runs. Nothing to type, and nobody is timed. */
export default function LinesPage() {
  const { t, locale } = useI18n();
  const tx = LINES_TEXTS[locale];
  useHideTabBar();
  const [params] = useSearchParams();
  const [part, setPart] = useState<LinePart>(() => LINE_PARTS.find((p) => p === params.get('part')) ?? 'order');
  const [round, setRound] = useState(() => Math.floor(Math.random() * 1e6));
  const go = (p: LinePart) => { setPart(p); setRound((r) => r + 1); };
  return (
    <div className="mx-auto max-w-4xl space-y-4 short:space-y-3">
      <GameHead name={t.game.lines.name} />
      <Segmented<LinePart> fill even={false} label={tx.part} value={part} onChange={go} options={LINE_PARTS.map((p) => ({ value: p, label: tx.parts[p] }))} />
      <Round key={`${part}${round}`} part={part} seed={`${part}${round}`} tx={tx} go={go} />
    </div>
  );
}

const Round = ({ part, seed, tx, go }: { part: LinePart; seed: string; tx: LinesTexts; go: (p: LinePart) => void }) => {
  /** A program that didn't run the first time comes once more after the five, with other numbers. */
  const [tasks, setTasks] = useState(() => makeLines(part, seed));
  const [at, setAt] = useState(0);
  const [first, setFirst] = useState(0);
  const title = useRef<HTMLHeadingElement>(null);
  const over = at >= tasks.length;
  useEffect(() => { if (over) title.current?.focus({ preventScroll: true }); }, [over]);
  const next = () => { if (at + 1 === tasks.length) { play('done'); track({ quizzes: 1 }); } setAt(at + 1); };
  const seen = (right: boolean) => {
    if (at >= LINE_ROUNDS) return;
    if (right) setFirst((n) => n + 1); else setTasks((all) => [...all, makeLineTask(all[at].kind, Math.random)]);
  };
  if (!over) return <Puzzle key={at} task={tasks[at]} at={at} last={at + 1 === tasks.length} tx={tx} onSeen={seen} onNext={next} />;
  const after = LINE_PARTS[(LINE_PARTS.indexOf(part) + 1) % LINE_PARTS.length];
  return (
    <section className={cn(paper, 'mx-auto max-w-2xl animate-fade-in space-y-4 p-5 text-center')}>
      <LiveWave expression={first === LINE_ROUNDS ? 'starry' : 'happy'} size={96} className="mx-auto" />
      <h2 ref={title} tabIndex={-1} className="font-display text-2xl font-bold outline-none">{tx.done(first, LINE_ROUNDS)}</h2>
      <p className="mx-auto max-w-prose text-lg text-muted"><RichInline text={tx.doneBody[part]} /></p>
      <div className="mx-auto flex max-w-md flex-col gap-2">
        <Button size="xl" onClick={() => go(after)}>{tx.then[part]}</Button>
        <Button size="lg" variant="secondary" icon={<RotateCcw className="size-4" />} onClick={() => go(part)}>{tx.again}</Button>
      </div>
    </section>
  );
};

const Output = ({ label, text, bad, none, id }: { label: string; text: string; bad?: number; none: string; id: string }) => (
  <div className="min-w-0">
    <p className="text-sm text-muted">{label}</p>
    <pre dir="ltr" data-testid={id} className="mt-1 w-fit min-w-16 max-w-full overflow-x-auto rounded-xl bg-surface-2 px-3 py-1.5 font-mono text-[0.9375rem] leading-6 rtl:ms-0">
      {text ? text.split('\n').slice(0, 8).map((l, i) => <code key={i} className={cn('block', bad === i + 1 && '-mx-1 rounded bg-coral-600 px-1 text-white')}>{l}</code>) : <span dir="auto" className="font-sans text-muted">{none}</span>}
      {text.split('\n').length > 8 && <span aria-hidden="true">…</span>}
    </pre>
  </div>
);

const Puzzle = ({ task, at, last, tx, onSeen, onNext }: { task: LineTask; at: number; last: boolean; tx: LinesTexts; onSeen: (first: boolean) => void; onNext: () => void }) => {
  const { locale } = useI18n();
  const code = CODE_TEXTS[locale];
  const [placed, setPlaced] = useState<Placed[]>([]);
  /** The marked line: the tools move it, and the next line comes under it. */
  const [mark, setMark] = useState<number | null>(null);
  const [tried, setTried] = useState<{ outcome: Outcome; out: string } | null>(null);
  const [misses, setMisses] = useState(0);
  const [watch, setWatch] = useState<number | null>(null);
  const top = useRef<HTMLDivElement>(null), onward = useRef<HTMLButtonElement>(null), said = useRef<HTMLDivElement>(null), list = useRef<HTMLOListElement>(null), title = useRef<HTMLHeadingElement>(null);
  const wants = useRef<string | null>(null);
  const over = tried?.outcome.k === 'right';
  const pile = task.tiles.filter((t) => !placed.some((p) => p.id === t.id));
  const at0 = placed.findIndex((p) => p.id === mark), marked = placed[at0];

  useEffect(() => { if (at) title.current?.focus({ preventScroll: true }); }, [at]);
  useEffect(() => { if (over) showAfter(top.current, onward.current); }, [over]);
  // The keyboard goes on where the finger would: with the next line of the pile, or with the line that moved.
  useEffect(() => {
    if (!wants.current) return;
    (document.querySelector<HTMLElement>(wants.current) ?? document.querySelector<HTMLElement>('[data-run]'))?.focus({ preventScroll: true });
    wants.current = null;
  });
  const change = (next: Placed[], on: number | null) => { setPlaced(next); setMark(on); setTried(null); setWatch(null); };
  const put = (tile: Tile) => {
    const where = at0 < 0 ? placed.length : at0 + 1;
    play('turn');
    const i = pile.indexOf(tile), after = pile[i + 1] ?? pile[i - 1];
    wants.current = after ? `[data-tile="${after.id}"]` : '[data-run]';
    change([...placed.slice(0, where), { ...tile, depth: depthUnder(placed[where - 1]) }, ...placed.slice(where)], tile.id);
  };
  const shift = (by: number) => { const to = at0 + by; if (!marked || to < 0 || to >= placed.length) return; const all = [...placed]; [all[at0], all[to]] = [all[to], all[at0]]; change(all, marked.id); };
  const push = (by: number) => { if (!marked) return; const depth = marked.depth + by; if (depth < 0 || depth > MOST_DEPTH) return; change(placed.map((p) => (p === marked ? { ...p, depth } : p)), marked.id); };
  const take = () => { if (!marked) return; const on = placed[at0 - 1] ?? placed[at0 + 1]; wants.current = `[data-tile="${marked.id}"]`; change(placed.filter((p) => p !== marked), on?.id ?? null); };
  const keys = (e: KeyboardEvent) => {
    const move = { ArrowUp: () => shift(-1), ArrowDown: () => shift(1), ArrowRight: () => push(1), ArrowLeft: () => push(-1), Delete: take, Backspace: take }[e.key];
    if (!move || !marked) return;
    e.preventDefault(); wants.current = `[data-line="${marked.id}"]`; move();
  };
  const run = () => {
    const r = tryOut(placed, task.wanted), good = r.outcome.k === 'right';
    play(good ? 'right' : 'wrong');
    if (!misses) onSeen(good);
    if (!good) setMisses(misses + 1);
    setTried(r); setWatch(null); setMark(null);
    if (!good) requestAnimationFrame(() => said.current?.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));
  };
  const help = () => { change(helpOne(task, placed), null); wants.current = '[data-run]'; };

  const o = tried?.outcome;
  const line = o && 'line' in o ? o.line : undefined;
  const told: ReactNode = !o || o.k === 'right' ? null
    : o.k === 'unread' ? <>{code.unreadable(o.line)} <StepText text={o.slip ? tx.slips[o.slip] : code.other} /></>
    : o.k === 'stopped' ? <>{code.stopped(o.line)} <StepText text={code.errors[o.type] ?? code.errors.other} /></>
    : o.k === 'endless' ? code.long
    : o.k === 'nothing' ? <StepText text={tx.silent} />
    : <StepText text={o.k === 'more' ? tx.more(o.got, o.want) : o.k === 'fewer' ? tx.fewer(o.got, o.want) : tx.other('at' in o ? o.at : 1)} />;
  const steps = useMemo(() => (tried ? programOf(codeOf(placed)).steps : undefined), [tried]);
  const text = tx.tasks[task.kind].replace(/\{(\w+)\}/g, (_, k: string) => String(task.values[k]));
  const other = over && codeOf(placed) !== task.solution.join('\n');
  const tool = (label: string, icon: ReactNode, on: () => void, off: boolean, id: string) => (
    <button key={id} type="button" data-tool={id} aria-label={label} title={label} aria-disabled={off || undefined} onClick={() => { if (!off) on(); }}
      className={cn('flex size-11 items-center justify-center rounded-xl bg-white/12 text-white', off ? 'opacity-35' : 'hover:bg-white/22')}>{icon}</button>
  );

  return (
    <section className="space-y-3">
      <div ref={top} className={cn(paper, 'flex flex-wrap items-start justify-between gap-x-6 gap-y-3 p-4')}>
        <div className="min-w-0 flex-1 basis-40">
          <p className="text-sm text-muted">{at < LINE_ROUNDS ? tx.step(at + 1, LINE_ROUNDS) : tx.again1}</p>
          <h2 ref={title} tabIndex={-1} data-testid="task" data-kind={task.kind} className="mt-1 text-pretty text-lg font-semibold leading-snug outline-none sm:text-xl"><StepText text={text} /></h2>
        </div>
        <Output id="wanted" label={tx.wanted} text={task.wanted} none={tx.nothing} />
      </div>

      {watch !== null && steps ? (
        <div className={cn(paper, 'animate-fade-in overflow-hidden')} data-testid="watch">
          <Listing tx={code} lines={codeOf(placed).split('\n')} steps={steps} at={watch} next={steps[watch]?.line} asking={false} />
          <div className="space-y-3 p-4">
            <div className="min-h-14"><StepText.Block tx={code} steps={steps} at={watch} lines={codeOf(placed).split('\n')} /></div>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" disabled={!watch} onClick={() => setWatch(watch - 1)}>{tx.prev}</Button>
              <Button disabled={watch >= steps.length} onClick={() => setWatch(watch + 1)}>{tx.next}</Button>
              <Button variant="ghost" className="ms-auto" onClick={() => { setWatch(null); wants.current = '[data-watch]'; }}>{tx.close}</Button>
            </div>
          </div>
        </div>
      ) : (
        <div className={cn('grid grid-cols-1 items-start gap-3', !over && 'md:grid-cols-2')}>
          <div className="rounded-[var(--radius-card)] bg-brand-950 p-3 text-white">
            <h3 className="px-1 text-sm text-white/75">{tx.program}</h3>
            <ol ref={list} dir="ltr" onKeyDown={over ? undefined : keys} className="mt-1.5 space-y-1 font-mono text-[0.9375rem]" data-testid="program-lines">
              {placed.map((p, i) => {
                const on = p.id === mark, wrong = line === i + 1;
                return (
                  <li key={p.id} className="flex">
                    <button type="button" data-line={p.id} data-depth={p.depth} aria-pressed={over ? undefined : on} disabled={over} aria-label={tx.placed(p.text, i + 1, p.depth)} onClick={() => setMark(on ? null : p.id)}
                      className={cn('relative min-h-10 w-full rounded-lg py-1.5 pe-2 text-start transition-[padding,background-color] duration-200 [overflow-wrap:anywhere]', wrong ? 'bg-coral-600' : on ? 'bg-brand-600' : 'bg-white/10', !over && !on && !wrong && 'hover:bg-white/18')}
                      style={{ paddingInlineStart: `${0.75 + p.depth * 1.5}rem` }}>
                      {Array.from({ length: p.depth }, (_, k) => <span key={k} aria-hidden="true" className="absolute inset-y-1 w-0.5 rounded bg-white/30" style={{ left: `${0.9 + k * 1.5}rem` }} />)}
                      {p.text}
                    </button>
                  </li>
                );
              })}
              {!placed.length && <li dir="auto" className="flex min-h-10 items-center rounded-lg border-2 border-dashed border-white/35 px-3 font-sans text-white/80">{tx.empty}</li>}
            </ol>
            {!over && placed.length > 0 && (marked ? (
              <div role="group" aria-label={tx.tools} dir="ltr" className="mt-2.5 flex justify-between gap-1.5">
                {tool(tx.out, <ArrowLeft className="size-5" />, () => push(-1), marked.depth === 0, 'out')}
                {tool(tx.into, <ArrowRight className="size-5" />, () => push(1), marked.depth === MOST_DEPTH, 'in')}
                {tool(tx.up, <ArrowUp className="size-5" />, () => shift(-1), at0 === 0, 'up')}
                {tool(tx.down, <ArrowDown className="size-5" />, () => shift(1), at0 === placed.length - 1, 'down')}
                {tool(tx.back, <X className="size-5" />, take, false, 'back')}
              </div>
            ) : <p className="mt-2.5 flex min-h-11 items-center px-1 text-sm text-white/75">{tx.mark}</p>)}
          </div>

          {!over && (
            <div className="space-y-2">
              <h3 className="px-1 text-sm text-muted">{at === 0 && !placed.length ? tx.how : tx.pile}{task.extra && ` ${tx.extra}`}</h3>
              {pile.length ? (
                <ul dir="ltr" className="space-y-1.5 font-mono text-[0.9375rem]">
                  {pile.map((t) => <li key={t.id}><button type="button" data-tile={t.id} onClick={() => put(t)} className={cn(paper, 'pressable min-h-11 w-full px-3 py-2 text-start ring-2 ring-transparent [overflow-wrap:anywhere] hover:ring-brand-500')}>{t.text}</button></li>)}
                </ul>
              ) : <p className="px-1 text-muted">{tx.noneLeft}</p>}
              <Button size="lg" data-run className="w-full" disabled={!placed.length} icon={<Play className="size-5" weight="fill" />} onClick={run}>{tx.run}</Button>
            </div>
          )}
        </div>
      )}

      <div role="status" ref={said}>
        {o && o.k !== 'right' && watch === null && (
          <div key={misses} className={cn(paper, 'animate-fade-in space-y-3 p-4')} data-testid="told-why">
            {o.k !== 'unread' && o.k !== 'endless' && <Output id="got" label={tx.got} text={tried!.out} bad={o.k === 'other' ? o.at : undefined} none={tx.nothing} />}
            {told && <p className="text-lg">{told}</p>}
            <div className="flex flex-wrap gap-2">
              {steps && <Button data-watch variant="secondary" onClick={() => setWatch(0)}>{tx.watch}</Button>}
              {misses > 1 && <Button variant="ghost" onClick={help}>{tx.help}</Button>}
            </div>
          </div>
        )}
        {over && (
          <div className={cn(paper, 'animate-fade-in space-y-1 p-4')}>
            <p className="flex items-center gap-3 font-display text-xl font-bold"><span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white"><Check className="size-5" weight="bold" aria-hidden="true" /></span>{tx.right}</p>
            {other && <p className="text-muted">{tx.anyOrder}</p>}
          </div>
        )}
      </div>
      {over && <Button ref={onward} size="xl" className="w-full" onClick={onNext}>{last ? tx.result : tx.onward}<ArrowRight className="size-5 rtl:-scale-x-100" aria-hidden="true" /></Button>}
    </section>
  );
};
