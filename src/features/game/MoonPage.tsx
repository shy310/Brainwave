import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { ArrowRight, RotateCcw } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { useHideTabBar } from '@/app/chrome';
import { cn } from '@/lib/cn';
import { play } from '@/lib/sound';
import { Button } from '@/ui/Button';
import { linkButton } from '@/ui/linkButton';
import { reducedMotion } from '@/ui/motion';
import { LiveWave } from '@/ui/LiveWave';
import { track } from '@/features/stats/activity';
import { useGlide } from '@/features/videos/stage/ink';
import { MoonFace, MoonRound, Sunlight } from '@/features/videos/stage/SkyDrawing';
import { MONTH_DAYS, MOON_ROUNDS, SKY, SKY_WORDS, forwards, missOf, moonRounds, nearest, sideOf, type SkyStop } from '@shared/sky';
import { GameHead } from './GameHead';
import { MOON_TEXTS } from './moonTexts';
import { showAfter } from './showAfter';

const card = 'rounded-[var(--radius-card)] bg-surface p-4 shadow-[var(--shadow-soft)] sm:p-6';
const layout = 'grid grid-cols-1 items-start gap-4 md:grid-cols-2';
/** How far from the Earth the Moon goes round, in a picture 50 wide. */
const R = 17.5;

/** Where is the Moon? First push it round and look, then find its place for a moon in the sky. Needs no lectures, and has no clock. */
export default function MoonPage() {
  const { t } = useI18n();
  const [round, setRound] = useState(0);
  useHideTabBar();
  return (
    <div className="mx-auto max-w-4xl space-y-4 short:space-y-2">
      <GameHead name={t.game.moon.name} className="short:sr-only" />
      {round ? <Find key={round} onAgain={() => setRound(round + 1)} onLook={() => setRound(0)} /> : <Look onStart={() => setRound(1)} />}
    </div>
  );
}

/** From above, with the sunlight from the left. On a phone it leaves room for the question. */
const Space = ({ at, small, children }: { at: number | null; /** Nothing to tap in it: on a short phone it can be smaller. */ small?: boolean; children?: ReactNode }) => {
  const { locale } = useI18n();
  const w = SKY_WORDS[locale];
  return (
    <div className="rounded-[var(--radius-card)] bg-[#0b2559] p-3 text-white shadow-[var(--shadow-soft)]">
      <div className="flex justify-between gap-3 text-sm text-white/80" dir="ltr"><bdi className="text-accent-300">{w.sunlight}</bdi><bdi>{w.space}</bdi></div>
      <div className={cn('relative mx-auto aspect-[50/43] w-full max-w-[min(26rem,46dvh)] md:max-w-[26rem]', small && 'short:max-w-[33dvh]')} dir="ltr">
        <svg viewBox="0 3.5 50 43" className="absolute inset-0 size-full" aria-hidden="true"><Sunlight /><g transform="translate(27 25)"><MoonRound at={at ?? 0} r={R} look={at !== null} moon={at !== null} /></g></svg>
        {children}
      </div>
    </div>
  );
};
const Face = ({ at, className }: { at: number; className?: string }) => (
  <svg viewBox="-11 -11 22 22" className={cn('shrink-0 rounded-2xl bg-[#0b2559] p-1.5', className)} aria-hidden="true"><MoonFace at={at} r={10} /></svg>
);

const Look = ({ onStart }: { onStart: () => void }) => {
  const { locale } = useI18n();
  const tx = MOON_TEXTS[locale];
  const [day, setDay] = useState(4);
  const at = 180 + (day / MONTH_DAYS) * 360, stop = nearest('moon', at);
  return (
    <div className={cn(layout, 'short:gap-2')}>
      <Space at={at} small />
      <div className={cn(card, 'space-y-4 short:space-y-2')}>
        <div className="flex items-center gap-4">
          <Face at={at} className="size-24 short:size-16 sm:size-32" />
          <div className="min-w-0">
            <p className="text-sm text-muted">{SKY_WORDS[locale].earth}</p>
            <p className="font-display text-xl font-bold first-letter:uppercase" data-testid="moon-name">{stop.name[locale]}</p>
            <p className="text-muted">{tx.dayOf(day)}</p>
          </div>
        </div>
        <label className="block space-y-1 short:space-y-0">
          <span className="font-semibold">{tx.day}</span>
          <input type="range" min={0} max={29} step={1} value={day} onChange={(e) => setDay(Number(e.target.value))} aria-valuetext={`${tx.dayOf(day)}: ${stop.name[locale]}`} className="block h-11 w-full cursor-pointer accent-brand-600" />
        </label>
        <p className="short:text-sm">{tx.lookBody}</p>
        <Button size="lg" onClick={onStart}>{tx.start}</Button>
        <p className="text-sm text-muted">{tx.note}</p>
      </div>
    </div>
  );
};

