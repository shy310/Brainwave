import type { CSSProperties } from 'react';
import { arrowEnds, boxOf, dotGrid, moveShape } from '@shared/board';
import { parsePoints, type LessonScene, type Shape, type Stage } from '@shared/videoLesson';
import type { Picture } from '@shared/pictures';
import { cn } from '@/lib/cn';
import { PICTURE } from '../pictures';
import { INK, useGlide, useStill } from './ink';
import { Label } from './Label';

/** A soft curve through the points, the way a hand draws. */
const smooth = (p: { x: number; y: number }[]) => {
  const closed = p.length > 3 && Math.hypot(p[0].x - p[p.length - 1].x, p[0].y - p[p.length - 1].y) < 1.5;
  // Few points are corners (a triangle, a roof); many are a curve.
  if (p.length < 6) return `M${p.map((q) => `${q.x},${q.y}`).join('L')}${closed ? 'Z' : ''}`;
  let d = `M${p[0].x},${p[0].y}`;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] ?? (closed ? p[p.length - 2] : p[i]), b = p[i], c = p[i + 1], e = p[i + 2] ?? (closed ? p[1] : c);
    d += `C${b.x + (c.x - a.x) / 6},${b.y + (c.y - a.y) / 6} ${c.x - (e.x - b.x) / 6},${c.y - (e.y - b.y) / 6} ${c.x},${c.y}`;
  }
  return d;
};

/** A line that is drawn, with the pen's tip running along it. */
export const Stroke = ({ d, color, width = 0.7, still, fill = 'none', ms = 700 }: { d: string; color: string; width?: number; still?: boolean; fill?: string; ms?: number }) => (
  <>
    <path d={d} fill={fill} stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" pathLength={1}
      className={still ? undefined : 'stage-draw'} style={{ animationDuration: `${ms}ms` }} />
    {!still && <circle r={1} fill="#fff" className="stage-pen" style={{ offsetPath: `path("${d}")`, animationDuration: `${ms}ms` }} />}
  </>
);

const Drawn = ({ s, find, still, lit }: { s: Shape; find: (id: string) => Shape | undefined; still: boolean; lit: boolean }) => {
  const color = INK[s.color];
  const { x, y, w, h } = boxOf(s);
  switch (s.shape) {
    case 'arrow': {
      const l = arrowEnds(s, find);
      const angle = (Math.atan2(l.y2 - l.y1, l.x2 - l.x1) * 180) / Math.PI;
      return (
        <g>
          <Stroke d={`M${l.x1},${l.y1}L${l.x2},${l.y2}`} color={color} width={lit ? 1.1 : 0.7} still={still} ms={450} />
          <g transform={`translate(${l.x2} ${l.y2}) rotate(${angle})`}>
            <path d="M-2.6,-1.7L0.4,0L-2.6,1.7" fill="none" stroke={color} strokeWidth={lit ? 1.1 : 0.7} strokeLinecap="round" strokeLinejoin="round" className={still ? undefined : 'stage-head'} />
          </g>
        </g>
      );
    }
    case 'path': return <Stroke d={smooth(parsePoints(s.points))} color={color} still={still} ms={1100} width={0.8} />;
    case 'circle': {
      const r = w / 2;
      return <Stroke d={`M${x},${y - r}A${r},${r} 0 1 1 ${x - 0.01},${y - r}Z`} color={color} still={still} fill={`${color}24`} />;
    }
    case 'box': {
      const r = 2, l = x - w / 2, t = y - h / 2;
      return <Stroke d={`M${l + r},${t}h${w - 2 * r}a${r},${r} 0 0 1 ${r},${r}v${h - 2 * r}a${r},${r} 0 0 1 ${-r},${r}h${-(w - 2 * r)}a${r},${r} 0 0 1 ${-r},${-r}v${-(h - 2 * r)}a${r},${r} 0 0 1 ${r},${-r}Z`} color={color} still={still} fill={`${color}24`} />;
    }
    case 'dots': {
      const g = dotGrid(s.n);
      return (
        <g fill={color}>
          {Array.from({ length: s.n }, (_, i) => (
            <circle key={i} cx={x - w / 2 + g.gap * ((i % g.cols) + 0.5)} cy={y - h / 2 + g.gap * (Math.floor(i / g.cols) + 0.5)} r={1.25} className={still ? undefined : 'stage-dot'} style={{ animationDelay: `${i * 70}ms` }} />
          ))}
        </g>
      );
    }
    case 'fraction': {
      const part = w / s.of, left = x - w / 2, top = y - h / 2;
      return (
        <g className={still ? undefined : 'stage-fade'}>
          {Array.from({ length: s.of }, (_, i) => (
            <rect key={i} x={left + i * part + 0.3} y={top} width={part - 0.6} height={h} rx={1} stroke={color} strokeWidth={0.5} fill={i < s.n ? color : `${color}1f`}
              className={still || i >= s.n ? undefined : 'stage-dot'} style={{ animationDelay: `${300 + i * 140}ms` }} />
          ))}
        </g>
      );
    }
    default: return null;
  }
};

