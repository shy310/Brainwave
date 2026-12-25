import { useRef, type KeyboardEvent, type PointerEvent } from 'react';
import { cn } from '@/lib/cn';
import { hourOf, wrap } from '@shared/clock';

const at = (angle: number, r: number) => { const a = ((angle - 90) * Math.PI) / 180; return [100 + Math.cos(a) * r, 100 + Math.sin(a) * r]; };
const SHORT = 40, LONG = 61;

/**
 * A clock with one hand or two. The hands belong together, like in a real clock: one turn of the long one moves the
 * short one by one number. `onTurn` makes it one that can be set, by dragging a hand or with the arrow keys.
 */
export const ClockFace = ({ t, one, step = 5, label, says, between, fives, onTurn, className }: {
  t: number; /** Only the short hand. */ one?: boolean; step?: number; label: string; /** The time in words, for a screen reader. */ says?: string;
  /** Lights up the part between the two numbers where the short hand is. */ between?: boolean; /** Writes 5, 10, 15 … around it. */ fives?: boolean;
  onTurn?: (t: number) => void; className?: string;
}) => {
  const svg = useRef<SVGSVGElement>(null);
  /** The hand that is held, and the time without steps, so slow turning adds up. */
  const held = useRef<{ long: boolean; raw: number } | null>(null);
  const long = (wrap(t) % 60) * 6, short = wrap(t) / 2;

  const pointer = (e: PointerEvent) => {
    const box = svg.current!.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * 200 - 100, y = ((e.clientY - box.top) / box.height) * 200 - 100;
    return { x, y, angle: ((Math.atan2(y, x) * 180) / Math.PI + 450) % 360 };
  };
  const down = (e: PointerEvent) => {
    if (!onTurn) return;
    e.preventDefault();
    svg.current!.setPointerCapture(e.pointerId);
    svg.current!.focus({ preventScroll: true });
    const p = pointer(e), far = (angle: number, r: number) => { const [x, y] = at(angle, r); return Math.hypot(p.x + 100 - x, p.y + 100 - y); };
    held.current = { long: !one && far(long, LONG) <= far(short, SHORT), raw: wrap(t) };
    move(e);
  };
  const move = (e: PointerEvent) => {
    const h = held.current;
    if (!h || !onTurn) return;
    const { angle } = pointer(e), full = h.long ? 60 : 720, to = (angle / 360) * full;
    // The short way round: past twelve the hour goes on.
    h.raw += ((((to - h.raw) % full) + full * 1.5) % full) - full / 2;
    const next = wrap(Math.round(h.raw / step) * step);
    if (next !== wrap(t)) onTurn(next);
  };
  const key = (e: KeyboardEvent) => {
    const by = ({ ArrowUp: step, ArrowRight: step, ArrowDown: -step, ArrowLeft: -step, PageUp: 60, PageDown: -60 } as Record<string, number>)[e.key];
    if (!by || !onTurn) return;
    e.preventDefault();
    onTurn(wrap(t + by));
  };

  const h = hourOf(t) % 12, [ax, ay] = at(h * 30, 92), [bx, by] = at(h * 30 + 30, 92);
  const turning = 'transition-transform duration-300 ease-[var(--ease-out)] motion-reduce:transition-none';
  return (
    <svg ref={svg} viewBox="0 0 200 200" direction="ltr" data-testid="clock" data-time={wrap(t)}
      className={cn('block select-none rounded-full', onTurn && 'cursor-grab touch-none active:cursor-grabbing', className)}
      {...(onTurn ? { role: 'slider', tabIndex: 0, 'aria-label': label, 'aria-valuemin': 0, 'aria-valuemax': 719, 'aria-valuenow': wrap(t), 'aria-valuetext': says, onKeyDown: key, onPointerDown: down, onPointerMove: move, onPointerUp: () => { held.current = null; }, onPointerCancel: () => { held.current = null; } }
        : { role: 'img', 'aria-label': says ? `${label}: ${says}` : label })}>
      <circle cx="100" cy="100" r="98" fill="#fff" stroke="#febf46" strokeWidth="4" />
      {between && <path d={`M100 100L${ax} ${ay}A92 92 0 0 1 ${bx} ${by}Z`} fill="#febf46" fillOpacity="0.55" data-between={h || 12} />}
      <g stroke="#0b2559" strokeLinecap="round">
        {Array.from({ length: 60 }, (_, i) => { const big = i % 5 === 0; if (one && !big) return null; const [x1, y1] = at(i * 6, 93), [x2, y2] = at(i * 6, big ? 87 : 90.5); return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth={big ? 2.4 : 1} strokeOpacity={big ? 1 : 0.45} />; })}
      </g>
      <g fill="#0b2559" fontFamily="Rubik Variable, sans-serif" fontWeight="700" textAnchor="middle">
        {Array.from({ length: 12 }, (_, i) => { const [x, y] = at(i * 30 + 30, 78); return <text key={i} x={x} y={y + (fives ? 5 : 6)} fontSize={fives ? 14 : 18}>{i + 1}</text>; })}
        {fives && Array.from({ length: 12 }, (_, i) => { const [x, y] = at(i * 30 + 30, 60); return <text key={i} x={x} y={y + 3} fontSize="9" fill="#0052be">{(i * 5 + 5) % 60 || 0}</text>; })}
      </g>
      {/* Turned without going round the wrong way: while a hand is dragged there is no transition. */}
      {!one && <g style={{ transform: `rotate(${long}deg)`, transformOrigin: '100px 100px' }} className={cn(!onTurn && turning)} data-hand="long"><path d={`M100 112V${100 - LONG}`} stroke="#0b2559" strokeWidth="5" strokeLinecap="round" />{onTurn && <circle cx="100" cy={100 - LONG + 3} r="5.5" fill="#0b2559" />}</g>}
      <g style={{ transform: `rotate(${short}deg)`, transformOrigin: '100px 100px' }} className={cn(!onTurn && turning)} data-hand="short"><path d={`M100 110V${100 - SHORT}`} stroke="#0064e6" strokeWidth="10" strokeLinecap="round" /><path d={`M89 ${106 - SHORT}L100 ${90 - SHORT}L111 ${106 - SHORT}Z`} fill="#0064e6" stroke="#0064e6" strokeWidth="3" strokeLinejoin="round" /></g>
      <circle cx="100" cy="100" r="7" fill="#febf46" stroke="#0b2559" strokeWidth="2.5" />
    </svg>
  );
};
