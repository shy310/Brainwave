import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { Link } from 'react-router';
import { RotateCcw } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { useHideTabBar } from '@/app/chrome';
import { cn } from '@/lib/cn';
import { play } from '@/lib/sound';
import { Button } from '@/ui/Button';
import { linkButton } from '@/ui/linkButton';
import { LiveWave } from '@/ui/LiveWave';
import { track } from '@/features/stats/activity';
import { ALIKES, CAUGHT, DARKEST, LIGHT, SOOTY, SUMMERS, WHYS, bandOf, barkOf, birdFinds, change, firstMoths, mix, settle, youngOf, type Moth } from '@shared/mothGame';
import { GameHead } from './GameHead';
import { Bark, MothShape, inkOf } from './MothBark';
import { MOTH_TEXTS, type MothTexts } from './mothTexts';
import { showAfter } from './showAfter';
import { Mark, Onward, board, card } from './tripParts';

/** Hidden moths: be the bird for four summers and see how a group changes although no moth does. Needs no lectures; nothing counts down. */
export default function MothsPage() {
  const { t, locale } = useI18n();
  const tx = MOTH_TEXTS[locale];
  useHideTabBar();
  const [game, setGame] = useState(0);
  return (
    <div className="mx-auto max-w-2xl space-y-4 short:space-y-2 lg:max-w-4xl">
      <GameHead name={t.game.moths.name} />
      <Game key={game} tx={tx} onAgain={() => setGame(game + 1)} />
    </div>
  );
}

type Step = 'hunt' | 'born' | 'smoke' | 'why' | 'alike' | 'done';

