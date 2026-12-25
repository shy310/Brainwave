import { useMemo } from 'react';
import { cn } from '@/lib/cn';
import { lengthOf, longest, shownNumber, stripsOf } from '@shared/strips';
import type { LessonScene, Stage } from '@shared/videoLesson';
import { INK, useSlide, useStill } from './ink';

const START = 6, STEP = 16;
const FILLS = [INK.yellow, INK.blue, INK.green, INK.purple];

/** Amounts as long as they are. Every number and every length comes from strips.ts. */
export const Strips = ({ scene, stage }: { scene: LessonScene; stage: Stage }) => {
  const key = scene.items.map((it) => it.text).join('\n');
  const { moments, most } = useMemo(() => { const all = key.split('\n').map(stripsOf); return { moments: all, most: longest(all) }; }, [key]);
  const isStill = useStill(stage.shown);
  const at = scene.items.findLastIndex((it) => stage.shown.has(it.id)), strips = moments[Math.max(0, at)];
  const comma = scene.lang === 'ru', back = scene.lang === 'he' || scene.lang === 'ar';
  // A strip on its own has room to be a big one.
  const high = strips.length === 1 ? 12 : 8.6, top = strips.length === 1 ? 21 : (50 - strips.length * STEP) / 2 + 6;
  const drawn = strips.map((s, row) => {
    let x = START;
    const pieces = s.pieces.flatMap((p, k) => Array.from({ length: p.times }, (_, i) => {
      const wide = lengthOf(s, p.value, most), from = x;
      x += wide;
      return { id: `${row}-${k}-${i}`, from, wide, gone: p.gone, fill: s.of === null ? FILLS[k % FILLS.length] : '#ffffff', text: p.hidden ? '?' : shownNumber(p.value, s.of !== null, comma), hidden: p.hidden };
    }));
    return { name: s.name, y: top + row * STEP, pieces, end: x, total: s.total && (s.total.hidden ? '?' : shownNumber(s.total.value, s.of !== null, comma)) };
  });
  const places = useSlide(Object.fromEntries(drawn.flatMap((s, row) => [...s.pieces.map((p) => [p.id, [p.from, p.wide, s.y, high]]), [`end-${row}`, [s.end, s.y, high]]] as [string, number[]][])), 900);
  if (at < 0) return null;
  /** Strips grow the way the student reads. */
  const side = (x: number, wide = 0) => (back ? 100 - x - wide : x);
  return (
    <div className={cn('absolute inset-0', !isStill(scene.items[0].id) && 'stage-fade')} data-testid="strips" data-strips={scene.items[at].text}>
      <svg viewBox="0 0 100 50" direction="ltr" className="absolute inset-0 size-full" aria-hidden="true">
        {drawn.map((s, row) => (
          <g key={s.name}>
            {s.pieces.map((p) => {
              const [x, wide, y, tall] = places[p.id], left = side(x, wide);
              return (
                <g key={p.id} data-piece={p.text} data-gone={p.gone || undefined}>
                  <rect x={left + 0.3} y={y} width={Math.max(0, wide - 0.6)} height={tall} rx="1.3" fill={p.gone || p.hidden ? 'none' : p.fill} stroke={p.gone ? '#ffffff' : p.fill} strokeOpacity={p.gone ? 0.6 : 1} strokeWidth="0.55" strokeDasharray={p.gone || p.hidden ? '1.5 1.2' : undefined} />
                  <text x={left + wide / 2} y={y + tall / 2} dy="0.36em" textAnchor="middle" fontSize="4.4" fontWeight="700" fill={p.gone || p.hidden ? '#ffffff' : '#0b2559'}>{p.text}</text>
                  {p.gone && !p.hidden && <path d={`M${left + wide / 2 - p.text.length * 1.35 - 0.6} ${y + tall / 2 + 1.5}L${left + wide / 2 + p.text.length * 1.35 + 0.6} ${y + tall / 2 - 1.5}`} stroke={INK.red} strokeWidth="0.7" strokeLinecap="round" />}
                </g>
              );
            })}
            {s.total && <text key={s.total} className="stage-fade" data-total={s.total} x={side(places[`end-${row}`][0] + 1.6)} y={places[`end-${row}`][1] + places[`end-${row}`][2] / 2} dy="0.36em" textAnchor={back ? 'end' : 'start'} fontSize="5" fontWeight="700" fill="#ffffff">{back ? `${s.total} =` : `= ${s.total}`}</text>}
          </g>
        ))}
      </svg>
      {drawn.map((s) => (
        <p key={s.name} className="absolute -translate-y-full whitespace-nowrap pb-[1.1cqw] text-[max(0.75rem,3.3cqw)] font-semibold leading-none" style={{ [back ? 'right' : 'left']: `${START + 0.3}%`, top: `${s.y * 2}%` }}><bdi>{s.name}</bdi></p>
      ))}
    </div>
  );
};
