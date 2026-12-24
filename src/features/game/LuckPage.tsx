import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { useI18n } from '@/i18n';
import { useHideTabBar } from '@/app/chrome';
import { cn } from '@/lib/cn';
import { play } from '@/lib/sound';
import { Dice, Play, RotateCcw } from '@/ui/icons';
import { Button } from '@/ui/Button';
import { linkButton } from '@/ui/linkButton';
import { BackLink } from '@/ui/PageHeader';
import { Segmented } from '@/ui/Segmented';
import { track } from '@/features/stats/activity';
import { FLIPS, GOAL, RUNNERS, atStart, flipCoin, longest, looks, manyRaces, switches, throwDie, waysOf, winnerOf, type Flips } from '@shared/luck';
import { LUCK_TEXTS, type LuckTexts } from './luckTexts';

const MANY = 1000, PACE_MS = 420;
const card = 'rounded-[var(--radius-card)] bg-surface p-4 shadow-[var(--shadow-soft)] sm:p-6';
type Part = 'race' | 'coin';

/** Pure luck? Bet on a race that two dice decide, or make up coin flips and lay them beside real ones. Needs no lectures. */
export default function LuckPage() {
  const { t, locale } = useI18n();
  const tx = LUCK_TEXTS[locale];
  const [part, setPart] = useState<Part>('race');
  useHideTabBar();
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <BackLink to="/play" label={t.game.title} />
      <h1 className="font-display text-2xl font-bold sm:text-3xl">{t.game.luck.name}</h1>
      <Segmented<Part> label={tx.part} value={part} onChange={setPart} options={[{ value: 'race', label: tx.race }, { value: 'coin', label: tx.coin }]} />
      {part === 'race' ? <Race tx={tx} /> : <Coin tx={tx} />}
      <Link to="/videos/example-six" className={cn(linkButton, 'border border-line bg-surface hover:bg-surface-2')}><Play className="size-4" aria-hidden="true" />{tx.lesson}</Link>
    </div>
  );
}

const PIPS = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
const Die = ({ face }: { face: number }) => (
  <svg viewBox="0 0 30 30" className="size-12 rounded-xl bg-white shadow-[0_3px_0_rgb(0_0_0/0.25)] ring-1 ring-line max-[360px]:size-9">{PIPS[face].map((p) => <circle key={p} cx={7 + (p % 3) * 8} cy={7 + Math.floor(p / 3) * 8} r="2.9" fill="#0b2559" />)}</svg>
);

