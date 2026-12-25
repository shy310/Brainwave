import { useMemo } from 'react';
import { cn } from '@/lib/cn';
import { PICTURE_NAMES, ROUTES, partOf, type PictureId } from '@shared/parts';
import { parseBeats } from '@shared/speech';
import { MOST_NAMES, type LessonScene, type Stage } from '@shared/videoLesson';
import { HALO, useStill } from './ink';
import { PartsDrawing } from './PartsDrawing';

/** Where a picture of 50 by 50 stands on the stage. One leaves its right half to the names, two have them in the middle. */
const ALONE = [{ x: 4, y: 1.5, k: 0.94 }], TWO = [{ x: 1, y: 7, k: 0.58 }, { x: 70, y: 7, k: 0.58 }];
/** The column of names. */
const NAMES = { alone: { left: 59, width: 41 }, two: { left: 31, width: 38 } };

/** Names next to their parts, as far apart as they need to be. */
const rowsFor = (want: number[], gap: number) => {
  const y = [...want];
  for (let i = 1; i < y.length; i++) y[i] = Math.max(y[i], y[i - 1] + gap);
  const over = Math.max(0, (y.at(-1) ?? 0) - (50 - gap / 2));
  for (let i = y.length - 1; i >= 0; i--) y[i] = Math.min(y[i] - (i === y.length - 1 ? over : 0), i === y.length - 1 ? 50 : y[i + 1] - gap);
  return y.map((v) => Math.max(gap / 2, v));
};

/** The one word that is longer than a small phone's column may break, between two syllables. */
const breakable = (name: string) => name.replace('эндоплазматическая', 'эндоплазма\u00adтическая');

/** A cell, a heart, an eye: its parts get their names when they are said, and what moves through it moves. */
export const Parts = ({ scene, stage }: { scene: LessonScene; stage: Stage }) => {
  const isStill = useStill(stage.shown), lang = scene.lang ?? 'en', two = scene.items.length > 1;
  const pictures = scene.items.map((it, i) => ({ id: it.id, picture: it.text as PictureId, ...(two ? TWO : ALONE)[i] }));
  const called = useMemo(() => [...new Set(parseBeats(scene.say).flatMap((b) => b.cues).map((c) => c.id))], [scene.say]);
  const spotsOf = (id: string) => pictures.filter((p) => stage.shown.has(p.id)).flatMap((p) => { const at = partOf(p.picture, id)?.at; return at ? [{ x: p.x + at[0] * p.k, y: p.y + at[1] * p.k, right: p.x < 50 }] : []; });
  const nameOf = (id: string) => pictures.map((p) => partOf(p.picture, id)).find(Boolean)?.name[lang];
  // Every name keeps its place from the start; only when there are too many do the oldest make room.
  const all = called.filter(nameOf), some = all.length <= MOST_NAMES ? all : [...stage.shown].filter(nameOf).slice(-MOST_NAMES);
  const high = (id: string) => { const at = pictures.flatMap((p) => { const a = partOf(p.picture, id)?.at; return a ? [p.y + a[1] * p.k] : []; }); return at.reduce((a, b) => a + b, 0) / at.length; };
  const names = some.map((id) => ({ id, name: nameOf(id)!, want: high(id) })).sort((a, b) => a.want - b.want);
  const gap = Math.min(9.5, 49 / Math.max(names.length, 1)), rows = rowsFor(names.map((n) => n.want), gap);
  const col = two ? NAMES.two : NAMES.alone;
  return (
    <>
      <svg viewBox="0 0 100 50" direction="ltr" className="absolute inset-0 size-full" aria-hidden="true" data-testid="parts-stage">
        {pictures.filter((p) => stage.shown.has(p.id)).map((p) => (
          <g key={p.id} className={isStill(p.id) ? undefined : 'stage-fade'}>
            <g transform={`translate(${p.x} ${p.y}) scale(${p.k})`}>
              <PartsDrawing picture={p.picture} lit={stage.focus && partOf(p.picture, stage.focus) ? stage.focus : null} />
              {(ROUTES[p.picture] ?? []).filter((r) => stage.shown.has(r.id)).map((r) => (
                <g key={r.id} data-testid="route" data-route={r.id} className={isStill(r.id) ? undefined : 'stage-fade'}>
                  {r.ways.map((d) => <path key={d} d={d} fill="none" stroke="#0b2559" strokeOpacity="0.55" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />)}
                  {r.ways.map((d) => <path key={`${d}.`} d={d} fill="none" stroke="#fff" strokeWidth="1.35" strokeLinecap="round" strokeDasharray="0 3.6" className="circuit-flow" style={{ animationDuration: '620ms' }} />)}
                  {r.arrows.map(([x, y, turn]) => <path key={`${x},${y}`} d="M-1.9,-2.1L1.9,0L-1.9,2.1Z" transform={`translate(${x} ${y}) rotate(${turn})`} fill="#fff" stroke="#0b2559" strokeWidth="0.5" strokeLinejoin="round" />)}
                </g>
              ))}
            </g>
          </g>
        ))}
        {names.map((n, i) => stage.shown.has(n.id) && spotsOf(n.id).map((at) => {
          const lit = stage.focus === n.id, x = two ? (at.right ? col.left : col.left + col.width) : col.left - 0.8;
          return (
            <g key={`${n.id}${at.x}`} className={isStill(n.id) ? undefined : 'stage-fade'}>
              <path d={`M${at.x},${at.y}L${x},${rows[i]}`} stroke={lit ? '#febf46' : '#fff'} strokeOpacity={lit ? 1 : 0.4} strokeWidth={lit ? 0.6 : 0.35} />
              <circle cx={at.x} cy={at.y} r={lit ? 1.2 : 0.8} fill={lit ? '#febf46' : '#fff'} stroke="#0b2559" strokeWidth="0.4" />
            </g>
          );
        }))}
      </svg>
      {two && pictures.filter((p) => stage.shown.has(p.id)).map((p) => (
        <p key={p.id} className="absolute text-center text-[max(0.6875rem,2.6cqw)] font-semibold leading-tight text-white/85" style={{ left: `${p.x - 1.5}%`, width: `${50 * p.k + 3}%`, top: '80%' }}><bdi>{PICTURE_NAMES[lang][p.picture]}</bdi></p>
      ))}
      {names.map((n, i) => stage.shown.has(n.id) && (
        <p key={n.id} data-testid="part-name" className={cn('absolute text-[max(0.6875rem,3.2cqw)] font-semibold leading-[1.1] [overflow-wrap:normal] transition-colors duration-200', HALO, two ? 'text-center' : 'text-left', stage.focus === n.id ? 'text-accent-400' : 'text-white')}
          style={{ left: `${col.left + (two ? 1 : 0)}%`, width: `${col.width - (two ? 2 : 0)}%`, top: `${rows[i] * 2}%`, transform: 'translateY(-50%)' }}>
          <bdi className={cn('block', !isStill(n.id) && 'stage-fade')}>{breakable(n.name)}</bdi>
        </p>
      ))}
    </>
  );
};
