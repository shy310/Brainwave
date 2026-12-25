import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/cn';
import { Volume2 } from '@/ui/icons';
import { hearTones, stopTones } from '@/features/media/tones';
import { DOT, LOUDNESS, SOUND_WORDS, parseTone, wavesIn, type Tone } from '@shared/sound';
import type { LessonScene, Stage } from '@shared/videoLesson';
import { PICTURE } from '../pictures';
import { HALO, INK, stillMotion, useStill } from './ink';

const L = 5, R = 87, COLOR = [INK.yellow, INK.blue];
const SMALL = 'text-[max(0.6875rem,2.3cqw)] leading-none';
/** The air between the loudspeaker and the ear, in columns and rows of dots. */
const AIR_L = 15, AIR_R = 85, COLUMNS = 46, ROWS = 6, YELLOW = 20;
/** How far the slowed-down waves travel in a second, and how long one of 230 Hz is. Higher tones have shorter ones, as in real air. */
const SPEED = 15, LONG = 30 * 230;
/** The same every time, but not in straight lines: air isn't a grid. */
const SPOTS = Array.from({ length: COLUMNS * ROWS }, (_, i) => {
  const row = i % ROWS, col = Math.floor(i / ROWS), odd = Math.sin(i * 12.9898) * 43758.5453, off = odd - Math.floor(odd);
  return { x: AIR_L + ((col + (off - 0.5) * 0.5) / (COLUMNS - 1)) * (AIR_R - AIR_L), y: (row + 0.5 + (off - 0.5) * 0.6) / ROWS };
});
const MINE = YELLOW * ROWS + 2;

/** Each bit of air swings around its own place; only the push goes on to the next. */
const swing = (t: Tone, x: number, s: number) => {
  const k = (2 * Math.PI * t.hz) / LONG, far = Math.min(1.25, 0.85 / k) * LOUDNESS[t.loud];
  return x + far * Math.sin(k * (x - AIR_L - SPEED * s));
};