const Race = ({ tx }: { tx: LuckTexts }) => {
  const [mine, setMine] = useState<number | null>(null);
  const [steps, setSteps] = useState(atStart);
  const [dice, setDice] = useState<[number, number] | null>(null);
  const [going, setGoing] = useState(false);
  const [many, setMany] = useState<Record<number, number> | null>(null);
  const result = useRef<HTMLHeadingElement>(null), top = useRef<HTMLHeadingElement>(null), tally = useRef<HTMLHeadingElement>(null);
  const winner = winnerOf(steps), thrown = dice ? dice[0] + dice[1] : null;

  const throwOnce = () => {
    const a = throwDie(), b = throwDie();
    setDice([a, b]);
    setSteps((s) => (winnerOf(s) ? s : { ...s, [a + b]: s[a + b] + 1 }));
  };
  useEffect(() => {
    if (!going || winner) return;
    const timer = setInterval(throwOnce, PACE_MS);
    return () => clearInterval(timer);
  }, [going, winner]);
  useEffect(() => {
    if (!winner) return;
    setGoing(false);
    play(winner === mine ? 'right' : 'done');
    track({ quizzes: 1 });
    result.current?.focus({ preventScroll: true });
    result.current?.scrollIntoView({ block: 'nearest' });
  }, [winner]);
  useEffect(() => { if (many) { tally.current?.focus({ preventScroll: true }); tally.current?.scrollIntoView({ block: 'nearest' }); } }, [many]);
  const again = () => { setSteps(atStart()); setDice(null); setMine(null); setMany(null); requestAnimationFrame(() => { top.current?.focus({ preventScroll: true }); top.current?.scrollIntoView({ block: 'nearest' }); }); };
  const most = many ? Math.max(...Object.values(many)) : 1;

  return (
    <section className="space-y-4">
      <div>
        <h2 ref={top} tabIndex={-1} className="scroll-mt-24 font-display text-xl font-bold outline-none">{tx.pick}</h2>
        <p className="text-muted">{tx.rules}</p>
      </div>
      <div role="radiogroup" aria-label={tx.pick} className="rounded-[var(--radius-card)] bg-[#0b2559] p-2 text-white shadow-[var(--shadow-soft)] sm:p-4" data-testid="lanes">
        {RUNNERS.map((r) => {
          const me = mine === r, part = Math.min(1, steps[r] / GOAL), locked = dice !== null;
          // Once the race is on, a lane is only a picture of itself: nothing to press, nothing to reach with Tab.
          const Lane = locked ? 'span' : 'button';
          return (
            <Lane key={r} {...(locked ? { 'aria-disabled': true } : { type: 'button', onClick: () => setMine(r) })} role="radio" aria-checked={me} data-runner={r} data-steps={steps[r]}
              aria-label={`${tx.runner(r)}${steps[r] ? `, ${steps[r]}/${GOAL}` : ''}`}
              className={cn('relative block h-8 w-full rounded-full outline-offset-1 focus-visible:outline-2 focus-visible:outline-white', me ? 'bg-white/20' : !locked && 'hover:bg-white/10')}>
              {/* The lane, with a mark for every step, and the goal. */}
              <span className="absolute inset-y-0 start-4 end-4 sm:end-20" aria-hidden="true">
                <span className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-white/20" />
                <span className="absolute inset-y-1 end-0 border-e-2 border-dashed border-white/70" />
                <span className={cn('absolute top-1/2 -ms-3.5 flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-sm font-bold tabular-nums transition-[inset-inline-start] duration-300 motion-reduce:transition-none',
                  me ? 'bg-accent-400 text-brand-950' : winner === r ? 'bg-white text-brand-950' : 'bg-brand-600 text-white', thrown === r && !winner && 'ring-2 ring-white')} style={{ insetInlineStart: `${part * 100}%` }}>{r}</span>
              </span>
              {me && <span className="absolute end-3 top-1/2 -translate-y-1/2 text-xs font-bold text-accent-400 max-sm:hidden" aria-hidden="true">{tx.yours}</span>}
            </Lane>
          );
        })}
      </div>

      {winner && mine ? (
        <div className={cn(card, 'animate-fade-in space-y-3')}>
          <h2 ref={result} tabIndex={-1} className="scroll-mt-24 font-display text-xl font-bold outline-none">{winner === mine ? (waysOf(mine) <= 3 ? tx.wonLucky(mine) : tx.won(mine)) : tx.lost(winner, mine, steps[mine], GOAL)}</h2>
          <p>{tx.why(mine, waysOf(mine))} {tx.best}</p>
          <div className="flex flex-wrap gap-2">
            <Button size="lg" onClick={again} icon={<RotateCcw className="size-4" />}>{tx.again}</Button>
            <Button size="lg" variant="secondary" onClick={() => setMany(manyRaces(MANY))}>{tx.many}</Button>
          </div>
        </div>
      ) : (
        /* On a phone the board is taller than what is left of the screen: the throw stays at hand while the runners are watched. */
        <div className="max-sm:contents sm:flex sm:min-h-14 sm:flex-wrap sm:items-center sm:gap-3">
          <div data-testid="throw" className={cn('flex items-center gap-3 max-[360px]:gap-2 sm:contents', mine !== null && 'max-sm:sticky max-sm:bottom-[calc(0.75rem+env(safe-area-inset-bottom))] max-sm:z-10 max-sm:mb-4 max-sm:min-h-[4.5rem] max-sm:rounded-[var(--radius-card)] max-sm:bg-surface max-sm:p-2.5 max-sm:shadow-[var(--shadow-lift)]')}>
            <Button size="lg" className="max-[360px]:min-w-0 max-[360px]:px-4 max-[360px]:text-base" disabled={!mine || going} onClick={throwOnce} icon={<Dice className="size-5" weight="fill" />}>{tx.throw}</Button>
            {dice && <span className="flex shrink-0 items-center gap-2 sm:order-1" aria-hidden="true"><Die face={dice[0]} /><Die face={dice[1]} /><span className="font-display text-2xl font-bold tabular-nums">{thrown}</span></span>}
          </div>
          <Button size="lg" variant="secondary" disabled={!mine} onClick={() => setGoing((g) => !g)}>{going ? tx.stop : tx.go}</Button>
          {/* While it runs by itself, the result is said at the end and not every throw. */}
          <span className="sr-only" role="status">{dice && !going ? tx.threw(...dice) : ''}</span>
        </div>
      )}

      {many && mine && (
        <div className={cn(card, 'animate-fade-in space-y-3')} data-testid="tally">
          <h2 ref={tally} tabIndex={-1} className="scroll-mt-24 font-display text-xl font-bold outline-none">{tx.manyTitle}</h2>
          <ul className="space-y-1">
            {RUNNERS.map((r) => (
              <li key={r} className="flex items-center gap-2 text-sm tabular-nums">
                <span className={cn('w-7 shrink-0 text-center font-bold', r === mine && 'rounded-full bg-accent-400 text-brand-950')}>{r}</span>
                <span className="min-w-0 flex-1" aria-hidden="true"><span className={cn('block h-4 rounded-e-md', r === mine ? 'bg-accent-400' : 'bg-brand-600')} style={{ width: `${Math.max(many[r] ? 1 : 0, (many[r] / most) * 100)}%` }} /></span>
                <span className="w-10 shrink-0 text-end text-muted" aria-hidden="true">{many[r]}</span><span className="sr-only">{tx.times(many[r])}</span>
              </li>
            ))}
          </ul>
          <p className="font-medium">{tx.manySays(mine, many[mine])}</p>
        </div>
      )}
    </section>
  );
};

