import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/cn';
import { LiveWave } from '@/ui/LiveWave';
import { WALK_WORDS, lastSecond, momentAt, parseWalk, topOf, whereAt, type Walk as Steps } from '@shared/walk';
import type { LessonScene, Stage } from '@shared/videoLesson';
import { HALO, INK, stillMotion, useStill } from './ink';

/** How long one second of the walk takes in the lesson, and a look back. */
const STEP_MS = 650, BACK_MS = 600;
const SMALL = 'text-[max(0.6875rem,2.3cqw)] leading-none tabular-nums';
const COLOR = [INK.yellow, INK.blue];

/** Walks on to the moment the voice names. The line stays as far as it was drawn; {go} at the very end walks it all once more. */
const useTime = (walk: Steps, shown: Set<string>, focus: string | null) => {
  const end = lastSecond(walk), goal = focus === null ? null : momentAt(focus, walk) === null ? null : focus;
  const [at, setAt] = useState(() => {
    const past = [...shown].map((id) => momentAt(id, walk)).filter((m) => m !== null);
    return { t: momentAt(goal ?? '', walk) ?? past.at(-1) ?? 0, drawn: Math.max(0, ...past) };
  });
  const now = useRef(at), last = useRef(goal), next = useRef(goal);
  // Between two cues the voice points at nothing; whoever is on the way still arrives.
  if (goal) next.current = goal;
  const to = next.current;
  useEffect(() => {
    if (!to || to === last.current) return;
    last.current = to;
    const aim = momentAt(to, walk)!, set = (t: number) => { now.current = { t, drawn: Math.max(now.current.drawn, t) }; setAt(now.current); };
    if (stillMotion()) { set(aim); return; }
    const from = to === 'go' && now.current.t >= end ? 0 : now.current.t, ms = aim >= from ? (aim - from) * STEP_MS : BACK_MS, start = performance.now();
    if (!ms) return;
    let frame = requestAnimationFrame(function step(t) {
      const k = Math.min(1, Math.max(0, t - start) / ms);
      set(from + (aim - from) * k);
      if (k < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [to, walk, end]);
  return at;
};

/** Somebody walks along a path, and at the same moment the distance–time graph below draws itself. A footprint stays for every second. */
export const Walk = ({ scene, stage }: { scene: LessonScene; stage: Stage }) => {
  const isStill = useStill(stage.shown), key = scene.items.map((it) => it.text).join('|');
  const [walks, setWalks] = useState(() => ({ key, all: scene.items.map((it) => parseWalk(it.text)!) }));
  if (walks.key !== key) setWalks({ key, all: scene.items.map((it) => parseWalk(it.text)!) });
  const { t: told, drawn } = useTime(walks.all[0], stage.shown, stage.focus);
  // Beside a question the student can go back over the walk by hand, as far as it was shown.
  const [held, setHeld] = useState<number | null>(null), t = stage.asked && held !== null ? held : told;
  const w = WALK_WORDS[scene.lang ?? 'en'], two = scene.items.length > 1, top = topOf(walks.all), end = lastSecond(walks.all[0]);
  const L = 14, R = 82, T = two ? 21 : 16.5, B = 43.5;
  const x = (s: number) => L + (s / end) * (R - L), y = (m: number) => B - (m / top) * (B - T), along = (m: number) => L + (m / top) * (R - L);
  const line = (v: Steps) => [...v.slice(0, Math.floor(drawn) + 1).map((m, s) => [s, m]), [drawn, whereAt(v, drawn)]].map(([s, m], i) => `${i ? 'L' : 'M'}${x(s).toFixed(2)} ${y(m).toFixed(2)}`).join('');
  const every = top > 6 ? 2 : 1, floor = (i: number) => (two ? [7.6, 14.6][i] : 9.2);
  return (
    <div data-testid="walk" data-second={Math.round(t * 10) / 10}>
      <svg viewBox="0 0 100 50" direction="ltr" className="absolute inset-0 size-full" aria-hidden="true">
        <g stroke="#fff" strokeOpacity="0.15" strokeWidth="0.25">
          {Array.from({ length: end }, (_, s) => <path key={s} d={`M${x(s + 1)} ${T}V${B}`} />)}
          {Array.from({ length: top }, (_, m) => <path key={m} d={`M${L} ${y(m + 1)}H${R}`} />)}
        </g>
        <path d={`M${L} ${T}V${B}H${R}`} fill="none" stroke="#fff" strokeWidth="0.45" />
        <path d={`M6.2 ${two ? 7.4 : 5.2}l3.4-3 3.4 3v3.4h-2.3v-2.2h-2.2v2.2h-2.3z`} fill="#fff" />
        {scene.items.map((it, i) => {
          const v = walks.all[i], f = floor(i), color = COLOR[i];
          if (!stage.shown.has(it.id)) return null;
          return (
            <g key={it.id} className={isStill(it.id) ? undefined : 'stage-fade'}>
              <path d={`M${L} ${f}H${R}`} stroke="#fff" strokeOpacity="0.3" strokeWidth="0.7" strokeLinecap="round" />
              {v.slice(0, Math.floor(t + 0.001) + 1).map((m, s) => <circle key={s} cx={along(m)} cy={f - v.slice(0, s).filter((o) => o === m).length * 1.3} r="0.75" fill={color} />)}
              {drawn > 0 && <path d={line(v)} fill="none" stroke={color} strokeWidth="1.1" strokeLinejoin="round" strokeLinecap="round" data-line={it.id} />}
            </g>
          );
        })}
        {stage.shown.has(scene.items[0].id) && <path d={`M${x(t)} ${T}V${B}`} stroke="#fff" strokeWidth="0.4" strokeDasharray="1 1" />}
        {scene.items.map((it, i) => stage.shown.has(it.id) && <circle key={it.id} cx={x(t)} cy={y(whereAt(walks.all[i], t))} r="1.35" fill={COLOR[i]} stroke="#fff" strokeWidth="0.45" />)}
        {stage.asked && <g fill="#fff" stroke="#0b2559" strokeWidth="0.5"><circle cx={x(t)} cy={B} r="2.1" /><path d={`M${x(t) - 0.6} ${B - 0.8}v1.6M${x(t) + 0.6} ${B - 0.8}v1.6`} /></g>}
      </svg>
      {scene.items.map((it, i) => stage.shown.has(it.id) && (
        <div key={it.id} className={isStill(it.id) ? undefined : 'stage-fade'}>
          <span className="absolute -translate-x-1/2 -translate-y-full" style={{ left: `${along(whereAt(walks.all[i], t))}%`, top: `${(floor(i) - 0.4) * 2}%` }} data-walker={it.id}>
            {i === 0 ? <LiveWave expression="happy" animate={false} size={two ? '7cqw' : '8.6cqw'} className="block" /> : (
              <svg viewBox="0 0 36 36" className="block size-[6.4cqw]" aria-hidden="true"><circle cx="18" cy="18" r="15" fill={INK.blue} stroke="#fff" strokeWidth="2.5" /><circle cx="13" cy="16" r="2.4" fill="#0b2559" /><circle cx="23" cy="16" r="2.4" fill="#0b2559" /><path d="M12 22q6 5 12 0" fill="none" stroke="#0b2559" strokeWidth="2.2" strokeLinecap="round" /></svg>
            )}
          </span>
          {two && <p className={cn('absolute w-[15%] -translate-y-1/2 truncate text-[max(0.75rem,3cqw)] font-bold leading-tight', HALO)} style={{ left: '85%', top: `${(floor(i) - 1.4) * 2}%`, color: COLOR[i] }}><bdi>{it.note}</bdi></p>}
        </div>
      ))}
      <p className={cn('absolute font-semibold text-white', SMALL)} style={{ left: `${L}%`, top: `${(T - 4.6) * 2}%` }}><bdi>{w.metres}</bdi></p>
      {Array.from({ length: top }, (_, m) => m + 1).filter((m) => m % every === 0).map((m) => <p key={m} className={cn('absolute -translate-y-1/2 text-right text-white/85', SMALL)} style={{ right: `${101.5 - L}%`, top: `${y(m) * 2}%` }}>{m}</p>)}
      {Array.from({ length: end + 1 }, (_, s) => <p key={s} className={cn('absolute -translate-x-1/2 text-white/85', SMALL)} style={{ left: `${x(s)}%`, top: `${(B + 1.3) * 2}%` }}>{s}</p>)}
      <p className={cn('absolute font-semibold text-white', SMALL)} style={{ left: `${R + 3}%`, top: `${(B + 1.3) * 2}%` }}><bdi>{w.seconds}</bdi></p>
      {stage.asked && drawn > 0 && (
        <input type="range" min={0} max={end} step={0.25} value={t} onChange={(e) => setHeld(Math.min(drawn, Number(e.target.value)))} aria-label={w.seconds}
          aria-valuetext={`${t} · ${scene.items.map((it, i) => `${two ? `${it.note} ` : ''}${Math.round(whereAt(walks.all[i], t) * 100) / 100}`).join(', ')}`}
          className="absolute m-0 cursor-ew-resize appearance-none rounded-lg bg-transparent opacity-0 focus-visible:opacity-100 [&::-moz-range-thumb]:opacity-0 [&::-webkit-slider-thumb]:opacity-0"
          style={{ left: `calc(${L}% - 8px)`, width: `calc(${R - L}% + 16px)`, top: `${T * 2}%`, height: `${(48 - T) * 2}%`, touchAction: 'pan-y' }} data-testid="look-back" />
      )}
    </div>
  );
};
