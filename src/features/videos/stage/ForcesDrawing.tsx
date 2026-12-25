import { useEffect, useMemo, useRef, useState } from 'react';
import { cn } from '@/lib/cn';
import { WAYS, changeOf, filmLength, forcesNow, forcesText, momentAt, netOf, shortN, sumText, untilStop, type Force, type Pushed, type Scale } from '@shared/forces';
import type { Picture as PictureName } from '@shared/pictures';
import { PICTURE } from '../pictures';
import { HALO, INK, stillMotion } from './ink';

/** The thing stands in the middle of the picture and the world goes past, so its arrows can be read while it moves. */
const X = 50, Y = 21, W = 17, H = 9;
/** Seconds of film between two dots of the trail. */
const EVERY = 0.4, SHOWN = 11, REST = 1.4;
/** How far into the film it is for a student who wants no motion, or who came here while the lesson is paused. */
const STILL_AT = 2.4;

/** Seconds of film since the voice let it go. It waits while the lesson is paused, and starts again when the thing gets too fast to follow. */
const useFilm = (going: boolean, length: number, key: string) => {
  const [t, setT] = useState(going && stillMotion() ? STILL_AT : 0), at = useRef<SVGSVGElement>(null);
  useEffect(() => {
    if (!going) { setT(0); return; }
    if (stillMotion()) { setT(Math.min(STILL_AT, length)); return; }
    const paused = () => Boolean(at.current?.closest('[data-still]'));
    let frame = 0, before = performance.now(), gone = paused() ? Math.min(STILL_AT, length) : 0;
    const step = (now: number) => {
      if (!paused()) gone += Math.min(100, now - before) / 1000;
      before = now;
      if (gone > length + REST) gone = 0;
      setT(Math.min(gone, length));
      frame = requestAnimationFrame(step);
    };
    setT(gone);
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [going, length, key]);
  return [t, at] as const;
};

const Arrow = ({ x, y, dx, dy, color, wide: most = 1.7, className }: { x: number; y: number; dx: number; dy: number; color: string; wide?: number; className?: string }) => {
  const long = Math.hypot(dx, dy);
  if (long < 0.3) return null;
  const wide = Math.min(most, long / 2.2), head = wide * 1.7, body = long - head, turn = (Math.atan2(dy, dx) * 180) / Math.PI;
  return <path className={className} transform={`translate(${x} ${y}) rotate(${turn})`} fill={color} d={`M0 ${-wide / 2}H${body}V${-wide * 1.25}L${long} 0L${body} ${wide * 1.25}V${wide / 2}H0Z`} />;
};

/** Where each force starts, and where its name goes. Two that go the same way lie side by side, or one after the other when they go up or down: names need more room across. */
const layArrows = (forces: Force[], perNewton: number) => forces.map((f) => {
  const beside = forces.filter((x) => x.way === f.way), n = beside.indexOf(f), off = beside.length < 2 ? 0 : n ? 2.6 : -2.6, before = beside.slice(0, n).reduce((sum, x) => sum + x.n * perNewton + 0.6, 0);
  const [wx, wy] = WAYS[f.way], long = f.n * perNewton, flat = wx !== 0;
  const x = X + (wx * W) / 2, y = Y + (flat ? off : -wy * (H / 2 + before));
  return { f, x, y, dx: wx * long, dy: -wy * long, flat, side: n && beside.length > 1 ? 1 : -1, name: y - (wy * long) / 2 };
}).map((a, _i, all) => {
  // Two short arrows on top of each other: the outer one's name moves out until both can be read.
  const inner = a.flat || a.side < 0 ? undefined : all.find((b) => b !== a && b.f.way === a.f.way), out = Math.sign(a.dy);
  return inner && Math.abs(a.name - inner.name) < 5.4 ? { ...a, name: inner.name + out * 5.4 } : a;
});

/** `up`: its lower edge is at y (1: its upper edge), however tall the words are. */
const Name = ({ x, y, align, up, children, color, still, lit }: { x: number; y: number; align: 'left' | 'right' | 'middle'; up?: number; children: React.ReactNode; color: string; still: boolean; lit?: boolean }) => (
  <span className="absolute w-max" data-testid="force-name" style={{ left: `${x}%`, top: `${y * 2}%`, transform: `translate(${align === 'middle' ? '-50%' : align === 'right' ? '-100%' : '0'}, ${up ? (up < 0 ? '-100%' : '0') : '-50%'})` }}>
    <span className={cn('block text-[max(0.75rem,3.4cqw)] font-semibold leading-[1.15]', HALO, align === 'middle' ? 'text-center' : align === 'right' ? 'text-right' : 'text-left', !still && 'stage-fade', lit && 'stage-lit')} style={{ color }}>{children}</span>
  </span>
);

/** Specks of the world behind something that flies or falls: without them nobody would see it move. */
const SPECKS = [[6, 9], [19, 31], [31, 6], [38, 40], [57, 12], [66, 44], [73, 27], [88, 8], [94, 37], [12, 46]];
const wrap = (v: number, by: number) => ((v % by) + by) % by;

/** Something that is pushed and pulled: its forces as arrows to scale, all of them together, and how it really moves. Everything is worked out by forces.ts. */
export const ForcesDrawing = ({ pushed: p, scale, going, until, icon, russian, seen = () => true, net, lit = null, still = () => false }: {
  pushed: Pushed; scale: Scale; /** Let it move. */ going: boolean; /** The film ends after this part of the way to standing still. */ until?: number; icon?: string; russian: boolean;
  /** Which forces are drawn. */ seen?: (id: string) => boolean; /** All forces together. */ net: boolean; lit?: string | null; /** What was already there isn't drawn again. */ still?: (id: string) => boolean;
}) => {
  const item = forcesText(p);
  const length = useMemo(() => (until ? untilStop(p, scale) * until : filmLength(p, scale)), [item, scale.join(), until]);
  const [t, svg] = useFilm(going, length, item);
  const { at: [gx, gy], hold } = momentAt(p, scale, t), now = forcesNow(p, hold);
  const arrows = layArrows(now.forces, scale[0]).filter((a) => seen(a.f.id));
  const sum = netOf(now), n = Math.hypot(...sum), unit = russian ? 'Н' : 'N', newtons = (v: number) => `\u2066${shortN(v)} ${unit}\u2069`;
  const floor = Y + H / 2, onFloor = p.place === 'floor', flat = !sum[1] && (onFloor || !now.forces.some((f) => WAYS[f.way][1]));
  // A dot stays behind at equal times. What already moved has come from somewhere: a steady trail.
  const trail: [number, number, number][] = [];
  // What goes up or down has its forces above and below, so its dots lie next to it.
  const beside = !onFloor && (p.way === 'up' || p.way === 'down' || (!p.way && Boolean(sum[1])));
  // Under a second row of names there is room again.
  const low = arrows.some((a) => a.flat && a.side > 0) ? 13 : 3;
  for (let k = Math.floor(t / EVERY + 1e-6); trail.length < SHOWN && (p.way || t > 0); k--) {
    if (k < 0 && !p.way) break;
    const m = k < 0 ? null : momentAt(p, scale, k * EVERY).at, back = k < 0 ? momentAt({ ...p, forces: [] }, scale, -k * EVERY).at : null;
    const [x, y] = m ?? [-back![0], -back![1]];
    trail.push([(beside ? X - W / 2 - 1.7 : X) + x - gx, onFloor ? floor + low : Y - (y - gy), k]);
  }
  const Icon = icon ? PICTURE[icon as PictureName] : undefined;
  // Where nothing has been: the dots lie behind it.
  const column = p.way === 'right' ? 88 : 12;
  const text = net ? sumText(now) : null, start = text && text.length > 14 ? X + Math.sign(sum[0]) * 16 : X;
  return (
    <>
      <svg ref={svg} viewBox="0 0 100 50" direction="ltr" className={cn('absolute inset-0 size-full', !still('') && 'stage-fade')} aria-hidden="true" data-testid="forces" data-forces={item} data-change={changeOf(p)} data-at={gx.toFixed(1)}>
        {onFloor ? (
          <g stroke="#ffffff" strokeOpacity="0.45" strokeWidth="0.45" strokeLinecap="round">
            <path d={`M1 ${floor + 0.25}H99`} />
            {Array.from({ length: 12 }, (_, i) => wrap(i * 9 - gx, 108) - 4).filter((x) => x > 1 && x < 98).map((x, i) => <path key={i} d={`M${x} ${floor + 0.25}l-1.6 1.6`} strokeOpacity="0.4" />)}
          </g>
        ) : SPECKS.map(([x, y], i) => <circle key={i} cx={wrap(x - gx, 104) - 2} cy={wrap(y + gy, 54) - 2} r={i % 3 ? 0.4 : 0.6} fill="#fff" fillOpacity="0.4" />)}
        {trail.map(([x, y, k], i) => x > 0 && x < 100 && y > 0 && y < 50 && <circle key={k} cx={x} cy={y} r="0.95" fill={INK.white} fillOpacity={0.95 - (i / SHOWN) * 0.6} data-testid="trail" />)}
        {arrows.map((a) => <Arrow key={a.f.id} {...a} color={INK.blue} wide={lit === a.f.id ? 2.3 : 1.7} className={cn(!still(a.f.id) && 'stage-fade')} />)}
        <rect x={X - W / 2} y={Y - H / 2} width={W} height={H} rx="1.8" fill="#16397f" stroke="#fff" strokeWidth="0.5" />
        {net && n > 0 && (flat ? <Arrow x={start} y={45} dx={sum[0] * scale[0]} dy={0} color={INK.yellow} wide={2.3} className="stage-fade" /> : <Arrow x={column} y={sum[1] > 0 ? 33 : 13} dx={sum[0] * scale[0]} dy={-sum[1] * scale[0]} color={INK.yellow} wide={2.3} className="stage-fade" />)}
      </svg>
      <span className="absolute grid place-items-center text-white" style={{ left: `${X - W / 2}%`, top: `${(Y - H / 2) * 2}%`, width: `${W}%`, height: `${H * 2}%` }}>
        {Icon ? <Icon weight="bold" className="size-[7.5cqw]" /> : p.said && <span className="whitespace-nowrap text-[max(0.75rem,3.2cqw)] font-extrabold tracking-tight leading-none" dir="ltr">{shortN(p.kg)} {russian ? 'кг' : 'kg'}</span>}
      </span>
      {Icon && p.said && <Name x={2} y={46} align="left" color="#ffffffd9" still><span dir="ltr">m = {shortN(p.kg)} {russian ? 'кг' : 'kg'}</span></Name>}
      {arrows.map(({ f, x, y, dx, flat: level, side, name }) => {
        const body = <><span dir="auto">{f.name}</span>{level ? <br /> : ' '}<span className="tabular-nums">{newtons(f.n)}</span></>, props = { color: INK.blue, still: still(f.id), lit: lit === f.id };
        return level
          ? <Name key={f.id} x={x + Math.sign(dx) * Math.max(9, Math.abs(dx) / 2)} y={y + side * 2.3} up={side} align="middle" {...props}>{body}</Name>
          : <Name key={f.id} x={x + 2.6} y={name} align="left" {...props}>{body}</Name>;
      })}
      {net && <Name x={flat ? start - Math.sign(sum[0]) * 3 : column < X ? 1.5 : 98.5} y={flat ? 45 : sum[1] > 0 ? 40 : 7} align={flat ? (n ? (sum[0] < 0 ? 'left' : 'right') : 'middle') : column < X ? 'left' : 'right'} color={INK.yellow} still={false}>
        <bdi dir="ltr" className="whitespace-nowrap tabular-nums" data-testid="net">{!flat && text && text.length > 12 ? <>{text.split(' = ')[0]} <br />= {text.split(' = ')[1]}</> : text ?? shortN(n)} {unit}</bdi>
      </Name>}
    </>
  );
};