/** Dots of air as one path, written straight into the page: 276 of them, 60 times a second. */
const Air = ({ tone, top, high, marked }: { tone: Tone | null; top: number; high: number; marked: boolean }) => {
  const all = useRef<SVGPathElement>(null), mine = useRef<SVGPathElement>(null), cone = useRef<SVGGElement>(null), gone = useRef(0);
  useEffect(() => {
    const draw = () => {
      const at = (p: { x: number; y: number }) => `M${(tone ? swing(tone, p.x, gone.current) : p.x).toFixed(2)} ${(top + p.y * high).toFixed(2)}h0`;
      all.current?.setAttribute('d', SPOTS.map(at).join(''));
      mine.current?.setAttribute('d', at(SPOTS[MINE]));
      cone.current?.setAttribute('transform', `translate(${tone ? (swing(tone, AIR_L, gone.current) - AIR_L).toFixed(2) : 0} 0)`);
    };
    draw();
    if (!tone || stillMotion()) return;
    let before = performance.now(), frame = requestAnimationFrame(function step(now) {
      if (!all.current?.closest('[data-still]')) { gone.current += Math.min(100, now - before) / 1000; draw(); }
      before = now;
      frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [tone?.hz, tone?.loud, top, high]);
  const mid = top + high / 2;
  return (
    <>
      <path d={`M4.5 ${mid - 1.8}h2.6v3.6h-2.6z`} fill="#fff" />
      <g ref={cone}><path d={`M7.4 ${mid - 1.8}L12.4 ${mid - 5}V${mid + 5}L7.4 ${mid + 1.8}Z`} fill="#fff" /></g>
      <path ref={all} stroke="#fff" strokeOpacity="0.75" strokeWidth="0.75" strokeLinecap="round" fill="none" />
      <path ref={mine} stroke={INK.yellow} strokeWidth={marked ? 2.6 : 0} strokeLinecap="round" fill="none" opacity={marked ? 1 : 0} data-testid="bit-of-air" />
    </>
  );
};

const lineOf = (t: Tone, y: number, high: number) => {
  const steps = Math.ceil(wavesIn(t) * 24);
  return Array.from({ length: steps + 1 }, (_, i) => `${i ? 'L' : 'M'}${(L + (i / steps) * (R - L)).toFixed(2)} ${(y - Math.sin((i / steps) * wavesIn(t) * 2 * Math.PI) * high * LOUDNESS[t.loud]).toFixed(2)}`).join('');
};

/** One tone or two: the air on its way to the ear, and below it what arrives there in a hundredth of a second. The player lets them be heard. */
export const Sound = ({ scene, stage }: { scene: LessonScene; stage: Stage }) => {
  const isStill = useStill(stage.shown), w = SOUND_WORDS[scene.lang ?? 'en'];
  const tones = scene.items.map((it) => ({ id: it.id, name: it.note, tone: parseTone(it.text)! })), two = tones.length > 1;
  // The air shows the tone that was named last; beside a question, the one the student listens to.
  const [heard, setHeard] = useState<string | null>(null);
  const named = tones.filter((t) => stage.shown.has(t.id)), last = [...stage.shown].filter((id) => tones.some((t) => t.id === id)).at(-1);
  const now = named.find((t) => t.id === (stage.asked && heard ? heard : tones.some((t) => t.id === stage.focus) ? stage.focus : last));
  useEffect(() => () => { if (stage.asked) stopTones(); }, [stage.asked]);
  const Ear = PICTURE.ear, air = two ? [0.5, 13] : [1, 17], rows = two ? [{ y: 24, h: 4.6 }, { y: 39, h: 4.6 }] : [{ y: 34, h: 8 }];
  return (
    <div data-testid="sound" data-tone={now?.id}>
      <svg viewBox="0 0 100 50" direction="ltr" className="absolute inset-0 size-full" aria-hidden="true">
        <Air tone={now?.tone ?? null} top={air[0]} high={air[1]} marked={stage.shown.has(DOT)} />
        {named.map((t) => {
          const i = tones.indexOf(t), { y, h } = rows[i];
          return (
            <g key={t.id}>
              <path d={`M${L} ${y}H${R}`} stroke="#fff" strokeOpacity="0.3" strokeWidth="0.3" />
              <path d={lineOf(t.tone, y, h)} pathLength={1} fill="none" stroke={COLOR[i]} strokeWidth="0.9" strokeLinejoin="round" className={isStill(t.id) ? undefined : 'stage-draw'} data-line={t.id} />
            </g>
          );
        })}
        {named.length > 0 && <path d={`M${L} 45.4v1.6H${R}v-1.6`} fill="none" stroke="#fff" strokeOpacity="0.7" strokeWidth="0.35" />}
      </svg>
      <span className="absolute -translate-y-1/2 text-white" style={{ left: '88%', top: `${(air[0] + air[1] / 2) * 2}%` }} aria-hidden="true"><Ear weight="duotone" className="size-[9cqw]" /></span>
      {named.map((t) => {
        const i = tones.indexOf(t), { y, h } = rows[i], top = `${(y - h - 0.6) * 2}%`;
        return (
          <div key={t.id} className={isStill(t.id) ? undefined : 'stage-fade'}>
            {t.name && <p className={cn('absolute -translate-y-full text-[max(0.75rem,3cqw)] font-bold leading-tight', HALO)} style={{ left: `${L}%`, top, color: COLOR[i] }}><bdi>{t.name}</bdi></p>}
            {stage.asked ? (
              <button type="button" aria-label={[w.listen, t.name].filter(Boolean).join(': ')} onClick={() => { setHeard(t.id); hearTones([t.tone]); }}
                className="pressable absolute flex size-[max(2.25rem,9cqw)] -translate-y-1/2 items-center justify-center rounded-full bg-white text-brand-950 hover:bg-brand-100" style={{ left: '89%', top: `${y * 2}%` }}>
                <Volume2 className="size-1/2" aria-hidden="true" />
              </button>
            ) : <p className={cn('absolute -translate-y-full tabular-nums text-white', SMALL, HALO)} style={{ right: `${100 - R}%`, top }}><bdi>{t.tone.hz} {w.hz}</bdi></p>}
          </div>
        );
      })}
      {named.length > 0 && <p className={cn('absolute -translate-x-1/2 whitespace-nowrap text-white/85', SMALL)} style={{ left: `${(L + R) / 2}%`, top: '95.4%' }}><bdi>{w.window}</bdi></p>}
    </div>
  );
};
