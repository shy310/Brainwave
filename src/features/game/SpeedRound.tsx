import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { cn } from '@/lib/cn';
import { play } from '@/lib/sound';
import { Button } from '@/ui/Button';
import { FAR, SECONDS, TOP_SPEED, TRIP_ROUNDS, placeAt, speedMissOf, speedsOf, tripOf, type SpeedMiss, type Trip } from '@shared/tripGame';
import { showAfter } from './showAfter';
import { Heading, Mark, Onward, Path, board, card, useWalk, type RoundProps } from './tripParts';
import type { TripTexts } from './tripTexts';

const L = 30, CELL = 48, W = L + SECONDS * CELL + 14;
/** The distance above, the speed below it on the same seconds. */
const TOP = 26, UP = 15, FLOOR = TOP + FAR * UP, SPEED_TOP = FLOOR + 34, STEP = 20, ZERO = SPEED_TOP + TOP_SPEED * STEP, H = ZERO + TOP_SPEED * STEP + 40;
const x = (s: number) => L + s * CELL, y = (m: number) => FLOOR - m * UP, high = (v: number) => ZERO - v * STEP;
/** The line up to this moment, with a corner at every whole second. */
const until = (trip: Trip, t: number) => `M${x(0)} ${y(trip[0])}${trip.map((m, s) => (s && s <= t ? `L${x(s)} ${y(m)}` : '')).join('')}L${x(t)} ${y(placeAt(trip, t))}`;
const steps = (speeds: readonly number[]) => speeds.map((v, s) => `${s ? 'V' : `M${x(0)} `}${high(v)}H${x(s + 1)}`).join('');

