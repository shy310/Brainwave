import { useId, useMemo } from 'react';
import { compilePlot, samplePlot } from '@shared/math/plot';
import { formatNumber } from '@shared/math/check';
import type { LessonScene, Shape, Stage } from '@shared/videoLesson';
import { overlap, type Box } from '@shared/board';
import { plain } from '@shared/plain';
import { HALO, INK, useGlide, useStill } from './ink';
import { Label } from './Label';
import { Stroke } from './Board';

const L = 7, R = 97, T = 6, B = 44;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Round steps (1, 2, 5, 10…) for about `count` marks. */
export const niceTicks = (lo: number, hi: number, count: number): number[] => {
  const raw = (hi - lo) / count, mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map((m) => m * mag).find((s) => s >= raw * 0.99)!;
  const out: number[] = [];
  for (let v = Math.ceil(lo / step - 1e-9) * step; v <= hi + step * 1e-6; v += step) out.push(Number(v.toFixed(10)));
  return out;
};

/** The heights worth showing: everything, unless the curve shoots off, then its main part. */
export const plotRange = (shapes: Shape[], xMin: number, xMax: number): [number, number] => {
  const ys = shapes.filter((s) => s.shape === 'curve').flatMap((s) => samplePlot(s.fn, xMin, xMax).flat().map((p) => p.y)).sort((a, b) => a - b);
  let lo = Math.min(0, ys[0] ?? 0), hi = Math.max(0, ys.at(-1) ?? 1);
  const p = (q: number) => ys[Math.floor(q * (ys.length - 1))];
  if (ys.length && hi - lo > 6 * (p(0.9) - p(0.1) || 1)) { const spread = p(0.9) - p(0.1) || 1; lo = Math.max(lo, Math.min(0, p(0.1) - spread * 0.6)); hi = Math.min(hi, Math.max(0, p(0.9) + spread * 0.6)); }
  for (const s of shapes) if (s.shape === 'point' || s.shape === 'tangent') { const y = compilePlot(s.fn)?.evaluate({ x: s.x }); if (Number.isFinite(y)) { lo = Math.min(lo, y!); hi = Math.max(hi, y!); } }
  if (hi - lo < 1e-6) { lo -= 1; hi += 1; }
  const pad = (hi - lo) * 0.08;
  return [lo < 0 ? lo - pad : lo, hi > 0 ? hi + pad : hi];
};

/** The point a student is moving themselves: it follows the finger at once, without gliding. */
export interface LivePoint { x: number; color: Shape['color']; /** Show the ruler that touches the curve there. */ ruler: boolean; label: string; lit: boolean }
const LIVE = 'live-point', RULER = 'live-ruler';
const BLANK: Shape = { id: LIVE, shape: 'point', label: '', x: 0, y: 0, x2: 0, y2: 0, size: 0, from: '', to: '', icon: '', color: 'white', fn: '', points: '', given: '', n: 0, of: 0 };
/** Where things stand on the stage, for a finger: x as a part of the stage's width (0–1) ↔ the picture's own numbers. */
export const fromStage = (part: number, scene: Pick<LessonScene, 'xMin' | 'xMax'>, on: 'graph' | 'line') => {
  const [a, b] = on === 'graph' ? [L, R] : [6, 94];
  return clamp(scene.xMin + ((part * 100 - a) / (b - a)) * (scene.xMax - scene.xMin), scene.xMin, scene.xMax);
};