const Game = ({ tx, onAgain }: { tx: MothTexts; onAgain: () => void }) => {
  const [summer, setSummer] = useState(0);
  const [step, setStep] = useState<Step>('hunt');
  const [moths, setMoths] = useState(() => firstMoths());
  const [young, setYoung] = useState<Moth[]>([]);
  /** The shades at the start of every summer, light to dark. */
  const [rows, setRows] = useState(() => [moths.map((m) => m.shade)]);
  const [guess, setGuess] = useState<number | null>(null);
  const head = useRef<HTMLHeadingElement>(null), top = useRef<HTMLDivElement>(null), on = useRef<HTMLButtonElement>(null), first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (step === 'born') showAfter(top.current, on.current); else { head.current?.focus({ preventScroll: true }); window.scrollTo({ top: 0 }); }
  }, [step, summer]);

  const over = (left: Moth[]) => {
    const born = youngOf(left, 100 * (summer + 1));
    setMoths(left); setYoung(born); setRows([...rows, [...left, ...born].map((m) => m.shade)]); setStep('born');
  };
  const go = () => {
    setMoths(settle([...moths, ...young])); setYoung([]);
    if (summer + 1 === SUMMERS) { setStep('why'); return; }
    setStep(summer === 0 ? 'smoke' : 'hunt'); setSummer(summer + 1);
  };
  const heading = (title: string, body?: string) => (
    <div>
      {step !== 'why' && step !== 'alike' && <p className="text-sm text-muted">{tx.summer(summer + 1, SUMMERS)}</p>}
      <h2 ref={head} tabIndex={-1} className="text-pretty font-display text-xl font-bold outline-none short:text-lg">{title}</h2>
      {body && <p className="mt-1 text-pretty text-muted short:text-sm">{body}</p>}
    </div>
  );

  if (step === 'done') return <Done tx={tx} onAgain={onAgain} />;
  if (step === 'why' || step === 'alike') return (
    <Two left={step === 'why' ? <Rows tx={tx} rows={rows} /> : <Bark shade={LIGHT} className="aspect-[2/1] lg:aspect-square"><Still moths={moths.map((m) => ({ ...m, shade: DARKEST }))} /></Bark>}>
      {step === 'why'
        ? <Ask key="why" before={tx.changed[change(rows[1], rows[SUMMERS])]} title={tx.why} options={WHYS} right="left" say={tx.whys} no={tx.notWhy} yes={tx.whyYes} on={tx.next} onNext={() => setStep('alike')} head={head} />
        : <Ask key="alike" title={tx.alike} options={ALIKES} right="stuck" say={tx.alikes} no={tx.notAlike} yes={tx.alikeYes} on={tx.result} onNext={() => setStep('done')} head={head} />}
    </Two>
  );
  if (step === 'smoke') return (
    <Two left={<Bark shade={LIGHT} className="aspect-[2/1] lg:aspect-square"><Bark shade={SOOTY} className="absolute! inset-0 animate-[fade-in_1.4s_ease-out]" /><Still moths={moths} /></Bark>}>
      {heading(tx.smoke, tx.smokeBody)}
      <h3 className="font-display text-lg font-bold">{tx.guess}</h3>
      <div className="space-y-2" role="group" aria-label={tx.guess}>
        {tx.guesses.map((s, i) => (
          <button key={s} type="button" aria-pressed={guess === i} onClick={() => setGuess(i)}
            className={cn('flex min-h-12 w-full items-center rounded-2xl border bg-surface px-4 py-2.5 text-start font-medium leading-snug shadow-[var(--shadow-soft)] transition-colors hover:bg-surface-2', guess === i ? 'border-brand-600 ring-2 ring-brand-600' : 'border-line')}>{s}</button>
        ))}
      </div>
      {guess !== null && <div className="animate-fade-in space-y-2"><p role="status" className="text-sm text-muted">{tx.see}</p><Button size="lg" className="w-full" onClick={() => setStep('hunt')}>{tx.next}<Onward /></Button></div>}
    </Two>
  );
  return (
    <section className="space-y-3 short:space-y-2 lg:grid lg:grid-cols-[3fr_2fr] lg:gap-6 lg:space-y-0">
      <div className="lg:col-start-2 lg:row-start-1">{step === 'hunt' ? heading(summer === 0 ? tx.hunt : tx.huntDark, summer === 0 ? tx.huntBody : undefined) : heading(tx.born, tx.bornBody)}</div>
      <div ref={top} className="lg:col-start-1 lg:row-span-2 lg:row-start-1">
        {step === 'hunt' ? <Hunt key={summer} tx={tx} moths={moths} bark={barkOf(summer)} onOver={over} /> : <Bark shade={barkOf(summer)} className={TRUNK}><Still moths={moths} young={young} ringed /></Bark>}
      </div>
      <div className="space-y-3 lg:col-start-2 lg:row-start-2">
        {step === 'born' && <Button ref={on} size="lg" className="w-full" onClick={go}>{summer + 1 === SUMMERS ? tx.next : tx.on}<Onward /></Button>}
        {step === 'born' && summer > 0 && <Rows tx={tx} rows={rows} />}
      </div>
    </section>
  );
};
const TRUNK = 'aspect-square max-h-[56vh] w-full short:aspect-[4/3] lg:max-h-[64vh]';
const Two = ({ left, children }: { left: ReactNode; children: ReactNode }) => (
  <section className="space-y-3 short:space-y-2 lg:grid lg:grid-cols-[3fr_2fr] lg:items-start lg:gap-6 lg:space-y-0">
    <div>{left}</div><div className="space-y-3 short:space-y-2">{children}</div>
  </section>
);

const place = (m: Moth) => ({ left: `${m.x * 100}%`, top: `${m.y * 100}%` });
/** Moths that are only looked at. The young ones sit beside the moth they come from. */
const Still = ({ moths, young = [], ringed }: { moths: Moth[]; young?: Moth[]; ringed?: boolean }) => (
  <div aria-hidden="true">
    {moths.map((m) => (
      <span key={m.id} className={cn('absolute flex size-13 -translate-x-1/2 lg:size-16 -translate-y-1/2 items-center justify-center rounded-full', ringed && 'ring-3 ring-accent-400')} style={place(m)}>
        <span style={{ rotate: `${m.turn}deg` }}><MothShape shade={m.shade} className="w-11 lg:w-14" /></span>
      </span>
    ))}
    {young.map((m) => (
      <span key={m.id} className="absolute animate-fade-in" style={{ left: `calc(${m.x * 100}% + ${m.x > 0.75 ? -44 : 14}px)`, top: `calc(${m.y * 100}% + ${m.y > 0.75 ? -34 : 12}px)` }} data-young>
        <span className="flex size-7 items-center justify-center rounded-full ring-2 ring-white lg:size-9" style={{ backgroundColor: inkOf(m.shade > 3 ? 1.4 : 5) }}><MothShape shade={m.shade} className="w-5 lg:w-7" /></span>
      </span>
    ))}
  </div>
);

