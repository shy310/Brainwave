import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Play, RotateCcw } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { useHideTabBar } from '@/app/chrome';
import { cn } from '@/lib/cn';
import { play } from '@/lib/sound';
import { Button } from '@/ui/Button';
import { linkButton } from '@/ui/linkButton';
import { LiveWave } from '@/ui/LiveWave';
import { Segmented } from '@/ui/Segmented';
import { track } from '@/features/stats/activity';
import { FAR, READINGS, SECONDS, TRIP_ROUNDS, legsOf, missOf, mixed, placeAt, storyOf, tripsFor, type Reading, type Trip } from '@shared/tripGame';
import { GameHead } from './GameHead';
import { TRIP_TEXTS, type TripTexts } from './tripTexts';
import { showAfter } from './showAfter';
import { Heading, Mark, Onward, Path, board, card, useWalk, type RoundProps } from './tripParts';
import { SpeedRound } from './SpeedRound';

type Mode = 'draw' | 'read' | 'speed';
const MODES = ['draw', 'read', 'speed'] as const;
/** Draw the walk: turn a walk into a distance–time graph and back. Needs no lectures; nothing counts down. */
export default function TripPage() {
  const { t, locale } = useI18n();
  const tx = TRIP_TEXTS[locale];
  useHideTabBar();
  const [params] = useSearchParams();
  const [mode, setMode] = useState<Mode>(MODES.find((m) => m === params.get('what')) ?? 'draw');
  const [round, setRound] = useState(0);
  const go = (m: Mode) => { setMode(m); setRound((r) => r + 1); };
  return (
    <div className="mx-auto max-w-2xl space-y-4 short:space-y-2 lg:max-w-4xl">
      <GameHead name={t.game.trip.name} className="short:sr-only" />
      <Segmented<Mode> fill label={tx.mode} value={mode} onChange={go} options={MODES.map((m) => ({ value: m, label: tx.modes[m] }))} />
      <Rounds key={round} mode={mode} tx={tx} go={go} />
    </div>
  );
}

const Rounds = ({ mode, tx, go }: { mode: Mode; tx: TripTexts; go: (m: Mode) => void }) => {
  const [trips] = useState(() => tripsFor());
  const [n, setN] = useState(0);
  const [first, setFirst] = useState(0);
  if (n >= TRIP_ROUNDS) return <Done tx={tx} mode={mode} title={tx.done(first, TRIP_ROUNDS)} go={go} />;
  const round = { n, trip: trips[n], tx, onFirst: () => setFirst((f) => f + 1), onNext: () => setN(n + 1) };
  const Round = { draw: Draw, read: Read, speed: SpeedRound }[mode];
  return <Round key={n} {...round} />;
};
const Done = ({ tx, mode, title, go }: { tx: TripTexts; mode: Mode; title: string; go: (m: Mode) => void }) => {
  const head = useRef<HTMLHeadingElement>(null);
  const other = ({ draw: 'read', read: 'speed', speed: 'draw' } as const)[mode];
  useEffect(() => { play('done'); track({ quizzes: 1 }); head.current?.focus({ preventScroll: true }); }, []);
  return (
    <section className={cn(card, 'animate-fade-in space-y-5 text-center')}>
      <LiveWave expression="starry" size={104} className="mx-auto" />
      <div>
        <h2 ref={head} tabIndex={-1} className="font-display text-2xl font-bold outline-none">{title}</h2>
        <p className="mx-auto mt-1 max-w-prose text-muted">{tx.doneBody[mode]}</p>
      </div>
      <div className="mx-auto flex max-w-md flex-col gap-2">
        <Button size="lg" onClick={() => go(other)}>{{ draw: tx.toDraw, read: tx.toRead, speed: tx.toSpeed }[other]}</Button>
        <Button size="lg" variant="secondary" icon={<RotateCcw className="size-4" />} onClick={() => go(mode)}>{tx.again}</Button>
        <Link to="/videos/example-walk" className={cn(linkButton, 'text-brand-700 hover:bg-surface-2 dark:text-brand-300')}>{tx.lesson}</Link>
      </div>
    </section>
  );
};