/** A graph with moving points and tangents. Every height is computed here, never taken from the AI. */
export const Plot = ({ scene, stage, live }: { scene: LessonScene; stage: Stage; live?: LivePoint }) => {
  const clip = useId();
  const isStill = useStill(stage.shown);
  const { xMin, xMax, shapes } = scene;
  const [yMin, yMax] = useMemo(() => plotRange(shapes, xMin, xMax), [shapes, xMin, xMax]);
  const sx = (x: number) => L + ((x - xMin) / (xMax - xMin)) * (R - L);
  const sy = (y: number) => B - ((y - yMin) / (yMax - yMin)) * (B - T);
  const curves = useMemo(() => new Map(shapes.filter((s) => s.shape === 'curve').map((s) => {
    const top = yMax + (yMax - yMin), low = yMin - (yMax - yMin);
    return [s.id, samplePlot(s.fn, xMin, xMax).map((l) => l.map((p, i) => `${i ? 'L' : 'M'}${sx(p.x).toFixed(2)},${sy(clamp(p.y, low, top)).toFixed(2)}`).join('')).filter((d) => d.includes('L'))];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  })), [shapes, xMin, xMax, yMin, yMax]);
  const glide = useGlide(Object.fromEntries(shapes.map((s) => [s.id, { x: clamp(stage.moved.get(s.id)?.x ?? s.x, xMin, xMax), y: 0 }])));
  const spots = live ? { ...glide, [LIVE]: { x: live.x, y: 0 }, [RULER]: { x: live.x, y: 0 } } : glide;
  // Without a function there is no height: leave it out rather than break the lesson.
  const visible = shapes.filter((s) => stage.shown.has(s.id) && compilePlot(s.fn));
  if (live) {
    const fn = shapes.find((s) => s.shape === 'curve')?.fn ?? '';
    if (live.ruler) visible.push({ ...BLANK, id: RULER, shape: 'tangent', fn, x: live.x, color: 'green' });
    visible.push({ ...BLANK, fn, x: live.x, color: live.color, label: live.label });
  }
  const yAxis = clamp(sx(0), L, R), xAxis = clamp(sy(0), T, B);
  const ticksX = niceTicks(xMin, xMax, 6), ticksY = niceTicks(yMin, yMax, 5.5);
  const at = (s: Shape, x: number) => compilePlot(s.fn)!.evaluate({ x });

  // Every name finds its own free spot: off the curves, the axes' numbers and the other names.
  const ink = [...curves].filter(([id]) => stage.shown.has(id)).flatMap(([, d]) => d.flatMap((p) => p.slice(1).split('L').map((q) => q.split(',').map(Number) as [number, number])));
  const names: (Box & { id: string; text: string; color: Shape['color'] })[] = [];
  // What the axes stand for: up on top of its axis, along at the end of its own, where the curves leave room.
  const [along = '', up = ''] = scene.columns, wide = (t: string) => t.length * 1.9 + 1;
  const alongAt = [{ x: R - wide(along) / 2, y: xAxis - 2.9 }, { x: R - wide(along) / 2, y: xAxis + 7 }, { x: L + wide(along) / 2 + 1, y: xAxis - 2.9 }].filter((p) => p.y < B + 1)
    .map((p) => ({ ...p, w: wide(along), h: 4 })).map((b, i) => ({ b, n: i * 0.5 + ink.filter(([qx, qy]) => Math.abs(qx - b.x) < b.w / 2 && Math.abs(qy - b.y) < b.h / 2).length })).sort((a, b) => a.n - b.n)[0].b;
  const axes = [...(along ? [{ ...alongAt, text: along }] : []), ...(up ? [{ x: clamp(yAxis, wide(up) / 2 + 1, 99 - wide(up) / 2), y: T - 2.6, w: wide(up), h: 4, text: up }] : [])];
  for (const s of visible) {
    if ((s.shape !== 'point' && !(s.shape === 'curve' && s.label)) || (s.id === LIVE && !s.label)) continue;
    const point = s.shape === 'point', px = spots[s.id]?.x ?? s.x;
    const text = plain(s.label) || `(${formatNumber(px, 1)}, ${formatNumber(at(s, px), 1)})`;
    const w = text.length * 2.2 + 1, h = 4.4;
    const from = point ? [px] : [0.85, 0.7, 0.55, 0.4, 0.25].map((k) => xMin + (xMax - xMin) * k);
    let best: Box = { x: 50, y: 5, w, h }, least = Infinity;
    from.forEach((x, k) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([dx, dy], i) => {
      const cy = sy(at(s, x));
      if (!Number.isFinite(cy)) return;
      const box = { x: clamp(sx(x) + dx * (w / 2 + (s.id === LIVE ? 3 : 1.8)), w / 2, 100 - w / 2), y: cy + dy * (s.id === LIVE ? 5.4 : 3.6), w, h };
      const cost = i * 0.2 + k + ink.filter(([qx, qy]) => Math.abs(qx - box.x) < w / 2 && Math.abs(qy - box.y) < h / 2).length * 2
        + [...names, ...axes].reduce((n, o) => n + overlap(o, box, 0.3), 0) * 3 + (box.y < 3 || box.y > B - 1 ? 30 : 0) + (box.x - w / 2 < yAxis && box.x + w / 2 > yAxis - 6 ? 6 : 0);
      if (cost < least) { least = cost; best = box; }
    }));
    names.push({ ...best, id: s.id, text, color: s.color });
  }

  return (
    <>
      <svg viewBox="0 0 100 50" className="absolute inset-0 size-full" role="img" aria-label={visible.filter((s) => s.shape === 'curve').map((s) => `y = ${s.fn}`).join(', ') || undefined}>
        <defs><clipPath id={clip}><rect x={L} y={T - 1} width={R - L} height={B - T + 2} /></clipPath></defs>
        <g stroke="#fff" strokeOpacity={0.12} strokeWidth={0.2}>
          {ticksX.map((x) => <line key={x} x1={sx(x)} x2={sx(x)} y1={T} y2={B} />)}
          {ticksY.map((y) => <line key={y} y1={sy(y)} y2={sy(y)} x1={L} x2={R} />)}
        </g>
        <g stroke="#fff" strokeOpacity={0.65} strokeWidth={0.4}><line x1={yAxis} x2={yAxis} y1={T} y2={B} /><line y1={xAxis} y2={xAxis} x1={L} x2={R} /></g>
        <g fill="#fff" fillOpacity={0.75} fontSize={3.4}>
          {ticksX.map((x) => <text key={x} x={sx(x)} y={Math.min(xAxis + 4, 49)} textAnchor="middle">{formatNumber(x)}</text>)}
          {ticksY.filter((y) => y !== 0).map((y) => <text key={y} x={Math.max(yAxis - 1, 6.4)} y={sy(y) + 1} textAnchor="end">{formatNumber(y)}</text>)}
        </g>
        <g fill="#fff" fillOpacity={0.9} fontSize={3.4} data-testid="axes">{axes.map((a) => <text key={a.text} x={a.x} y={a.y + 1.2} textAnchor="middle" stroke="#0b2559" strokeWidth={1} paintOrder="stroke">{a.text}</text>)}</g>
        <g clipPath={`url(#${clip})`}>
          {visible.filter((s) => s.shape === 'area').map((s) => {
            const a = Math.min(s.x, s.x2), b = Math.max(s.x, s.x2);
            const pts = samplePlot(s.fn, a, b, 80).flat();
            return <path key={s.id} d={`M${sx(a)},${sy(0)}${pts.map((p) => `L${sx(p.x)},${sy(clamp(p.y, yMin, yMax))}`).join('')}L${sx(b)},${sy(0)}Z`} fill={INK[s.color]} fillOpacity={0.3} className={isStill(s.id) ? undefined : 'stage-fade'} />;
          })}
          {visible.filter((s) => s.shape === 'curve').map((s) => (curves.get(s.id) ?? []).map((d, i) => <Stroke key={`${s.id}${i}`} d={d} color={INK[s.color]} width={stage.focus === s.id ? 1.1 : 0.9} still={isStill(s.id)} ms={1300} />))}
          {visible.filter((s) => s.shape === 'tangent').map((s) => {
            const x = spots[s.id]?.x ?? s.x, h = (xMax - xMin) * 1e-4;
            const m = (at(s, x + h) - at(s, x - h)) / (2 * h), y = at(s, x);
            if (!Number.isFinite(m)) return null;
            // About 40 units of ruler, whatever the steepness.
            const dx = sx(x + 1) - sx(x), dy = sy(y + m) - sy(y), k = 21 / Math.hypot(dx, dy);
            return <line key={s.id} x1={sx(x) - dx * k} y1={sy(y) - dy * k} x2={sx(x) + dx * k} y2={sy(y) + dy * k} stroke={INK[s.color]} strokeWidth={0.9} strokeLinecap="round" className={isStill(s.id) ? undefined : 'stage-fade'} />;
          })}
        </g>
        {visible.filter((s) => s.shape === 'point').map((s) => {
          const x = spots[s.id]?.x ?? s.x, y = clamp(at(s, x), yMin, yMax);
          return (
            <g key={s.id} className={isStill(s.id) ? undefined : 'stage-fade'}>
              <path d={`M${sx(x)},${xAxis}V${sy(y)}H${yAxis}`} fill="none" stroke={INK[s.color]} strokeWidth={0.35} strokeDasharray="1 1" strokeOpacity={0.7} />
              <circle cx={sx(x)} cy={sy(y)} r={s.id === LIVE ? 2.2 : stage.focus === s.id ? 1.7 : 1.3} fill={INK[s.color]} stroke="#0b2559" strokeWidth={0.4} />
              {s.id === LIVE && live?.lit && <circle cx={sx(x)} cy={sy(y)} r={3.4} fill="none" stroke={INK[s.color]} strokeWidth={0.5} />}
            </g>
          );
        })}
      </svg>
      {names.map((n) => <span key={n.id} className={`stage-fade absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap text-[4cqw] font-bold leading-none ${HALO}`} style={{ color: INK[n.color], left: `${n.x}%`, top: `${n.y * 2}%` }} dir="auto">{n.text}</span>)}
    </>
  );
};

