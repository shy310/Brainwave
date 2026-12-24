import type { LessonScene, Shape, Stage } from '@shared/videoLesson';
import { INK, useSlide, useStill } from './ink';
import { Label } from './Label';
import { Stroke } from './Board';

/** Areas lie under lines, and points on top of both. */
const DEPTH = ['area', 'square', 'polygon', 'quad', 'triangle', 'circle', 'angle', 'segment', 'point'];
/** Names and numbers stay readable on top of lines and tiles. */
const HALO = '[text-shadow:0_0_0.18em_#0b2559,0_0_0.18em_#0b2559,0_0_0.3em_#0b2559,0_0_0.45em_#0b2559]';
const f = (v: number) => v.toFixed(2);

/** The small strokes that say "these are equal", across a side or an angle's arc. */
const Ticks = ({ n, x, y, dir, len = 1.5, color }: { n: number; x: number; y: number; dir: number; len?: number; color: string }) => (
  <g className="stage-fade" stroke={color} strokeWidth={0.6} strokeLinecap="round">
    {Array.from({ length: Math.min(3, n) }, (_, i) => {
      const off = (i - (Math.min(3, n) - 1) / 2) * 1.2, cx = x + Math.cos(dir) * off, cy = y + Math.sin(dir) * off;
      return <path key={i} d={`M${f(cx - Math.sin(dir) * len)},${f(cy + Math.cos(dir) * len)}L${f(cx + Math.sin(dir) * len)},${f(cy - Math.cos(dir) * len)}`} />;
    })}
  </g>
);

const Drawn = ({ s, still, lit }: { s: Shape; still: boolean; lit: boolean }) => {
  const color = INK[s.color], a = s.at!, width = lit ? 1.15 : 0.7;
  switch (s.shape) {
    case 'point': return <circle cx={a[0]} cy={a[1]} r={lit ? 1.35 : 1.05} fill={color} className={still ? undefined : 'stage-dot'} />;
    case 'circle': {
      const [x, y, r] = a;
      return <Stroke d={`M${f(x)},${f(y - r)}A${r},${r} 0 1 1 ${f(x - 0.01)},${f(y - r)}Z`} color={color} width={width} still={still} fill={`${color}14`} ms={900} />;
    }
    case 'segment': {
      const d = `M${f(a[0])},${f(a[1])}L${f(a[2])},${f(a[3])}`;
      return (
        <>
          {/\bdashed\b/.test(s.given) ? <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray="1.6 1.8" className={still ? undefined : 'stage-fade'} />
            : <Stroke d={d} color={color} width={lit ? 1.4 : 1} still={still} ms={600} />}
          {s.n > 0 && <Ticks n={s.n} x={(a[0] + a[2]) / 2} y={(a[1] + a[3]) / 2} dir={Math.atan2(a[3] - a[1], a[2] - a[0])} color={color} />}
        </>
      );
    }
    case 'angle': {
      const [x, y, x1, y1, x2, y2] = a, r = Math.hypot(x1 - x, y1 - y);
      const turn = (x1 - x) * (y2 - y) - (y1 - y) * (x2 - x), dot = (x1 - x) * (x2 - x) + (y1 - y) * (y2 - y);
      // A right angle has its own sign: a small square.
      if (Math.abs(dot) < r * r * 0.009) {
        const k = 3 / r, p = [x + (x1 - x) * k, y + (y1 - y) * k], q = [x + (x2 - x) * k, y + (y2 - y) * k];
        return <Stroke d={`M${f(p[0])},${f(p[1])}L${f(p[0] + q[0] - x)},${f(p[1] + q[1] - y)}L${f(q[0])},${f(q[1])}`} color={color} width={width} still={still} fill={`${color}3d`} ms={450} />;
      }
      const arc = `A${f(r)},${f(r)} 0 0 ${turn > 0 ? 1 : 0} ${f(x2)},${f(y2)}`;
      const half = Math.atan2(y1 + y2 - 2 * y, x1 + x2 - 2 * x);
      return (
        <>
          <path d={`M${f(x)},${f(y)}L${f(x1)},${f(y1)}${arc}Z`} fill={color} opacity={lit ? 0.5 : 0.3} className={still ? undefined : 'stage-fade'} />
          <Stroke d={`M${f(x1)},${f(y1)}${arc}`} color={color} width={width} still={still} ms={450} />
          {s.n > 0 && <Ticks n={s.n} x={x + Math.cos(half) * r} y={y + Math.sin(half) * r} dir={half + Math.PI / 2} len={1.1} color={color} />}
        </>
      );
    }
    default: {
      const corners = Array.from({ length: a.length / 2 }, (_, i) => `${f(a[i * 2])},${f(a[i * 2 + 1])}`), d = `M${corners.join('L')}Z`;
      const filled = s.shape === 'area' || s.shape === 'square';
      return (
        <>
          <Stroke d={d} color={color} width={width} still={still} fill={`${color}${filled ? (lit ? '66' : '40') : lit ? '2e' : '1c'}`} ms={900} />
          {/* A square whose side is a whole number shows its unit squares, so its area can be counted. */}
          {s.grid && (
            <g stroke={color} strokeWidth={0.28} opacity={0.75} className={still ? undefined : 'stage-fade'}>
              {Array.from({ length: s.grid - 1 }, (_, i) => {
                const t = (i + 1) / s.grid!, on = (p: number, q: number) => `${f(a[p] + (a[q] - a[p]) * t)},${f(a[p + 1] + (a[q + 1] - a[p + 1]) * t)}`;
                return <path key={i} d={`M${on(0, 2)}L${on(6, 4)}M${on(0, 6)}L${on(2, 4)}`} />;
              })}
            </g>
          )}
        </>
      );
    }
  }
};

/** A geometry drawing whose every length and angle is computed (shared/figure.ts), built up while the voice talks about it. */
export const Figure = ({ scene, stage }: { scene: LessonScene; stage: Stage }) => {
  const isStill = useStill(stage.shown);
  // When more is drawn around it, the whole figure moves back to make room, names and all.
  const drawn = scene.shapes.filter((s) => s.at?.length);
  const spots = useSlide(Object.fromEntries(drawn.flatMap((s) => [[s.id, s.at!], ...(s.marks ?? []).map((m) => [`${s.id}/${m.t}`, [m.x, m.y]]), ...(s.lx !== undefined ? [[`${s.id}/`, [s.lx, s.ly]]] : [])])));
  const visible = drawn.filter((s) => stage.shown.has(s.id)).map((s) => ({ ...s, at: spots[s.id] })).sort((a, b) => DEPTH.indexOf(a.shape) - DEPTH.indexOf(b.shape));
  return (
    <>
      <svg viewBox="0 0 100 50" className="absolute inset-0 size-full overflow-visible" aria-hidden="true">
        {visible.map((s) => <Drawn key={s.id} s={s} still={isStill(s.id)} lit={stage.focus === s.id} />)}
      </svg>
      {visible.flatMap((s) => (s.marks ?? []).map((m) => { const [x, y] = spots[`${s.id}/${m.t}`]; return <Label key={`${s.id}-${m.t}`} x={x} y={y} text={m.t} color="#fff" className={HALO} still={isStill(s.id)} />; }))}
      {visible.filter((s) => s.label && s.lx !== undefined).map((s) => { const [x, y] = spots[`${s.id}/`]; return <Label key={s.id} x={x} y={y} w={s.lw} text={s.label} color={INK[s.color]} still={isStill(s.id)} lit={stage.focus === s.id} className={HALO} />; })}
    </>
  );
};
