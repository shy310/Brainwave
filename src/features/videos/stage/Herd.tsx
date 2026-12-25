import { useMemo } from 'react';
import { cn } from '@/lib/cn';
import { countAt, herdOf, membersAt, type HerdStep } from '@shared/herd';
import type { LessonScene, Stage } from '@shared/videoLesson';
import { WINGS } from '@/features/game/mothWings';
import { INK, useSlide, useStill } from './ink';
import { WAVY } from './wavy';

const FILL = [INK.yellow, INK.blue, INK.green];
/** Told apart by its shape too: smooth, wavy, square. */
const Body = ({ look, last, r, moths }: { look: number; last: number; r: number; moths: boolean }) => {
  // Pale ones and dark ones: here the colour is what it's about.
  if (moths) return <path d={WINGS} transform={`scale(${r / 24}) translate(-30 -21)`} fill={['#efe7d3', '#57493f', '#a08c76'][look === 0 ? 0 : look === last ? 1 : 2]} stroke={look === 0 ? '#0b2559' : '#efe7d3'} strokeWidth="2" strokeLinejoin="round" />;
  const line = { stroke: '#0b2559', strokeWidth: 0.35 / r };
  return <g transform={`scale(${r})`}>{look === last ? <path d={WAVY} fill={FILL[1]} {...line} /> : look === 0 ? <circle r="0.94" fill={FILL[0]} {...line} /> : <rect x="-0.85" y="-0.85" width="1.7" height="1.7" rx="0.35" fill={FILL[2]} {...line} />}</g>;
};
/** The part of the drawing the group stands in. */
const WIDE = 58, HIGH = 48;

/** A group: some are left, those have young like themselves, and the group is another one. All numbers are counted by herd.ts. */
export const Herd = ({ scene, stage }: { scene: LessonScene; stage: Stage }) => {
  const key = scene.items.map((it) => it.text).join('\n');
  const herds = useMemo(() => key.split('\n').map(herdOf), [key]);
  const moths = scene.items[0].icon === 'butterfly';
  const isStill = useStill(stage.shown);
  const at = Math.max(0, scene.items.findLastIndex((it) => stage.shown.has(it.id))), h = herds[at];
  const step: HerdStep = stage.shown.has('young') ? 'young' : stage.shown.has('left') ? 'left' : 'start';
  const all = useMemo(() => membersAt(herds, at, step), [herds, at, step]);
  // One family stands in one row, where that works out.
  const cols = h.size % 4 === 0 && h.size <= 12 ? 4 : h.size <= 9 ? 3 : 5, rows = Math.ceil(h.size / cols), last = h.looks.length - 1;
  const r = Math.min(WIDE / cols, HIGH / rows) * 0.36;
  const spots = useSlide(Object.fromEntries(all.map((m, i) => [m.id, [1 + (WIDE / cols) * ((i % cols) + 0.5), 1 + (HIGH / rows) * (Math.floor(i / cols) + 0.5)]])), 900);
  if (!stage.shown.has(scene.items[0].id)) return null;
  const fill = (look: number) => (moths ? ['#efe7d3', '#57493f', '#a08c76'] : FILL)[look === 0 ? 0 : look === last ? 1 : 2];
  const now = countAt(h, step), alive = now.reduce((a, b) => a + b, 0);
  /** Every group so far, as a column. */
  const past = [countAt(herds[0], 'start'), ...herds.slice(0, at).map((x) => countAt(x, 'young')), ...(step === 'young' ? [now] : [])];
  return (
    <div className={cn('absolute inset-0', !isStill(scene.items[0].id) && 'stage-fade')} data-testid="herd" data-step={step} data-counts={now.join()}>
      <svg viewBox="0 0 100 50" direction="ltr" className="absolute inset-0 size-full overflow-visible" aria-hidden="true">
        {all.map((m) => {
          const [x, y] = spots[m.id];
          return (
            <g key={m.id} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)})`} data-member={m.look} data-gone={m.gone || undefined}>
              {m.gone && <circle r={r * 0.9} fill="none" stroke="#fff" strokeOpacity="0.4" strokeWidth="0.35" strokeDasharray="1.2 1.2" />}
              <g className="transition duration-700 motion-reduce:transition-none" style={{ opacity: m.gone ? 0 : 1, transform: m.gone ? 'scale(.3)' : 'scale(1)' }}>
                <g className={m.young && !isStill('young') ? 'stage-dot' : undefined} style={m.young && !isStill('young') ? { animationDelay: '500ms' } : undefined}><Body look={m.look} last={last} r={r} moths={moths} /></g>
              </g>
            </g>
          );
        })}
        {past.length > 1 && past.map((group, i) => {
          let y = 49;
          return <g key={i} data-testid="herd-past">{group.map((n, look) => { const high = (n / h.size) * 17; y -= high; return <rect key={look} x={66 + i * 9} y={y} width="6.5" height={high} fill={fill(look)} stroke={moths ? '#efe7d3' : '#0b2559'} strokeWidth="0.3" />; })}</g>;
        })}
      </svg>
      <ul className="absolute grid content-start gap-y-[1.6cqw] font-semibold leading-tight" style={{ left: '63%', right: '0.5%', top: '3%' }}>
        {h.looks.map((l, i) => (
          <li key={l.key} className="flex items-center gap-[1.4cqw] text-[max(0.6875rem,3.2cqw)]">
            <svg viewBox="-1.1 -1.1 2.2 2.2" className="size-[5cqw] shrink-0" aria-hidden="true"><Body look={i} last={last} r={1} moths={moths} /></svg>
            <span className="min-w-0 flex-1 text-left"><bdi className="block">{l.name}</bdi>
              <span className="block text-[max(0.8125rem,4.2cqw)] font-extrabold tracking-tight leading-[1.1] tabular-nums text-accent-400" dir="ltr">{now[i]}<span className="font-semibold text-white/80"> / {alive}</span></span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};
