import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { Link, useSearchParams } from 'react-router';
import { ArrowRight, Check, RotateCcw, X } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { useHideTabBar } from '@/app/chrome';
import { cn } from '@/lib/cn';
import { play } from '@/lib/sound';
import { Button } from '@/ui/Button';
import { linkButton } from '@/ui/linkButton';
import { LiveWave } from '@/ui/LiveWave';
import { reducedMotion } from '@/ui/motion';
import { BackLink } from '@/ui/PageHeader';
import { Segmented } from '@/ui/Segmented';
import { useAuth } from '@/features/auth/AuthProvider';
import { track } from '@/features/stats/activity';
import { gradeBand } from '@shared/grades';
import { ENDS, LINE_PARTS, LINE_ROUNDS, cutsOf, inline, lineRound, markOf, missOf, otherNames, stepsTo, valueOf, written, type LineMark, type LineNumber, type LinePart } from '@shared/line';
import { LINE_TEXTS, type LineTexts } from './lineTexts';
import { showAfter } from './showAfter';

const card = 'rounded-[var(--radius-card)] bg-surface p-4 shadow-[var(--shadow-soft)] sm:p-5';
/** Room at both ends of the line, so Wave fits at 0 too. */
const EDGE = 8;
const place = (part: LinePart, v: number) => { const [lo, hi] = ENDS[part]; return EDGE + ((v - lo) / (hi - lo)) * (100 - 2 * EDGE); };
const wholes = (part: LinePart) => { const [lo, hi] = ENDS[part]; return Array.from({ length: hi - lo + 1 }, (_, i) => lo + i); };
/** A minus as long as a plus is wide. */
const whole = (v: number) => String(v).replace('-', '−');

/** A number as it stands in a school book. */
const Num = ({ x, comma, className }: { x: LineNumber; comma: boolean; className?: string }) => {
  const w = written(x, comma);
  return (
    <span className={cn('inline-block whitespace-nowrap', className)} dir="ltr">
      <span className="sr-only">{inline(x, comma)}</span>
      <span aria-hidden="true" className="inline-flex items-center gap-[0.12em] align-middle">
        {w.sign}{w.whole && <span>{w.whole}</span>}
        {w.top !== undefined && <span className="inline-flex flex-col items-center text-[0.68em] leading-[1.15]"><span className="px-[0.2em]">{w.top}</span><span className="border-t-[0.09em] border-current px-[0.2em]">{w.bottom}</span></span>}
      </span>
    </span>
  );
};

const Mark = ({ mark, className }: { mark: LineMark; className?: string }) => (
  <span className={cn('flex size-8 shrink-0 items-center justify-center rounded-full text-white', mark === 'right' ? 'bg-emerald-600' : mark === 'close' ? 'bg-accent-400 text-brand-950' : 'bg-coral-600', className)} aria-hidden="true">
    {mark === 'far' ? <X className="size-5" weight="bold" /> : mark === 'right' ? <Check className="size-5" weight="bold" /> : <span className="font-display text-xl font-bold leading-none">≈</span>}
  </span>
);

interface Placed { x: LineNumber; at: number; mark: LineMark }

/** On the line: put fractions, decimals, percentages and negative numbers where they belong. Needs no lectures and has no clock. */
export default function LinePage() {
  const { t, locale } = useI18n();
  const tx = LINE_TEXTS[locale];
  const { profile } = useAuth();
  useHideTabBar();
  const [params] = useSearchParams();
  const [part, setPart] = useState<LinePart>(() => {
    const asked = LINE_PARTS.find((p) => p === params.get('what')), band = profile && gradeBand(profile.grade);
    return asked ?? (!band || band === 'early' || band === 'elementary' ? 'fractions' : band === 'middle' ? 'names' : 'below');
  });
  const [round, setRound] = useState(0);
  const go = (p: LinePart) => { setPart(p); setRound((r) => r + 1); };
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = row.current, on = box?.querySelector('[aria-checked="true"]');
    if (!box || !on) return;
    const a = box.getBoundingClientRect(), b = on.getBoundingClientRect();
    box.scrollBy({ left: (b.left + b.right - a.left - a.right) / 2 });
  }, [part]);
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <BackLink to="/play" label={t.game.title} />
      <h1 className="font-display text-2xl font-bold sm:text-3xl">{t.game.line.name}</h1>
      {/* On a narrow phone the row slides sideways, with the chosen one in sight. */}
      <div ref={row} className="relative -mx-4 -my-1 overflow-x-auto px-4 py-1 [scrollbar-width:none]">
        <Segmented<LinePart> scroll label={tx.part} value={part} onChange={go} options={LINE_PARTS.map((p) => ({ value: p, label: tx.parts[p] }))} />
      </div>
      <Round key={`${part}${round}`} part={part} tx={tx} go={go} />
    </div>
  );
}