const L = 30, TOP = 12, CELL = 48, UP = 29, W = L + SECONDS * CELL + 14, H = TOP + FAR * UP + 43;
const x = (s: number) => L + s * CELL, y = (m: number) => TOP + (FAR - m) * UP;
const line = (trip: Trip) => trip.map((m, s) => `${s ? 'L' : 'M'}${x(s)} ${y(m)}`).join('');

/** Distance over time. With `onDraw` its seven points can be dragged, tapped into place, or moved with the arrow keys. */
const Graph = ({ drawn, truth, t, tx, onDraw }: { drawn?: Trip; truth?: Trip; t: number | null; tx: TripTexts; onDraw?: (s: number, m: number) => void }) => {
  const box = useRef<SVGSVGElement>(null);
  const [held, setHeld] = useState(false);
  const put = (e: PointerEvent) => {
    const r = box.current!.getBoundingClientRect(), k = W / r.width;
    const s = Math.round(((e.clientX - r.left) * k - L) / CELL), m = Math.round(FAR - ((e.clientY - r.top) * k - TOP) / UP);
    onDraw!(Math.max(0, Math.min(SECONDS, s)), Math.max(0, Math.min(FAR, m)));
  };
  const key = (e: KeyboardEvent, s: number) => {
    const by: Record<string, number> = { ArrowUp: 1, ArrowDown: -1, PageUp: 2, PageDown: -2, Home: -FAR, End: FAR };
    if (!by[e.key]) return;
    e.preventDefault();
    onDraw!(s, Math.max(0, Math.min(FAR, drawn![s] + by[e.key])));
  };
  return (
    <svg ref={box} viewBox={`0 0 ${W} ${H}`} direction="ltr" className={cn('mx-auto block w-full max-w-[34rem] select-none short:max-w-[16.5rem] lg:max-w-[clamp(16rem,calc(145vh-44rem),34rem)]', onDraw && 'cursor-pointer touch-none')} data-testid="graph"
      {...(onDraw ? { role: 'group', 'aria-label': tx.graph } : { 'aria-hidden': true })}
      onPointerDown={onDraw && ((e) => { e.currentTarget.setPointerCapture(e.pointerId); setHeld(true); put(e); })}
      onPointerMove={onDraw && held ? put : undefined} onPointerUp={() => setHeld(false)} onPointerCancel={() => setHeld(false)}>
      <g stroke="#fff" strokeOpacity="0.16" aria-hidden="true">
        {Array.from({ length: SECONDS + 1 }, (_, s) => <path key={`s${s}`} d={`M${x(s)} ${y(FAR)}V${y(0)}`} />)}
        {Array.from({ length: FAR + 1 }, (_, m) => <path key={`m${m}`} d={`M${x(0)} ${y(m)}H${x(SECONDS)}`} />)}
      </g>
      <path d={`M${x(0)} ${y(FAR)}V${y(0)}H${x(SECONDS)}`} fill="none" stroke="#fff" strokeWidth="2" aria-hidden="true" />
      <g fill="#fff" fontSize="12.5" className="font-sans tabular-nums" aria-hidden="true">
        {Array.from({ length: SECONDS + 1 }, (_, s) => <text key={s} x={x(s)} y={y(0) + 19} textAnchor="middle">{s}</text>)}
        {Array.from({ length: FAR }, (_, m) => <text key={m} x={L - 8} y={y(m + 1) + 4} textAnchor="end">{m + 1}</text>)}
        <text x={x(SECONDS / 2)} y={H - 6} textAnchor="middle" fontWeight="600">{tx.time}</text>
      </g>
      {truth && <path d={line(truth)} fill="none" stroke="#febf46" strokeWidth={drawn ? 9 : 5} strokeLinejoin="round" strokeLinecap="round" data-line="wave" />}
      {drawn && <path d={line(drawn)} fill="none" stroke="#80b8ff" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" data-line="you" />}
      {t !== null && (
        <g aria-hidden="true">
          <path d={`M${x(t)} ${y(FAR)}V${y(0)}`} stroke="#fff" strokeWidth="2" strokeDasharray="4 4" />
          {truth && <circle cx={x(t)} cy={y(placeAt(truth, t))} r="7" fill="#febf46" stroke="#fff" strokeWidth="2" />}
          {!truth && drawn && <circle cx={x(t)} cy={y(placeAt(drawn, t))} r="7" fill="#80b8ff" stroke="#fff" strokeWidth="2" />}
        </g>
      )}
      {onDraw && drawn!.map((m, s) => (
        <g key={s} role="slider" tabIndex={0} aria-orientation="vertical" aria-label={tx.point(s)} aria-valuemin={0} aria-valuemax={FAR} aria-valuenow={m} aria-valuetext={tx.metres(String(m))} onKeyDown={(e) => key(e, s)}
          className="group outline-none">
          <circle cx={x(s)} cy={y(m)} r="15" fill="transparent" className="group-focus-visible:fill-white/25" />
          <circle cx={x(s)} cy={y(m)} r="8.5" fill="#fff" stroke="#80b8ff" strokeWidth="4" />
        </g>
      ))}
    </svg>
  );
};
const Axis = ({ tx }: { tx: TripTexts }) => <p dir="ltr" className="px-1 text-sm font-semibold" aria-hidden="true">{tx.distance}</p>;

const Draw = ({ n, trip, tx, onFirst, onNext }: RoundProps) => {
  const [drawn, setDrawn] = useState<Trip>(() => trip.map(() => 0));
  const [seen, setSeen] = useState(false);
  const [now, setNow] = useState<'rest' | 'watching' | 'comparing'>('rest');
  const [said, setSaid] = useState<ReturnType<typeof missOf> | 'fits' | 'shown' | 'none'>('none');
  const [misses, setMisses] = useState(0);
  const { t, start, clear } = useWalk();
  const top = useRef<HTMLDivElement>(null), onward = useRef<HTMLButtonElement>(null);
  const over = said === 'fits' || said === 'shown', busy = now !== 'rest';
  const again = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (over) showAfter(top.current, onward.current); }, [over]);
  useEffect(() => { if (misses) showAfter(top.current, again.current); }, [misses]);

  const watch = () => { setNow('watching'); setSaid('none'); start(() => { setNow('rest'); setSeen(true); }); };
  const walk = () => {
    setNow('comparing'); setSaid('none');
    start(() => {
      const miss = missOf(trip, drawn);
      setNow('rest'); setSaid(miss ?? 'fits');
      play(miss ? 'wrong' : 'right');
      if (miss) setMisses((k) => k + 1); else if (!misses) onFirst();
    });
  };
  const change = (s: number, m: number) => {
    if (drawn[s] === m) return;
    setDrawn(drawn.map((v, i) => (i === s ? m : v)));
    if (said !== 'none') setSaid('none');
    clear();
  };
  const compared = now === 'comparing' || (said !== 'none' && t !== null);
  return (
    <section className="space-y-3 short:space-y-2">
      <Heading n={n} title={tx.draw} body={tx.drawBody} later={!seen} tx={tx} />
      <div ref={top} className={cn(board, 'space-y-2 lg:grid lg:grid-cols-[2fr_3fr] lg:items-center lg:gap-6 lg:space-y-0')}>
        <Path tx={tx} t={t} walkers={[{ who: 'wave', trip }, { who: 'you', trip: drawn, waits: !compared }]} />
        <div className="space-y-2">
          <Axis tx={tx} />
        <Graph tx={tx} drawn={drawn} truth={over ? trip : undefined} t={compared ? t : null} onDraw={busy || over ? undefined : change} />
        </div>
      </div>
      <p role="status" className="sr-only">{seen && !busy && said === 'none' ? tx.walked(trip) : ''}</p>
      {over ? (
        <>
          <div role="status" className={cn(card, 'flex animate-fade-in items-center gap-3')}>
            {said === 'fits' && <Mark ok />}<p className="font-semibold">{said === 'fits' ? tx.fits : tx.shown}</p>
          </div>
          <Button ref={onward} size="lg" className="w-full sm:w-auto" onClick={onNext}>{n + 1 === TRIP_ROUNDS ? tx.result : tx.next}<Onward /></Button>
        </>
      ) : (
        <>
          {typeof said === 'object' && said && <div role="status" className={cn(card, 'flex animate-fade-in items-start gap-3')}><Mark ok={false} /><p className="pt-0.5">{tx.miss(said)}</p></div>}
          <div className="flex flex-wrap gap-2">
            {seen && <Button ref={again} size="lg" className="flex-1" disabled={busy} onClick={walk}>{tx.walk}</Button>}
            <Button size="lg" variant={seen ? 'secondary' : 'primary'} className="flex-1" disabled={busy} onClick={watch} icon={<Play className="size-5" weight="fill" />}>{seen ? tx.watchAgain : tx.watch}</Button>
            {misses > 1 && <Button size="lg" variant="ghost" disabled={busy} onClick={() => { clear(); setSaid('shown'); }}>{tx.show}</Button>}
          </div>
        </>
      )}
    </section>
  );
};

