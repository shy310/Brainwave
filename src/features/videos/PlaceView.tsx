import { useMemo, useRef, useState, type PointerEvent } from 'react';
import { useT } from '@/i18n';
import { cn } from '@/lib/cn';
import { RichInline } from '@/ui/Rich';
import { formatNumber } from '@shared/math/check';
import { judgePlace, placeAnswers, placeMeaning } from '@shared/math/place';
import { placeOf, type LessonScene, type Stage } from '@shared/videoLesson';
import { NumberLine, Plot, fromStage } from './stage/Plot';

/**
 * A question answered on the picture itself: the student slides a point along the curve or the
 * number line. A miss says what their place means, not just that it is wrong, and they can go on
 * from there. After two misses the lesson offers to show it. `picked` is the reply given: 0 right, 1 too low, 2 too high.
 */
export const PlaceView = ({ scene, stage, picked, onPick, onGo }: { scene: LessonScene; stage: Stage; picked: number | null; onPick: (reply: number) => void; onGo: () => void }) => {
  const t = useT();
  const place = useMemo(() => placeOf(scene), [scene]);
  const answers = useMemo(() => placeAnswers(place), [place]);
  const width = place.xMax - place.xMin, on = place.fn ? 'graph' : 'line';
  // The point waits near the start, unless that would already be the answer.
  const [x, setX] = useState(() => { const s = place.xMin + width * 0.1; return answers.length && judgePlace(s, answers, place).result === 'right' ? place.xMin + width * 0.9 : s; });
  const [moved, setMoved] = useState(false);
  const [checked, setChecked] = useState<number | null>(null);
  const [misses, setMisses] = useState(0);
  const [shown, setShown] = useState(false);
  const [focus, setFocus] = useState(false);
  const pad = useRef<HTMLDivElement>(null);
  const q = scene.question!;
  const right = picked === 0;
  const judged = picked !== null && checked === x;

  const move = (to: number) => { if (!right) { setX(to); setMoved(true); } };
  const drag = (e: PointerEvent) => {
    const box = pad.current!.getBoundingClientRect();
    move(fromStage((e.clientX - box.left) / box.width, scene, on));
  };
  const settle = (at: number) => { setX(at); setChecked(at); };
  const check = () => {
    const { result, nearest } = judgePlace(x, answers, place);
    if (result === 'right') { settle(nearest); onPick(0); return; }
    setChecked(x);
    setMisses((n) => n + 1);
    onPick(result === 'low' ? 1 : 2);
  };
  const show = () => { setShown(true); settle(judgePlace(x, answers, place).nearest); onPick(0); };

  const digits = width <= 2 ? 2 : width <= 20 ? 1 : 0;
  const say = (v: number) => formatNumber(v, digits);
  const meaning = placeMeaning(x, place);
  const Picture = on === 'graph' ? Plot : NumberLine;
  const live = { x, color: right ? 'yellow' as const : 'white' as const, ruler: /slope/i.test(place.check), label: judged ? say(x) : '', lit: focus || right };

  return (
    <div className="my-auto grid grid-cols-1 gap-3 @2xl:grid-cols-[1.75fr_1fr] @2xl:items-center @2xl:gap-5" onClick={(e) => e.stopPropagation()}>
      <p className="font-display text-xl font-bold leading-snug @2xl:col-start-2 @2xl:self-end @2xl:text-[1.375rem]" dir="auto"><RichInline text={q.prompt} /></p>
      <div ref={pad} data-testid="place" dir="ltr"
        className={cn('relative aspect-[2/1] w-full touch-pan-y select-none rounded-xl [container-type:inline-size] @2xl:col-start-1 @2xl:row-span-2 @2xl:row-start-1', right ? '' : 'cursor-ew-resize', focus && 'outline-2 outline-offset-4 outline-accent-400')}
        onPointerDown={(e) => { if (right || e.button !== 0) return; e.currentTarget.setPointerCapture(e.pointerId); drag(e); }}
        onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) drag(e); }}>
        <Picture scene={scene} stage={stage} live={live} />
        {/* The same point for the keyboard and for screen readers. */}
        <input type="range" min={place.xMin} max={place.xMax} step={width / 200} value={x} disabled={right} onChange={(e) => move(Number(e.target.value))}
          onKeyDown={(e) => { if (e.key === 'Enter' && moved) check(); }}
          onFocus={(e) => setFocus(e.target.matches(':focus-visible'))} onBlur={() => setFocus(false)}
          aria-label={t.videos.place.point} aria-valuetext={say(x)} className="pointer-events-none absolute inset-0 size-full opacity-0" />
      </div>
      <div className="flex flex-col gap-3 @2xl:col-start-2 @2xl:self-start">
        <p className="min-h-[3em] leading-snug" aria-live="polite" dir="auto">
          {judged ? (
            <>
              <strong className="text-accent-300">{right ? (shown ? '' : `${t.videos.right}. `) : `${t.videos.notYet}. `}</strong>
              {!right && <>{meaning ? t.videos.place.means(say(meaning.here), say(meaning.wanted)) : t.videos.place.at(say(x))} </>}
              <RichInline text={q.replies[picked] ?? ''} />
            </>
          ) : <span className="text-white/80">{t.videos.place.hint}</span>}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {right ? <button type="button" onClick={onGo} className="pressable h-11 rounded-full bg-white px-5 font-bold text-brand-950 hover:bg-brand-100">{t.videos.goOn}</button> : (
            <>
              <button type="button" onClick={check} disabled={!moved || judged} className="pressable h-11 rounded-full bg-accent-400 px-6 font-bold text-brand-950 hover:bg-accent-300 disabled:bg-white/12 disabled:text-white/65">{t.videos.place.check}</button>
              {misses >= 2 && <button type="button" onClick={show} className="pressable h-11 rounded-full bg-white/15 px-5 font-bold hover:bg-white/25">{t.videos.place.showMe}</button>}
              <button type="button" onClick={onGo} className="pressable h-11 rounded-full px-3 font-bold text-white/80 underline-offset-4 hover:underline">{misses ? t.videos.goOn : t.videos.skipQuestion}</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