const Round = ({ part, tx, go }: { part: LinePart; tx: LineTexts; go: (p: LinePart) => void }) => {
  const { locale } = useI18n();
  const comma = locale === 'ru';
  /** What was far off comes once more after the six: that is when it sticks. */
  const [tasks, setTasks] = useState(() => lineRound(part));
  const [placed, setPlaced] = useState<Placed[]>([]);
  const [n, setN] = useState(0);
  const title = useRef<HTMLHeadingElement>(null);
  const over = n >= tasks.length;
  useEffect(() => { if (over) { play('done'); track({ quizzes: 1 }); title.current?.focus({ preventScroll: true }); } }, [over]);
  const onPlaced = (at: number) => {
    const x = tasks[n], mark = markOf(part, x, at);
    play(mark === 'far' ? 'wrong' : 'right');
    setPlaced((all) => [...all, { x, at, mark }]);
    if (mark === 'far' && n < LINE_ROUNDS) setTasks((all) => [...all, x]);
  };
  if (!over) return <Task key={n} part={part} x={tasks[n]} at={n} last={n + 1 === tasks.length} done={placed[n]} tx={tx} comma={comma} onPlaced={onPlaced} onNext={() => setN(n + 1)} />;

  // Each number once, with the last place it was given.
  const list = tasks.slice(0, LINE_ROUNDS).map((x) => placed.findLast((y) => y.x === x)!);
  const after = LINE_PARTS[(LINE_PARTS.indexOf(part) + 1) % LINE_PARTS.length];
  return (
    <section className={cn(card, 'animate-fade-in space-y-4')}>
      <div className="text-center">
        <LiveWave expression="starry" size={104} className="mx-auto" />
        <h2 ref={title} tabIndex={-1} className="mt-2 font-display text-2xl font-bold outline-none">{tx.done(list.filter((y) => y.mark === 'right').length, LINE_ROUNDS)}</h2>
        <p className="mx-auto mt-1 max-w-prose text-muted">{tx.doneBody[part]}</p>
      </div>
      <ol className="space-y-1">
        {list.map((y, i) => (
          <li key={i} className="flex items-center gap-3">
            <Num x={y.x} comma={comma} className="w-14 text-center font-display text-xl font-bold" />
            <span dir="ltr" className="relative h-9 min-w-0 flex-1" aria-hidden="true">
              <span className="absolute inset-x-[8%] top-1/2 h-1 -translate-y-1/2 rounded-full bg-line" />
              {wholes(part).map((v) => <span key={v} className="absolute top-1/2 h-3 w-0.5 -translate-x-1/2 -translate-y-1/2 bg-muted" style={{ left: `${place(part, v)}%` }} />)}
              <span className="absolute top-1/2 h-6 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-600 dark:bg-brand-400" style={{ left: `${place(part, y.at)}%` }} />
              <span className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-brand-950 bg-accent-400" style={{ left: `${place(part, valueOf(y.x))}%` }} />
            </span>
            <span className="sr-only">{tx.mark[y.mark]}</span><Mark mark={y.mark} className="size-7" />
          </li>
        ))}
      </ol>
      <p className="flex flex-wrap justify-center gap-x-5 gap-y-1 text-sm text-muted" aria-hidden="true">
        <span className="inline-flex items-center gap-2"><span className="size-3.5 rounded-full border-2 border-brand-950 bg-accent-400" />{tx.place}</span>
        <span className="inline-flex items-center gap-2"><span className="h-4 w-1 rounded-full bg-brand-600 dark:bg-brand-400" />{tx.yours}</span>
      </p>
      <div className="mx-auto flex max-w-md flex-col gap-2">
        <Button size="lg" onClick={() => go(after)}>{tx.then[part]}</Button>
        <Button size="lg" variant="secondary" icon={<RotateCcw className="size-4" />} onClick={() => go(part)}>{tx.again}</Button>
        {part !== 'below' && <Link to="/tutor/math" className={cn(linkButton, 'whitespace-normal text-center text-brand-700 hover:bg-surface-2 dark:text-brand-300')}>{tx.math}</Link>}
      </div>
    </section>
  );
};