const Read = ({ n, trip, tx, onFirst, onNext }: RoundProps) => {
  const [options] = useState(() => mixed(READINGS[n]));
  const [picked, setPicked] = useState<Reading | null>(null);
  const { t, start } = useWalk();
  const top = useRef<HTMLDivElement>(null), onward = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (picked) showAfter(top.current, onward.current); }, [picked]);
  const choose = (r: Reading) => {
    if (picked) return;
    setPicked(r); play(r === 'right' ? 'right' : 'wrong');
    if (r === 'right') onFirst();
    start(() => {});
  };
  return (
    <section className="space-y-3 short:space-y-2">
      <Heading n={n} title={tx.read} body={tx.readBody} tx={tx} />
      <div ref={top} className={cn(board, 'space-y-2', picked && 'lg:grid lg:grid-cols-[2fr_3fr] lg:items-center lg:gap-6 lg:space-y-0')}>
        {picked && <Path tx={tx} t={t} walkers={[{ who: 'wave', trip }]} />}
        <div className="space-y-2">
          <Axis tx={tx} />
        <p className="sr-only">{legsOf(trip).map((l) => `${tx.now(l.from)}–${tx.now(l.to)}: ${tx.metres(String(trip[l.from]))} → ${tx.metres(String(trip[l.to]))}`).join('; ')}</p>
        <Graph tx={tx} truth={trip} t={picked ? t : null} />
        </div>
      </div>
      <ul className="space-y-2">
        {options.filter((r) => !picked || r === 'right' || r === picked).map((r) => (
          <li key={r}>
            <button type="button" aria-disabled={picked !== null || undefined} onClick={() => choose(r)} data-reading={r}
              className={cn('flex min-h-14 w-full items-center gap-3 rounded-2xl border bg-surface px-4 py-3 text-start font-medium shadow-[var(--shadow-soft)] transition-colors', !picked && 'border-line hover:bg-surface-2', picked && (r === 'right' ? 'border-emerald-600' : 'border-coral-600'))}>
              {picked && <Mark ok={r === 'right'} />}<span>{tx.tell(storyOf(trip, r))}</span>
            </button>
          </li>
        ))}
      </ul>
      {picked && (
        <>
          <p role="status" className={cn(card, 'animate-fade-in')}><strong>{picked === 'right' ? tx.yes : tx.no}</strong> {tx.why[picked]}</p>
          <Button ref={onward} size="lg" className="w-full sm:w-auto" onClick={onNext}>{n + 1 === TRIP_ROUNDS ? tx.result : tx.next}<Onward /></Button>
        </>
      )}
    </section>
  );
};