const Find = ({ onAgain, onLook }: { onAgain: () => void; onLook: () => void }) => {
  const { locale } = useI18n();
  const tx = MOON_TEXTS[locale];
  const moons = useMemo(() => moonRounds(), []);
  const [n, setN] = useState(0);
  const [tries, setTries] = useState<SkyStop[]>([]);
  const [shown, setShown] = useState(false);
  const [first, setFirst] = useState(0);
  const board = useRef<HTMLDivElement>(null), onward = useRef<HTMLButtonElement>(null), head = useRef<HTMLHeadingElement>(null), said = useRef<HTMLDivElement>(null);
  const over = n >= MOON_ROUNDS, target = moons[Math.min(n, MOON_ROUNDS - 1)], last = tries.at(-1), solved = last?.id === target.id, done = solved || shown;
  const put = shown ? target : last;
  // It takes the way it really goes, from where it is now.
  const place = useRef<number | null>(null);
  if (!put) place.current = null;
  else place.current = place.current === null ? put.at : forwards(place.current, put.at);
  const goal = place.current ?? 0, glide = useGlide({ moon: { x: goal, y: 0 } }).moon.x;
  const at = put ? (tries.length + Number(shown) > 1 ? glide : put.at) : null;

  useEffect(() => { if (done) showAfter(board.current, onward.current); }, [done]);
  useEffect(() => { said.current?.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' }); }, [tries.length]);
  useEffect(() => { head.current?.focus({ preventScroll: true }); if (over) { play('done'); track({ quizzes: 1 }); } }, [n, over]);

  const pick = (stop: SkyStop) => {
    if (done || last?.id === stop.id) return;
    const ok = stop.id === target.id;
    play(ok ? 'right' : 'wrong');
    if (ok && !tries.length) setFirst(first + 1);
    setTries([...tries, stop]);
  };
  const next = () => { setN(n + 1); setTries([]); setShown(false); };

  if (over) return (
    <section className={cn(card, 'animate-fade-in mx-auto max-w-md space-y-4 text-center')}>
      <LiveWave expression="starry" size={120} className="mx-auto" />
      <h2 ref={head} tabIndex={-1} className="font-display text-2xl font-bold outline-none">{tx.done(first, MOON_ROUNDS)}</h2>
      <p className="text-lg text-muted">{tx.doneBody}</p>
      <div className="flex flex-col gap-2">
        <Button size="lg" onClick={onAgain} icon={<RotateCcw className="size-4" />}>{tx.again}</Button>
        <Link to="/videos/example-moon" className={cn(linkButton, 'border border-line bg-surface hover:bg-surface-2')}>{tx.lesson}</Link>
        <Button variant="ghost" onClick={onLook}>{tx.back}</Button>
      </div>
    </section>
  );
  const miss = last && !solved ? missOf(target, last) : null;
  return (
    <div className={cn(layout, 'md:grid-rows-[auto_1fr]')}>
      <div className="flex items-center gap-4 md:order-2 md:col-start-2">
        <Face at={target.at} className="size-24 sm:size-32" />
        <div className="min-w-0 space-y-1">
          <p className="text-sm text-muted">{tx.step(n + 1, MOON_ROUNDS)}</p>
          <h2 ref={head} tabIndex={-1} className="font-display text-xl font-bold outline-none first-letter:uppercase" data-testid="moon-asked" data-stop={target.id}>{target.name[locale]}</h2>
          <p>{tx.askBody}</p>
        </div>
      </div>
      <div ref={board} className="md:order-1 md:row-span-2">
        <Space at={at}>
          <div role="group" aria-label={tx.places}>
            {SKY.moon.map((s, i) => {
              const a = (s.at * Math.PI) / 180, here = put?.id === s.id;
              return (
                <button key={s.id} type="button" aria-label={tx.place(i + 1)} aria-pressed={here} aria-disabled={done || undefined} data-place={s.id} onClick={() => pick(s)}
                  className={cn('group absolute flex size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full sm:size-14', done && 'pointer-events-none')}
                  style={{ left: `${(27 + Math.cos(a) * R) * 2}%`, top: `${((21.5 - Math.sin(a) * R) / 43) * 100}%` }}>
                  {!here && !done && <span className="size-6 rounded-full border-2 border-dashed border-white/80 bg-[#0b2559] transition-colors group-hover:border-solid group-hover:bg-white/25 sm:size-7" />}
                </button>
              );
            })}
          </div>
        </Space>
      </div>
      <div className="space-y-3 md:order-3 md:col-start-2">
        <div role="status">
          {done ? <p key="done" className="animate-fade-in"><strong>{solved ? tx.right : tx.shown}</strong> {tx.why[sideOf(target)]}</p> : last && (
            <div key={last.id} ref={said} className="animate-fade-in flex scroll-mb-4 items-center gap-3">
              <Face at={last.at} className="size-16" />
              <p className="min-w-0"><strong>{tx.from}</strong> {last.name[locale]}. {miss ? tx[miss] : tx.try}</p>
            </div>
          )}
        </div>
        {done ? <Button ref={onward} size="lg" onClick={next} icon={<ArrowRight className="size-4 rtl:-scale-x-100" />}>{n + 1 === MOON_ROUNDS ? tx.result : tx.next}</Button>
          : tries.length > 1 && <Button variant="secondary" onClick={() => setShown(true)}>{tx.show}</Button>}
      </div>
    </div>
  );
};