const Hunt = ({ tx, moths, bark, onOver }: { tx: MothTexts; moths: Moth[]; bark: number; onOver: (left: Moth[]) => void }) => {
  const [gone, setGone] = useState<number[]>([]);
  const all = useRef<HTMLDivElement>(null), timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const over = gone.length >= CAUGHT;
  const finish = (caught: number[]) => { timer.current = setTimeout(() => onOver(moths.filter((m) => !caught.includes(m.id))), 450); };
  const take = (id: number, byKey: boolean) => {
    if (over || gone.includes(id)) return;
    const now = [...gone, id];
    play('turn');
    setGone(now);
    if (now.length >= CAUGHT) { finish(now); return; }
    // With the keyboard the next moth is reached at once.
    if (byKey) {
      const at = moths.findIndex((m) => m.id === id), next = [...moths.slice(at + 1), ...moths.slice(0, at)].find((m) => !now.includes(m.id));
      all.current?.querySelector<HTMLElement>(`[data-moth="${next?.id}"]`)?.focus({ preventScroll: true });
    }
  };
  const rest = () => {
    if (over) return;
    let left = moths.filter((m) => !gone.includes(m.id));
    const now = [...gone];
    while (now.length < CAUGHT) { const { id } = birdFinds(left, bark); now.push(id); left = left.filter((m) => m.id !== id); }
    play('turn'); setGone(now); finish(now);
  };
  return (
    <div className="space-y-2">
      <Bark shade={bark} className={TRUNK}><div ref={all} role="group" aria-label={bark === LIGHT ? tx.bark.light : tx.bark.dark}>
        {moths.map((m, i) => {
          const out = gone.includes(m.id);
          return (
            <button key={m.id} type="button" data-moth={m.id} data-shade={m.shade} aria-label={tx.moth(i + 1, bandOf(m.shade))} aria-hidden={out || undefined} tabIndex={out ? -1 : undefined} onClick={(e) => take(m.id, e.detail === 0)} style={place(m)}
              className={cn('absolute flex h-12 w-14 lg:h-16 lg:w-18 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full outline-offset-0 transition duration-300 focus-visible:outline-4 focus-visible:outline-accent-400', out && 'pointer-events-none scale-50 opacity-0')}>
              <span style={{ rotate: `${m.turn}deg` }}><MothShape shade={m.shade} className="w-11 lg:w-14" /></span>
            </button>
          );
        })}
      </div></Bark>
      <div className="flex items-center justify-between gap-2">
        <p role="status" className="shrink-0 whitespace-nowrap font-semibold tabular-nums">{tx.caught(gone.length, CAUGHT)}</p>
        <Button variant="secondary" onClick={rest}>{tx.bird}</Button>
      </div>
    </div>
  );
};

/** Every summer one row, from the lightest moth to the darkest: the group moves although nobody changes. */
const Rows = ({ tx, rows }: { tx: MothTexts; rows: number[][] }) => (
  <figure className={board}>
    <figcaption className="mb-2 font-semibold">{tx.rows}</figcaption>
    <ol className="space-y-1.5" data-testid="moth-rows">
      {rows.map((r, n) => {
        const of = (b: string) => r.filter((s) => bandOf(s) === b).length;
        return (
          <li key={n} className="flex items-center gap-2 text-sm">
            <span className="w-[4.5rem] shrink-0 whitespace-nowrap">{n === SUMMERS ? tx.end : tx.row(n + 1)}</span>
            <span role="img" aria-label={tx.told(of('light'), of('middle'), of('dark'))} className="flex min-w-0 flex-1 overflow-hidden rounded-lg border-2 border-white/70" dir="ltr">
              {[...r].sort((a, b) => a - b).map((s, i) => <span key={i} className="h-6 flex-1" style={{ backgroundColor: inkOf(s) }} />)}
            </span>
          </li>
        );
      })}
    </ol>
  </figure>
);