/** One row of flips; its longest stretch is underlined. */
const Row = ({ flips, tx, mark }: { flips: Flips; tx: LuckTexts; mark?: boolean }) => {
  const run = longest(flips);
  return (
    <div className="grid max-w-[34rem] grid-cols-10 gap-x-1 gap-y-1.5 sm:gap-x-1.5" role="img" aria-label={flips.map((f) => (f ? tx.heads : tx.tails)).join(', ')}>
      {flips.map((f, i) => (
        <div key={i} className={cn('flex flex-col items-center border-b-4 pb-1', mark && i >= run.from && i < run.from + run.n ? 'border-accent-500' : 'border-transparent')}>
          <span className={cn('flex aspect-square w-full max-w-10 items-center justify-center rounded-full text-sm font-bold', f ? 'bg-accent-400 text-brand-950' : 'bg-brand-600 text-white')}>{f ? tx.h : tx.t}</span>
        </div>
      ))}
      {!mark && Array.from({ length: FLIPS - flips.length }, (_, i) => <div key={`e${i}`} className="border-b-4 border-transparent pb-1"><span className="block aspect-square w-full max-w-10 rounded-full border-2 border-dashed border-line" /></div>)}
    </div>
  );
};

const Coin = ({ tx }: { tx: LuckTexts }) => {
  const [made, setMade] = useState<Flips>([]);
  const [real, setReal] = useState<Flips | null>(null);
  const said = useRef<HTMLHeadingElement>(null), top = useRef<HTMLHeadingElement>(null);
  const add = (f: boolean) => {
    if (real) return;
    const next = [...made, f];
    setMade(next);
    if (next.length === FLIPS) { setReal(flipCoin()); track({ quizzes: 1 }); play('done'); requestAnimationFrame(() => { said.current?.focus({ preventScroll: true }); said.current?.scrollIntoView({ block: 'nearest' }); }); }
  };
  if (real) {
    const l = looks(made), of100 = l.share < 0.01 ? '<1' : String(Math.round(l.share * 100));
    return (
      <section className={cn(card, 'animate-fade-in space-y-5')}>
        <div className="space-y-1.5">
          <h2 ref={said} tabIndex={-1} className="scroll-mt-24 text-balance font-display text-xl font-bold outline-none">{l.is === 'real' ? tx.ok : tx[l.is](of100)}</h2>
          <p className="text-muted">{tx.coinWhy}</p>
        </div>
        {([[tx.mine, made], [tx.real, real]] as const).map(([name, flips]) => (
          <div key={name} className="space-y-1.5">
            <h3 className="font-semibold">{name}</h3>
            <Row flips={flips} tx={tx} mark />
            <p className="text-sm text-muted">{tx.stretch(longest(flips).n)}. {tx.switched(switches(flips), FLIPS - 1)}.</p>
          </div>
        ))}
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => { setMade([]); setReal(null); requestAnimationFrame(() => top.current?.focus()); }}>{tx.otherRow}</Button>
          <Button variant="secondary" onClick={() => setReal(flipCoin())}>{tx.otherCoin}</Button>
        </div>
      </section>
    );
  }
  return (
    <section className={cn(card, 'space-y-5')}>
      <div>
        <h2 ref={top} tabIndex={-1} className="font-display text-xl font-bold outline-none">{tx.fake}</h2>
        <p className="text-muted">{tx.fakeHow(FLIPS)}</p>
      </div>
      <Row flips={made} tx={tx} />
      <div className="flex flex-wrap items-center gap-2">
        <Button size="lg" variant="sun" onClick={() => add(true)}>{tx.heads}</Button>
        <Button size="lg" onClick={() => add(false)}>{tx.tails}</Button>
        <Button size="lg" variant="ghost" disabled={!made.length} onClick={() => setMade(made.slice(0, -1))}>{tx.undo}</Button>
        <span className="text-sm text-muted" role="status">{tx.left(FLIPS - made.length)}</span>
      </div>
    </section>
  );
};