const Graphs = ({ trip, speeds, truth, t, tx, onSet }: { trip: Trip; speeds: readonly number[]; truth: boolean; t: number | null; tx: TripTexts; onSet?: (s: number, v: number) => void }) => {
  const box = useRef<SVGSVGElement>(null), id = useId();
  /** The bar being dragged. A finger that slides on takes the next ones along. */
  const [held, setHeld] = useState(false);
  const put = (e: PointerEvent) => {
    const r = box.current!.getBoundingClientRect(), k = W / r.width;
    const s = Math.floor(((e.clientX - r.left) * k - L) / CELL), v = Math.round((ZERO - (e.clientY - r.top) * k) / STEP);
    onSet!(Math.max(0, Math.min(SECONDS - 1, s)), Math.max(-TOP_SPEED, Math.min(TOP_SPEED, v)));
  };
  const key = (e: KeyboardEvent, s: number) => {
    const by: Record<string, number> = { ArrowUp: 1, ArrowDown: -1, PageUp: 2, PageDown: -2, Home: -2 * TOP_SPEED, End: 2 * TOP_SPEED };
    if (!by[e.key]) return;
    e.preventDefault();
    onSet!(s, Math.max(-TOP_SPEED, Math.min(TOP_SPEED, speeds[s] + by[e.key])));
  };
  const mine = tripOf(trip[0], speeds);
  const range = Array.from({ length: 2 * TOP_SPEED + 1 }, (_, i) => i - TOP_SPEED);
  return (
    <svg ref={box} viewBox={`0 0 ${W} ${H}`} direction="ltr" data-testid="graph" className={cn('mx-auto block w-full max-w-[26rem] select-none short:max-w-[19rem] lg:max-w-[clamp(18rem,calc(120vh-36rem),30rem)]', onSet && 'touch-none')}
      {...(onSet ? { role: 'group', 'aria-label': tx.bars } : { 'aria-hidden': true })}>
      <clipPath id={id}><rect x={L - 8} y={TOP - 8} width={W - L + 8} height={FAR * UP + 16} /></clipPath>
      <g fill="#fff" fontSize="13" className="font-sans tabular-nums" aria-hidden="true">
        <text x={2} y={13} fontWeight="600">{tx.distance}</text>
        <text x={2} y={SPEED_TOP - 11} fontWeight="600">{tx.perSecond}</text>
        <text x={x(SECONDS / 2)} y={H - 5} textAnchor="middle" fontWeight="600">{tx.time}</text>
        {[2, 4, 6].map((m) => <text key={m} x={L - 8} y={y(m) + 4} textAnchor="end">{m}</text>)}
        {range.map((v) => <text key={v} x={L - 8} y={high(v) + 4} textAnchor="end">{v < 0 ? `−${-v}` : v}</text>)}
        {Array.from({ length: SECONDS + 1 }, (_, s) => <text key={s} x={x(s)} y={H - 22} textAnchor="middle">{s}</text>)}
      </g>
      <g stroke="#fff" strokeOpacity="0.16" aria-hidden="true">
        {Array.from({ length: SECONDS + 1 }, (_, s) => <path key={`s${s}`} d={`M${x(s)} ${TOP}V${FLOOR}M${x(s)} ${SPEED_TOP}V${high(-TOP_SPEED)}`} />)}
        {Array.from({ length: FAR + 1 }, (_, m) => <path key={`m${m}`} d={`M${x(0)} ${y(m)}H${x(SECONDS)}`} />)}
        {range.map((v) => <path key={`v${v}`} d={`M${x(0)} ${high(v)}H${x(SECONDS)}`} />)}
      </g>
      <path d={`M${x(0)} ${TOP}V${FLOOR}H${x(SECONDS)}M${x(0)} ${SPEED_TOP}V${high(-TOP_SPEED)}M${x(0)} ${ZERO}H${x(SECONDS)}`} fill="none" stroke="#fff" strokeWidth="2" aria-hidden="true" />
      <path d={until(trip, SECONDS)} fill="none" stroke="#febf46" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true" />
      {/* What these speeds add up to grows beside it, second by second. */}
      {t !== null && (
        <g clipPath={`url(#${id})`} aria-hidden="true" data-line="mine">
          <path d={until(mine, t)} fill="none" stroke="#80b8ff" strokeWidth="4" strokeDasharray="1 8" strokeLinejoin="round" strokeLinecap="round" />
          <circle cx={x(t)} cy={y(placeAt(mine, t))} r="7" fill="#80b8ff" stroke="#fff" strokeWidth="2.5" />
        </g>
      )}
      {/* Fingers drag anywhere in the lower graph; the page doesn't scroll away under them. */}
      <g className={cn(onSet && 'cursor-ns-resize')}
        onPointerDown={onSet && ((e) => { e.currentTarget.setPointerCapture(e.pointerId); setHeld(true); put(e); })}
        onPointerMove={onSet && held ? put : undefined} onPointerUp={() => setHeld(false)} onPointerCancel={() => setHeld(false)}>
        <rect x={L} y={SPEED_TOP - 8} width={SECONDS * CELL} height={2 * TOP_SPEED * STEP + 16} fill="transparent" />
        {speeds.map((v, s) => {
          const now = t !== null && Math.min(SECONDS - 1, Math.floor(t)) === s;
          return (
            <g key={s} className="group outline-none" {...(onSet && { role: 'slider', tabIndex: 0, 'aria-orientation': 'vertical' as const, 'aria-label': tx.bar(s + 1), 'aria-valuemin': -TOP_SPEED, 'aria-valuemax': TOP_SPEED, 'aria-valuenow': v, 'aria-valuetext': tx.barValue(v), onKeyDown: (e: KeyboardEvent) => key(e, s) })}>
              <rect x={x(s) + 2} y={SPEED_TOP - 4} width={CELL - 4} height={2 * TOP_SPEED * STEP + 8} rx="6" fill="transparent" className="group-focus-visible:fill-white/20" />
              <rect x={x(s) + 7} y={Math.min(ZERO, high(v))} width={CELL - 14} height={Math.abs(v) * STEP} fill="#80b8ff" fillOpacity={now ? 0.95 : 0.55} />
              <rect x={x(s) + 7} y={high(v) - 4.5} width={CELL - 14} height="9" rx="4.5" fill="#fff" />
            </g>
          );
        })}
      </g>
      {truth && <path d={steps(speedsOf(trip))} fill="none" stroke="#febf46" strokeWidth="4" strokeLinejoin="round" aria-hidden="true" data-line="wave" />}
    </svg>
  );
};