const Ask = <K extends string>({ before, title, options, right, say, no, yes, on, onNext, head }: {
  before?: string; title: string; options: readonly K[]; right: K; say: Record<K, string>; no: Partial<Record<K, string>>; yes: string; on: string; onNext: () => void; head: RefObject<HTMLHeadingElement | null>;
}) => {
  const [order] = useState(() => mix(options));
  const [picked, setPicked] = useState<K[]>([]);
  const list = useRef<HTMLDivElement>(null), go = useRef<HTMLButtonElement>(null);
  const last = picked.at(-1), over = last === right;
  useEffect(() => { if (over) showAfter(list.current, go.current); }, [over]);
  const choose = (k: K) => { if (over || picked.includes(k)) return; play(k === right ? 'right' : 'wrong'); setPicked([...picked, k]); };
  return (
    <>
      <div>
        {before && <p className="mb-1 font-medium">{before}</p>}
        <h2 ref={head} tabIndex={-1} className="text-pretty font-display text-xl font-bold outline-none short:text-lg">{title}</h2>
      </div>
      <div ref={list} className="space-y-2" role="group" aria-label={title}>
        {order.map((k) => {
          const tried = picked.includes(k);
          return (
            <button key={k} type="button" data-option={k} aria-disabled={over || tried || undefined} onClick={() => choose(k)}
              className={cn('flex min-h-12 w-full items-center gap-2.5 rounded-2xl border bg-surface px-4 py-2.5 text-start font-medium leading-snug shadow-[var(--shadow-soft)] transition-colors', tried ? (k === right ? 'border-emerald-600' : 'border-coral-600 text-muted') : over ? 'border-line text-muted' : 'border-line hover:bg-surface-2')}>
              {tried && <Mark ok={k === right} />}<span className="min-w-0">{say[k]}</span>
            </button>
          );
        })}
      </div>
      <div role="status">{last && <p key={last} className={cn(card, 'animate-fade-in')}>{over ? yes : no[last]}</p>}</div>
      {over && <Button ref={go} size="lg" className="w-full" onClick={onNext}>{on}<Onward /></Button>}
    </>
  );
};

const Done = ({ tx, onAgain }: { tx: MothTexts; onAgain: () => void }) => {
  const head = useRef<HTMLHeadingElement>(null);
  useEffect(() => { play('done'); track({ quizzes: 1 }); head.current?.focus({ preventScroll: true }); }, []);
  return (
    <section className={cn(card, 'animate-fade-in space-y-5 text-center')}>
      <LiveWave expression="starry" size={104} className="mx-auto" />
      <div className="mx-auto max-w-prose space-y-2">
        <h2 ref={head} tabIndex={-1} className="font-display text-2xl font-bold outline-none">{tx.done}</h2>
        <p>{tx.doneBody}</p>
        <p className="text-sm text-muted">{tx.real}</p>
      </div>
      <div className="mx-auto flex max-w-md flex-col gap-2">
        <Button size="lg" icon={<RotateCcw className="size-4" />} onClick={onAgain}>{tx.again}</Button>
        <Link to="/videos/example-pill" className={cn(linkButton, 'h-auto min-h-11 py-2 text-brand-700 hover:bg-surface-2 dark:text-brand-300')}>{tx.lesson}</Link>
        <Link to="/play/peas" className={cn(linkButton, 'h-auto min-h-11 py-2 text-brand-700 hover:bg-surface-2 dark:text-brand-300')}>{tx.peas}</Link>
      </div>
    </section>
  );
};