/** Hops of one part each, from 0 to the number: the reason the place is right. */
const Hops = ({ part, x }: { part: LinePart; x: LineNumber }) => {
  const steps = stepsTo(x);
  const slow = Math.min(170, 1100 / steps.length);
  return (
    <svg viewBox="0 0 100 20" preserveAspectRatio="none" className="absolute inset-x-0 bottom-1/2 h-[22%] w-full overflow-visible" aria-hidden="true">
      {steps.map((to, i) => {
        const a = place(part, i ? steps[i - 1] : 0), b = place(part, to);
        return <path key={i} d={`M${a} 20Q${(a + b) / 2} ${-6} ${b} 20`} fill="none" stroke="#febf46" strokeWidth="2.5" vectorEffect="non-scaling-stroke" strokeLinecap="round" className="stage-fade" style={{ animationDelay: `${i * slow}ms` }} />;
      })}
    </svg>
  );
};

const Task = ({ part, x, at, last, done, tx, comma, onPlaced, onNext }: {
  part: LinePart; x: LineNumber; at: number; last: boolean; done?: Placed; tx: LineTexts; comma: boolean; onPlaced: (at: number) => void; onNext: () => void;
}) => {
  const [lo, hi] = ENDS[part];
  const [here, setHere] = useState(0);
  const [moved, setMoved] = useState(false);
  const [cut, setCut] = useState(false);
  const line = useRef<HTMLDivElement>(null), board = useRef<HTMLDivElement>(null), onward = useRef<HTMLButtonElement>(null), head = useRef<HTMLHeadingElement>(null);
  const others = useMemo(() => otherNames(x), [x]);
  const move = (v: number) => { if (done) return; setMoved(true); setHere(Math.min(hi, Math.max(lo, v))); };
  useEffect(() => { if (at > 0) head.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => { if (done) showAfter(board.current, onward.current); }, [done]);

  const point = (e: PointerEvent<HTMLDivElement>) => {
    const box = line.current!.getBoundingClientRect(), share = ((e.clientX - box.left) / box.width) * 100;
    move(lo + ((share - EDGE) / (100 - 2 * EDGE)) * (hi - lo));
  };
  const key = (e: KeyboardEvent) => {
    const small = (hi - lo) / 100, by = { ArrowRight: small, ArrowUp: small, ArrowLeft: -small, ArrowDown: -small, PageUp: small * 10, PageDown: -small * 10 }[e.key];
    if (by) move(here + by); else if (e.key === 'Home') move(lo); else if (e.key === 'End') move(hi); else if (e.key === 'Enter' && moved && !done) onPlaced(here); else return;
    e.preventDefault();
  };
  const cuts = cut || done ? cutsOf(x) : 0;
  const share = Math.round(((here - lo) / (hi - lo)) * 100);
  const still = reducedMotion();

  return (
    <section className="space-y-3">
      <div className="flex items-center gap-4">
        <div className="me-auto min-w-0">
          <p className="text-sm text-muted">{at < LINE_ROUNDS ? tx.step(at + 1, LINE_ROUNDS) : tx.again1}</p>
          <h2 ref={head} tabIndex={-1} className="font-display text-xl font-bold outline-none sm:text-2xl"><span className="sr-only">{inline(x, comma)}. </span>{tx.ask}</h2>
        </div>
        <span aria-hidden="true" data-testid="line-number" data-value={valueOf(x)} className="flex h-20 min-w-20 shrink-0 items-center justify-center rounded-3xl bg-accent-400 px-4 font-display text-4xl font-bold text-brand-950"><Num x={x} comma={comma} /></span>
      </div>

      {/* The line runs from left to right in every language, like the numbers in a school book. */}
      <div ref={board} dir="ltr" className="relative select-none rounded-[var(--radius-card)] bg-[#0b2559] text-white shadow-[var(--shadow-soft)]">
        <div ref={line} role="slider" tabIndex={done ? -1 : 0} aria-label={`${tx.line}: ${inline(x, comma)}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={share} aria-valuetext={tx.at(share, whole(lo), whole(hi))} aria-disabled={done ? true : undefined}
          onKeyDown={key} onPointerDown={(e) => { if (done) return; e.currentTarget.setPointerCapture(e.pointerId); point(e); }} onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) point(e); }}
          className={cn('relative h-52 touch-pan-y rounded-[inherit] focus-visible:outline-accent-400 sm:h-60', !done && 'cursor-pointer')}>
          <span className="absolute inset-x-[8%] top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-white/80" />
          {cuts > 0 && Array.from({ length: (hi - lo) * cuts + 1 }, (_, i) => lo + i / cuts).map((v, i) => i % cuts > 0 && (
            <span key={i} className="stage-fade absolute top-1/2 h-5 w-0.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#8cc4ff]" style={{ left: `${place(part, v)}%` }} />
          ))}
          {wholes(part).map((v) => (
            <span key={v} className="absolute top-1/2 flex -translate-x-1/2 flex-col items-center" style={{ left: `${place(part, v)}%` }}>
              <span className="-mt-4 h-8 w-1 rounded-full bg-white" /><span className="mt-1 font-display text-2xl font-bold tabular-nums">{whole(v)}</span>
            </span>
          ))}
          {done && <Hops part={part} x={x} />}
          {/* Wave stands where the student put it. */}
          <span className={cn('absolute bottom-1/2 flex w-0 flex-col items-center', !still && !done && 'transition-[left] duration-75')} style={{ left: `${place(part, here)}%` }}>
            <span className={cn('mb-1 flex flex-col items-center transition-transform duration-300', done && done.mark !== 'right' && 'opacity-90')}>
              <LiveWave expression={!done ? (moved ? 'happy' : 'thinking') : done.mark === 'far' ? 'surprised' : done.mark === 'right' ? 'starry' : 'happy'} size={52} />
              <span className="h-3 w-1 rounded-full bg-[#3d98ff]" />
            </span>
          </span>
          {done && (
            <span className="stage-pop absolute top-1/2 flex w-0 flex-col items-center" style={{ left: `${place(part, valueOf(x))}%`, animationDelay: '350ms' } as CSSProperties}>
              <span className="-mt-2 size-4 shrink-0 rounded-full border-2 border-[#0b2559] bg-accent-400" />
              <span className="mt-11 rounded-xl bg-accent-400 px-2 py-0.5 font-display text-lg font-bold text-brand-950"><Num x={x} comma={comma} /></span>
            </span>
          )}
        </div>
      </div>

      {done ? (
        <>
          <div role="status" className={cn(card, 'animate-fade-in space-y-2')}>
            <p className="flex items-center gap-3 font-display text-xl font-bold"><Mark mark={done.mark} />{tx.mark[done.mark]}</p>
            {done.mark !== 'right' && <p className="font-semibold">{tx.miss[missOf(part, x, done.at)](x)}</p>}
            <p>{tx.why(x)}</p>
            {others.length > 0 && <p className="flex flex-wrap items-center gap-2 text-muted">{tx.same} {others.map((o) => <Num key={inline(o)} x={o} comma={comma} className="rounded-lg bg-surface-2 px-2.5 py-0.5 text-lg font-bold text-fg" />)}</p>}
          </div>
          <Button ref={onward} size="lg" className="w-full sm:w-auto" onClick={onNext}>{last ? tx.result : tx.next}<ArrowRight className="size-5 rtl:-scale-x-100" aria-hidden="true" /></Button>
        </>
      ) : (
        <>
          <p className="min-h-6 text-muted">{moved ? '' : tx.how}</p>
          <div className="flex flex-wrap gap-2">
            <Button size="lg" className="min-w-36 max-sm:flex-1" disabled={!moved} onClick={() => onPlaced(here)}>{tx.here}</Button>
            {!cut && <Button size="lg" variant="secondary" className="max-sm:flex-1" onClick={() => { play('turn'); setCut(true); }}>{tx.cut}</Button>}
          </div>
        </>
      )}
    </section>
  );
};
