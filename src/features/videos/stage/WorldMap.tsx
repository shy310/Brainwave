import { useEffect, useMemo, useState } from 'react';
import { bend, circleOnMap, onMap, scaleBar, unpackRings, type MapView } from '@shared/geo';
import type { LessonScene, Stage } from '@shared/videoLesson';
import { useI18n } from '@/i18n';
import { dateLocale } from '@shared/locales';
import { HALO, INK, useSlide, useStill } from './ink';
import { Label } from './Label';
import { Stroke } from './Board';
import { LAND, SCALE } from './land/world';

const f = (v: number) => v.toFixed(2);
const DEPTH = ['circle', 'arrow', 'text', 'pin'];

let world: number[][] | undefined, detail: number[][] | undefined;
const loadDetail = () => import('./land/detail').then((m) => (detail ??= unpackRings(m.LAND, m.SCALE)));

/** Land as two paths in degrees: the ground, and its coast (the South Pole is no coast). */
const landPaths = (rings: number[][], view: MapView | null, middle: number) => {
  let ground = '', coast = '';
  const turn = Math.round(middle / 360) * 360;
  for (const shift of [turn - 360, turn, turn + 360]) for (const r of rings) {
    if (view) {
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (let i = 0; i < r.length; i += 2) { x0 = Math.min(x0, r[i]); x1 = Math.max(x1, r[i]); y0 = Math.min(y0, r[i + 1]); y1 = Math.max(y1, r[i + 1]); }
      const w = 50 / view[2], h = 25 / view[3];
      if (x1 + shift < view[0] - w || x0 + shift > view[0] + w || y1 < view[1] - h || y0 > view[1] + h) continue;
    }
    let pen = false;
    for (let i = 0; i < r.length; i += 2) {
      const p = `${+(r[i] + shift).toFixed(3)} ${+(-r[i + 1]).toFixed(3)}`, edge = r[i + 1] < -89;
      ground += (i ? 'L' : 'M') + p;
      if (!edge) coast += (pen ? 'L' : 'M') + p;
      pen = !edge;
    }
    ground += 'Z';
  }
  return { ground, coast };
};

/** A piece of the world with real coastlines: places, journeys between them, areas and names. It moves back when a place further away comes in. */
export const WorldMap = ({ scene, stage }: { scene: LessonScene; stage: Stage }) => {
  const { locale } = useI18n();
  const isStill = useStill(stage.shown), target = scene.view ?? [0, 0, 100 / 360, 100 / 360];
  const spots = useSlide({ view: target, ...Object.fromEntries(scene.shapes.filter((s) => s.lx !== undefined).map((s) => [`${s.id}/`, [s.lx!, s.ly!]])) });
  const view = spots.view, [lon, lat, kx, ky] = view;
  const resting = view.every((v, i) => v === target[i]), key = target.join();
  // Up close the coast is drawn in detail; until that has arrived, and while the map moves, the simple one is enough.
  const close = 50 / target[3] < 60;
  const [, arrived] = useState(false);
  useEffect(() => { if (close && !detail) loadDetail().then(() => arrived(true), () => { /* the simple coast stays */ }); }, [close]);
  const fine = resting && close && detail !== undefined;
  const land = useMemo(() => {
    const v = key.split(',').map(Number);
    return landPaths(fine ? detail! : (world ??= unpackRings(LAND, SCALE)), fine ? v : null, v[0]);
  }, [fine, key]);

  const pins = new Map(scene.shapes.filter((s) => s.shape === 'pin').map((s) => [s.id, onMap(view, s.x, s.y)]));
  const visible = scene.shapes.filter((s) => stage.shown.has(s.id) && (s.shape !== 'arrow' || (stage.shown.has(s.from) && stage.shown.has(s.to)))).sort((a, b) => DEPTH.indexOf(a.shape) - DEPTH.indexOf(b.shape));
  const bar = resting ? scaleBar(target) : null;
  return (
    <>
      <div className="absolute inset-0 overflow-hidden rounded-[2.4cqw] bg-[#123a80]" aria-hidden="true">
        <svg viewBox="0 0 100 50" className="absolute inset-0 size-full" data-testid="map">
          <g transform={`matrix(${kx} 0 0 ${ky} ${50 - lon * kx} ${25 + lat * ky})`}>
            <path d={land.ground} fill="#3b62a0" />
            <path d={land.coast} fill="none" stroke="#86aee6" strokeWidth={1.1} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </g>
          {visible.map((s) => {
            const color = INK[s.color], lit = stage.focus === s.id, still = isStill(s.id);
            if (s.shape === 'pin') {
              const p = pins.get(s.id)!;
              return <g key={s.id} className={still ? undefined : 'stage-dot'}><circle cx={p.x} cy={p.y} r={lit ? 2.4 : 1.8} fill={color} opacity={0.35} /><circle cx={p.x} cy={p.y} r={1.05} fill={color} stroke="#0b2559" strokeWidth={0.3} /></g>;
            }
            if (s.shape === 'circle') {
              const c = circleOnMap(view, s);
              return <ellipse key={s.id} cx={c.x} cy={c.y} rx={c.rx} ry={c.ry} fill={color} fillOpacity={lit ? 0.38 : 0.24} stroke={color} strokeWidth={0.5} className={still ? undefined : 'stage-dot'} />;
            }
            if (s.shape === 'arrow') {
              const r = bend(pins.get(s.from)!, pins.get(s.to)!);
              return (
                <g key={s.id}>
                  <Stroke d={`M${f(r.x1)},${f(r.y1)}Q${f(r.mx)},${f(r.my)} ${f(r.x2)},${f(r.y2)}`} color={color} width={lit ? 1.1 : 0.8} still={still} ms={900} />
                  <g transform={`translate(${f(r.x2)} ${f(r.y2)}) rotate(${f((Math.atan2(r.y2 - r.my, r.x2 - r.mx) * 180) / Math.PI)})`}>
                    <path d="M-2.4,-1.6L0.3,0L-2.4,1.6" fill="none" stroke={color} strokeWidth={lit ? 1.1 : 0.8} strokeLinecap="round" strokeLinejoin="round" className={still ? undefined : 'stage-head'} />
                  </g>
                </g>
              );
            }
            return null;
          })}
          {bar && <path d={`M3,45.4v1.4h${f(bar.w)}v-1.4`} fill="none" stroke="#fff" strokeWidth={0.35} strokeLinejoin="round" />}
        </svg>
        {bar && <span className="absolute left-[3%] text-[2.9cqw] font-semibold leading-none text-white" style={{ top: '84%' }} dir="auto">{new Intl.NumberFormat(dateLocale(locale), { style: 'unit', unit: 'kilometer' }).format(bar.km)}</span>}
      </div>
      {visible.filter((s) => s.label && s.lx !== undefined).map((s) => {
        const [x, y] = spots[`${s.id}/`];
        return <Label key={s.id} x={x} y={y} w={s.lw} text={s.label} color={s.shape === 'text' ? '#cfe2ff' : s.shape === 'pin' ? '#fff' : INK[s.color]} still={isStill(s.id)} lit={stage.focus === s.id} className={HALO} />;
      })}
    </>
  );
};