/** A number line with points, jumps and stretches. Always left to right, like in every maths book. */
export const NumberLine = ({ scene, stage, live }: { scene: LessonScene; stage: Stage; live?: LivePoint }) => {
  const isStill = useStill(stage.shown);
  const { xMin, xMax, shapes } = scene;
  const sx = (x: number) => 6 + ((x - xMin) / (xMax - xMin)) * 88;
  const spots = useGlide(Object.fromEntries(shapes.map((s) => [s.id, { x: clamp(stage.moved.get(s.id)?.x ?? s.x, xMin, xMax), y: 0 }])));
  const visible = shapes.filter((s) => stage.shown.has(s.id));
  const y = 32;
  return (
    <>
      <svg viewBox="0 0 100 50" className="absolute inset-0 size-full" aria-hidden="true">
        <line x1={3} x2={97} y1={y} y2={y} stroke="#fff" strokeWidth={0.6} strokeLinecap="round" />
        {niceTicks(xMin, xMax, xMax - xMin <= 1 ? 5 : 10).map((v) => <g key={v}><line x1={sx(v)} x2={sx(v)} y1={y - 1.2} y2={y + 1.2} stroke="#fff" strokeWidth={0.4} /><text x={sx(v)} y={y + 6} fill="#fff" fontSize={3.6} textAnchor="middle">{formatNumber(v)}</text></g>)}
        {visible.filter((s) => s.shape === 'area').map((s) => <line key={s.id} x1={sx(s.x)} x2={sx(s.x2)} y1={y} y2={y} stroke={INK[s.color]} strokeWidth={2} strokeLinecap="round" className={isStill(s.id) ? undefined : 'stage-fade'} />)}
        {visible.filter((s) => s.shape === 'jump').map((s) => {
          const a = sx(s.x), b = sx(s.x2), h = clamp(Math.abs(b - a) * 0.55, 6, 22), dir = Math.sign(b - a);
          return <g key={s.id}><Stroke d={`M${a},${y - 2}C${a + (b - a) * 0.15},${y - 2 - h} ${b - (b - a) * 0.15},${y - 2 - h} ${b},${y - 2}`} color={INK[s.color]} width={0.8} still={isStill(s.id)} ms={800} />
            <path d={`M${b - dir * 2.4},${y - 3.6}L${b},${y - 1.8}L${b + dir * 0.7},${y - 5}`} fill="none" stroke={INK[s.color]} strokeWidth={0.8} strokeLinecap="round" strokeLinejoin="round" className={isStill(s.id) ? undefined : 'stage-head'} /></g>;
        })}
        {visible.filter((s) => s.shape === 'point').map((s) => <circle key={s.id} cx={sx(spots[s.id]?.x ?? s.x)} cy={y} r={stage.focus === s.id ? 2 : 1.6} fill={INK[s.color]} stroke="#0b2559" strokeWidth={0.4} className={isStill(s.id) ? undefined : 'stage-fade'} />)}
        {live && (
          // A pin that stands on the line, so a finger doesn't cover its tip.
          <g fill={INK[live.color]} stroke="#0b2559" strokeWidth={0.4}>
            <path d={`M${sx(live.x)},${y - 0.6}L${sx(live.x) - 2.4},${y - 6}A3.4,3.4 0 1 1 ${sx(live.x) + 2.4},${y - 6}Z`} strokeLinejoin="round" />
            {live.lit && <circle cx={sx(live.x)} cy={y - 8} r={5.2} fill="none" stroke={INK[live.color]} strokeWidth={0.5} />}
          </g>
        )}
      </svg>
      {live?.label && <Label x={sx(live.x)} y={y - 15.5} text={live.label} color={INK[live.color]} />}
      {visible.filter((s) => s.label).map((s, i, all) => {
        const x = s.shape === 'jump' || s.shape === 'area' ? (sx(s.x) + sx(s.x2)) / 2 : sx(spots[s.id]?.x ?? s.x);
        const h = s.shape === 'jump' ? clamp(Math.abs(sx(s.x2) - sx(s.x)) * 0.55, 6, 22) * 0.75 + 5.5 : 6;
        // Neighbours too close for two labels side by side: the second one goes a row higher.
        const crowd = s.shape === 'point' ? all.slice(0, i).filter((q) => q.shape === 'point' && Math.abs(sx(q.x) - x) < 12).length : 0;
        // Where a jump lands or leaves, the arc needs the room above: the name goes under the numbers.
        const under = s.shape === 'point' && all.some((q) => q.shape === 'jump' && (q.x === s.x || q.x2 === s.x));
        // A fraction is two lines high: it stands higher (or hangs lower), so it never sits on its own point.
        const tall = /\\d?frac/.test(s.label) ? 2.6 : 0;
        return <Label key={s.id} x={x} y={under ? y + 11 + tall + crowd * 5 : Math.max(3 + tall, y - h - tall - crowd * 8)} text={s.label} color={INK[s.color]} still={isStill(s.id)} lit={stage.focus === s.id} />;
      })}
    </>
  );
};