/** The distance graph is given; the student works out how fast the walk is in every second, and walks it to see. */
export const SpeedRound = ({ n, trip, tx, onFirst, onNext }: RoundProps) => {
  const [speeds, setSpeeds] = useState<readonly number[]>(() => Array.from({ length: SECONDS }, () => 0));
  const [walking, setWalking] = useState(false);
  const [said, setSaid] = useState<SpeedMiss | 'fits' | 'shown' | null>(null);
  const [misses, setMisses] = useState(0);
  const { t, start, clear } = useWalk();
  const top = useRef<HTMLDivElement>(null), onward = useRef<HTMLButtonElement>(null), again = useRef<HTMLButtonElement>(null);
  const over = said === 'fits' || said === 'shown';
  useEffect(() => { if (over) showAfter(top.current, onward.current); }, [over]);
  useEffect(() => { if (misses) showAfter(top.current, again.current); }, [misses]);

  const walk = () => {
    setWalking(true); setSaid(null);
    start(() => {
      const miss = speedMissOf(trip, speeds);
      setWalking(false); setSaid(miss ?? 'fits');
      play(miss ? 'wrong' : 'right');
      if (miss) setMisses((k) => k + 1); else if (!misses) onFirst();
    });
  };
  const change = (s: number, v: number) => {
    if (speeds[s] === v) return;
    setSpeeds(speeds.map((old, i) => (i === s ? v : old)));
    setSaid(null);
    clear();
  };
  return (
    <section className="space-y-3 short:space-y-2">
      <Heading n={n} title={tx.speed} body={tx.speedBody} later={n > 0 || misses > 0} tx={tx} />
      <div ref={top} className={cn(board, 'space-y-2 lg:grid lg:grid-cols-[2fr_3fr] lg:items-center lg:gap-6 lg:space-y-0')}>
        <div className="max-sm:hidden"><Path tx={tx} t={t} walkers={[{ who: 'wave', trip }, { who: 'you', trip: tripOf(trip[0], speeds) }]} /></div>
        <Graphs trip={trip} speeds={speeds} truth={said === 'shown'} t={t} tx={tx} onSet={walking || over ? undefined : change} />
      </div>
      <p className="sr-only">{tx.walked(trip)}</p>
      {over ? (
        <>
          <div role="status" className={cn(card, 'flex animate-fade-in items-center gap-3')}>
            {said === 'fits' && <Mark ok />}<p className="font-semibold">{said === 'fits' ? tx.speedFits : tx.speedShown}</p>
          </div>
          <Button ref={onward} size="lg" className="w-full sm:w-auto" onClick={onNext}>{n + 1 === TRIP_ROUNDS ? tx.result : tx.next}<Onward /></Button>
        </>
      ) : (
        <>
          {typeof said === 'object' && said && <div role="status" className={cn(card, 'flex animate-fade-in items-start gap-3')}><Mark ok={false} /><p className="pt-0.5">{tx.speedMiss(said)}</p></div>}
          <div className="flex flex-wrap gap-2">
            <Button ref={again} size="lg" className="flex-1" disabled={walking || speeds.every((v) => v === 0)} onClick={walk}>{tx.walkSpeeds}</Button>
            {misses > 1 && <Button size="lg" variant="ghost" disabled={walking} onClick={() => { clear(); setSaid('shown'); }}>{tx.show}</Button>}
          </div>
        </>
      )}
    </section>
  );
};
