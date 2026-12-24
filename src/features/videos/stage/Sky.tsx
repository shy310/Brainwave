import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/cn';
import { ROUND, SKY, SKY_WORDS, forwards, nearest, skyStop, yearAt, type SkyView } from '@shared/sky';
import type { LessonScene, Stage } from '@shared/videoLesson';
import { HALO, stillMotion, useStill } from './ink';
import { DayRound, DaySky, MoonFace, MoonRound, Sunlight, WAY, YearRound } from './SkyDrawing';

/** From one place to the next, and once all the way round. */
const STEP_MS = 1500, ROUND_MS = 6500;
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

/** Goes on to where the voice is, always forwards. A scene that is opened in the middle starts where it should be. */
const useWay = (view: SkyView, shown: Set<string>, focus: string | null): number => {
  const stops = [...shown].filter((id) => skyStop(view, id));
  const here = focus && (focus === ROUND || skyStop(view, focus)) ? focus : null;
  const [at, setAt] = useState(() => skyStop(view, here ?? '')?.at ?? skyStop(view, stops.at(-1) ?? '')?.at ?? SKY[view][0].at);
  // Between two cues the voice points at nothing; what is on its way still arrives.
  const now = useRef(at), last = useRef(here), goal = useRef(here);
  if (here) goal.current = here;
  const next = goal.current;
  useEffect(() => {
    if (!next || next === last.current) return;
    last.current = next;
    const from = now.current, to = next === ROUND ? from + 360 : forwards(from, skyStop(view, next)!.at);
    if (stillMotion() || to === from) { now.current = to; setAt(to); return; }
    const ms = next === ROUND ? ROUND_MS : STEP_MS * Math.max(0.5, Math.min(2, (to - from) / 90)), start = performance.now();
    let frame = requestAnimationFrame(function step(t) {
      const k = Math.min(1, Math.max(0, t - start) / ms);
      now.current = from + (to - from) * (next === ROUND ? k : ease(k));
      setAt(now.current);
      if (k < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [next, view]);
  return at;
};

const SMALL = 'text-[max(0.6875rem,2.3cqw)] leading-tight';

/** The Moon's month, a day or a year: from space, and what we see of it down here. */
export const Sky = ({ scene, stage }: { scene: LessonScene; stage: Stage }) => {
  const isStill = useStill(stage.shown), it = scene.items[0], view = it.text as SkyView, lang = scene.lang ?? 'en', w = SKY_WORDS[lang];
  const at = useWay(view, stage.shown, stage.focus);
  if (!stage.shown.has(it.id)) return null;
  const stop = nearest(view, at), name = <bdi data-testid="sky-name" data-stop={stop.id}>{stop.name[lang]}</bdi>;
  const fade = isStill(it.id) ? '' : 'stage-fade';
  if (view === 'year') return (
    <>
      <svg viewBox="0 0 100 50" direction="ltr" className={cn('absolute inset-0 size-full', fade)} aria-hidden="true" data-testid="sky"><g transform="translate(50 19.5)"><YearRound at={at} /></g></svg>
      {SKY.year.map((x) => {
        const p = yearAt(x.at), side = Math.abs(p.x) > 0.5, far = !side && p.y < 0;
        // The far one stands beside the Earth, so the pole doesn't cross it.
        return <p key={x.id} className={cn('absolute w-[24%] font-semibold transition-colors duration-300', far ? 'text-right' : 'text-center', SMALL, HALO, x.id === stop.id ? 'text-accent-400' : 'text-white/70')}
          style={{ left: far ? '20%' : `${50 + p.x * WAY - 12}%`, top: side ? '58%' : far ? '0%' : '79%' }}><bdi>{x.name[lang]}</bdi></p>;
      })}
      <p className={cn('absolute right-0 top-0 w-[42%] text-right text-white/60', SMALL)}><bdi>{w.scale}</bdi></p>
      {!stage.asked && <p className={cn('absolute inset-x-0 bottom-0 text-center text-[max(0.8125rem,3.1cqw)] font-bold leading-tight text-white', HALO)} dir="auto" data-testid="sky-name" data-stop={stop.id}>{w.seasons[stop.id]}</p>}
    </>
  );
  return (
    <>
      <svg viewBox="0 0 100 50" direction="ltr" className={cn('absolute inset-0 size-full', fade)} aria-hidden="true" data-testid="sky">
        <Sunlight />
        <g transform="translate(29 25)">{view === 'moon' ? <MoonRound at={at} /> : <DayRound at={at} />}</g>
        {view === 'moon' ? <g transform="translate(76 21)"><MoonFace at={at} r={11.5} /></g> : <g transform="translate(56 8)"><DaySky at={at} /></g>}
      </svg>
      <p className={cn('absolute left-0 top-0 w-[48%] text-left text-white/75', SMALL)}><bdi>{w.space}</bdi></p>
      <p className={cn('absolute left-[52%] top-0 w-[48%] text-center text-white/75', SMALL)}><bdi>{w.earth}</bdi></p>
      <p className={cn('absolute left-[52%] top-[76%] w-[48%] text-center text-[max(0.8125rem,3.6cqw)] font-bold leading-[1.15] text-accent-400', HALO)}>{name}</p>
      <p className={cn('absolute bottom-0 left-0 w-[48%] text-left text-white/60', SMALL)}><bdi>{w.scale}</bdi></p>
    </>
  );
};