/** A drawing that builds up: pictures, shapes, arrows that stay tied to what they join, and labels. */
export const Board = ({ scene, stage }: { scene: LessonScene; stage: Stage }) => {
  const isStill = useStill(stage.shown);
  const spots = useGlide(Object.fromEntries(scene.shapes.map((s) => { const m = stage.moved.get(s.id); return [s.id, { x: m?.x ?? s.x, y: m?.y ?? s.y }]; })));
  const shapes = scene.shapes.map((s) => (spots[s.id] && s.shape !== 'arrow' && s.shape !== 'path' ? moveShape(s, spots[s.id].x, spots[s.id].y) : s));
  const find = (id: string) => shapes.find((s) => s.id === id);
  // An arrow without its two ends would point at nothing.
  const visible = shapes.filter((s) => stage.shown.has(s.id) && (s.shape !== 'arrow' || !s.from || (stage.shown.has(s.from) && stage.shown.has(s.to))));
  return (
    <>
      <svg viewBox="0 0 100 50" className="absolute inset-0 size-full overflow-visible" aria-hidden="true">
        {visible.map((s) => <Drawn key={s.id} s={s} find={find} still={isStill(s.id)} lit={stage.focus === s.id} />)}
      </svg>
      {visible.filter((s) => s.shape === 'icon').map((s) => {
        const Icon = PICTURE[s.icon as Picture];
        const { w } = boxOf(s);
        return (
          <span key={s.id} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${s.x}%`, top: `${s.y * 2}%`, color: INK[s.color] }} aria-hidden="true">
            <span className={cn('block', !isStill(s.id) && 'stage-pop', stage.focus === s.id && 'stage-lit')}><Icon weight="duotone" style={{ width: `${w}cqw`, height: `${w}cqw`, '--icon-duo': `${INK[s.color]}40` } as CSSProperties} /></span>
          </span>
        );
      })}
      {visible.filter((s) => s.label).map((s) => {
        const own = s.shape === 'arrow' && s.from ? arrowShift(s, scene.shapes, find) : { x: 0, y: 0 };
        return <Label key={s.id} x={(s.lx ?? s.x) + own.x} y={(s.ly ?? s.y) + own.y} w={s.lw} text={s.label} color={INK[s.color]} still={isStill(s.id)} lit={stage.focus === s.id} />;
      })}
    </>
  );
};

/** How far an arrow's middle went because its ends moved: its label goes along. */
const arrowShift = (s: Shape, before: Shape[], find: (id: string) => Shape | undefined) => {
  const a = arrowEnds(s, (id) => before.find((q) => q.id === id)), b = arrowEnds(s, find);
  return { x: (b.x1 + b.x2 - a.x1 - a.x2) / 2, y: (b.y1 + b.y2 - a.y1 - a.y2) / 2 };
};
