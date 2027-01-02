import { useAuth } from '@/features/auth/AuthProvider';
import { isYoung } from '@shared/grades';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Captions, ChevronDown, ChevronLeft, ChevronRight, Maximize, MessageCircleQuestion, Minimize2, Pause, Play, RotateCcw, Volume2, VolumeX } from '@/ui/icons';
import { useT } from '@/i18n';
import { ltr } from '@/ui/ltr';
import { cn } from '@/lib/cn';
import { storage } from '@/lib/storage';
import { Button } from '@/ui/Button';
import type { Locale } from '@shared/locales';
import { sceneBeats, stageAt, type LessonKind, type VideoLesson } from '@shared/videoLesson';
import { estimateMs, speak, useVoices, type Voice } from '@/features/media/speech';
import { primeAudio, useCloudVoices } from '@/features/media/cloudVoice';
import { VOICE_PAIRS } from '@shared/tts';
import { REST_MS, TONE_MS, hearTones, primeTones, stopTones } from '@/features/media/tones';
import { parseTone } from '@shared/sound';
import { usePlayback, type Unit } from '@/features/media/usePlayback';
import { WaveStill } from '@/wave/Still';
import { RichInline } from '@/ui/Rich';
import { ScenePicture, SceneView } from './SceneView';
import { PlaceView } from './PlaceView';
import { QuestionView } from './QuestionView';
import { SayFirst } from './SayFirst';
import { SAY_FIRST_TEXTS } from './sayFirstTexts';
import { LectureWords, type LectureQuote } from '@/features/media/LectureWords';
import type { Feeling } from '@/wave/bus';
import { clock, watched, went } from '@/features/media/place';

/** Wave teaches from the corner, with a face to fit the moment. */
const FACE: Partial<Record<LessonKind, Feeling>> = { hook: 'surprised', math: 'curious', walk: 'thinking', market: 'thinking', trade: 'happy', strips: 'thinking', sound: 'surprised', graph: 'thinking', atoms: 'curious', circuit: 'thinking', forces: 'curious', genes: 'thinking', herd: 'thinking', chance: 'surprised', parts: 'thinking', sky: 'proud', question: 'thinking', place: 'thinking', sentence: 'cheeky', compare: 'cheeky', recap: 'proud' };

const RATES = [0.75, 1, 1.25, 1.5, 2];
const RATE_KEY = 'bw.videoRate';

interface Props {
  /** Remembers where the student stopped. */
  id: string;
  lesson: VideoLesson;
  locale: Locale;
  /** Pause and ask the tutor about the current scene. */
  onAsk?: (sceneIndex: number) => void;
  /** Per scene: where the lecture it was made from says it. */
  sources?: (LectureQuote | null)[];
  /** What to do after the lesson. */
  after?: ReactNode;
}

export const VideoPlayer = ({ id, lesson, locale, onAsk, sources, after }: Props) => {
  const t = useT();
  // Most videos go too fast for the youngest. Longer pauses keep the voice natural; a slower voice would drawl.
  const calm = isYoung(useAuth().profile?.grade);
  const voices = useVoices(locale);
  const cloud = useCloudVoices();
  const [voiceOn, setVoiceOn] = useState(true);
  const sounding = useRef(voiceOn);
  sounding.current = voiceOn;
  const [captions, setCaptions] = useState(true);
  const [rate, setRate] = useState(() => { const r = Number(storage.get(RATE_KEY)); return RATES.includes(r) ? r : 1; });
  const [started, setStarted] = useState(false);
  const [voicesChecked, setVoicesChecked] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const frame = useRef<HTMLDivElement>(null);

  useEffect(() => { const timer = setTimeout(() => setVoicesChecked(true), 1500); return () => clearTimeout(timer); }, []);

  const voice: Voice = !voiceOn ? null : cloud ? { cloud: VOICE_PAIRS[locale][0] } : voices[0] ?? null;
  const beats = useMemo(() => lesson.scenes.map(sceneBeats), [lesson]);
  // Before the summary of a whole lesson the student says the main ideas first: `k` is -1 there.
  const last = lesson.scenes.at(-1);
  const sayFirst = last?.kind === 'recap' && last.items.length > 1 && lesson.scenes.length > 3;
  const units = useMemo(() => {
    let from = 0;
    const unit = (text: string, si: number, k: number, more: { cues: number[]; pauseAfter: number; hold: boolean }) => {
      const ms = estimateMs(text), u: Unit & { scene: number; k: number; from: number; ms: number } = { text, scene: si, k, voice, from, ms, ...more };
      from += ms + more.pauseAfter;
      return u;
    };
    return lesson.scenes.flatMap((scene, si) => [
      ...(sayFirst && si === lesson.scenes.length - 1 ? [unit(SAY_FIRST_TEXTS[locale][calm ? 'young' : 'ask'], si, -1, { cues: [], pauseAfter: 0, hold: true })] : []),
      ...beats[si].map((b, k) => {
        const end = k === beats[si].length - 1;
        const tones = scene.kind !== 'sound' ? [] : b.cues.flatMap((c) => scene.items.filter((it) => it.id === c.id && c.do === 'show').map((it) => parseTone(it.text)!));
        // Each scene stays up a moment after its last sentence, so its picture can sink in.
        const u = unit(b.text, si, k, { cues: b.cues.map((c) => c.at), pauseAfter: (end ? (calm ? 1700 : 1000) : calm ? 700 : 320) + tones.length * (TONE_MS + REST_MS), hold: end && Boolean(scene.question) });
        // A tone is heard when the teacher has finished the sentence about it, never under the voice.
        const pause = u.pauseAfter;
        return tones.length ? { ...u, pauseAfter: () => { if (sounding.current) hearTones(tones); return pause as number; } } : u;
      }),
    ]);
  }, [lesson, beats, voice, calm, locale, sayFirst]);
  const total = units.length ? units[units.length - 1].from + units[units.length - 1].ms : 0;
  const [left] = useState(() => {
    let at = watched.get(id);
    // After a while the drawing says nothing by itself: go on from where it began.
    if (at < units.length - 1 && went.longAgo(id)) { let si = units[at]?.scene ?? 0; while (si > 0 && lesson.scenes[si].keep) si--; at = units.findIndex((u) => u.scene === si); }
    return at > 1 && at < units.length - 1 ? at : 0;
  });
  const { index, cue, playing, held, ended, play, pause, seek, toggle } = usePlayback(units, rate, left);

  useEffect(() => stopTones, [playing, index]);

  const current = units[index];
  const sceneIndex = current?.scene ?? 0;
  const scene = lesson.scenes[sceneIndex];
  const stage = useMemo(() => stageAt(scene, beats[sceneIndex], current?.k ?? 0, cue), [scene, beats, sceneIndex, current?.k, cue]);
  // Scenes that go on drawing on the same picture stay mounted: nothing is drawn twice.
  let picture = sceneIndex;
  while (picture > 0 && lesson.scenes[picture].keep) picture--;

  // A question about a drawing keeps that drawing in sight, as it was left.
  const asked = scene?.kind === 'question' && scene.keep ? lesson.scenes[sceneIndex - 1] : undefined;
  const drawing = useMemo(() => {
    if (!asked) return null;
    const b = beats[sceneIndex - 1];
    return <ScenePicture scene={asked} stage={{ ...stageAt(asked, b, b.length - 1, b.at(-1)?.cues.length ?? 0), focus: null }} />;
  }, [asked, beats, sceneIndex]);

  const chapters = useMemo(() => {
    const starts = lesson.scenes.map((s, i) => ({ name: s.chapter, scene: i })).filter((c) => c.name);
    const list = starts.length > 1 ? starts : lesson.scenes.map((s, i) => ({ name: s.heading, scene: i }));
    return list.map((c, i) => {
      const first = units.findIndex((u) => u.scene === c.scene);
      const next = list[i + 1] ? units.findIndex((u) => u.scene === list[i + 1].scene) : units.length;
      return { ...c, first, next, from: units[first]?.from ?? 0, to: units[next]?.from ?? total };
    });
  }, [lesson, units, total]);

  // The answer to a picked option, spoken by the same teacher.
  const stopReply = useRef<() => void>(() => {});
  const quiet = () => { stopReply.current(); stopReply.current = () => {}; };
  useEffect(() => { setPicked(null); return () => stopReply.current(); }, [sceneIndex]);
  const pick = (i: number) => {
    quiet();
    pause();
    setStarted(true);
    setPicked(i);
    const reply = scene.question?.replies[i];
    if (reply && voice) stopReply.current = speak(reply, { voice, rate }, () => {});
  };

  const sceneStart = (si: number) => Math.max(0, units.findIndex((u) => u.scene === si));
  const jump = (i: number, opts?: { play?: boolean }) => { quiet(); setStarted(true); seek(i, opts); };
  const goScene = (si: number) => { if (si >= 0 && si < lesson.scenes.length) jump(sceneStart(si)); };
  const hasTones = lesson.scenes.some((s) => s.kind === 'sound');
  const prime = () => { primeAudio(); if (hasTones) primeTones(); };
  const saying = current?.k === -1 && started && !ended;
  const goOn = () => { prime(); jump(current?.k === -1 ? index + 1 : sceneStart(sceneIndex + 1), { play: true }); };
  const start = () => { prime(); quiet(); setStarted(true); play(); };
  const press = () => { if (held) goOn(); else if (started) { prime(); quiet(); toggle(); } else start(); };

  useEffect(() => {
    if (!started) return;
    watched.set(id, ended ? 0 : index);
    const at = units[index]?.from ?? 0;
    went.set(id, { kind: 'video', part: total ? at / total : 0, leftMs: total - at, chapter: chapters.filter((c) => c.from <= at).at(-1)?.name ?? '', ended });
  }, [id, started, ended, index]);
  useEffect(() => { storage.set(RATE_KEY, String(rate)); }, [rate]);

  // A lesson is watched, not touched: keep the screen on while it plays.
  useEffect(() => {
    if (!playing || !('wakeLock' in navigator)) return;
    let lock: WakeLockSentinel | undefined, over = false;
    navigator.wakeLock.request('screen').then((l) => { if (over) void l.release(); else lock = l; }).catch(() => {});
    return () => { over = true; void lock?.release().catch(() => {}); };
  }, [playing]);

  // Full screen; where a page can't have it (iPhone), the player fills the window instead.
  const [full, setFull] = useState<false | 'screen' | 'window'>(false);
  useEffect(() => {
    const onChange = () => setFull((f) => (document.fullscreenElement === frame.current ? 'screen' : f === 'screen' ? false : f));
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);
  useEffect(() => {
    if (full !== 'window') return;
    const before = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = before; };
  }, [full]);
  const fullscreen = () => {
    if (full === 'window') { setFull(false); return; }
    if (document.fullscreenElement) { void document.exitFullscreen(); return; }
    const el = frame.current;
    if (!el?.requestFullscreen) { setFull('window'); return; }
    el.requestFullscreen().catch(() => setFull('window'));
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (e.ctrlKey || e.metaKey || e.altKey || el?.closest?.('input, textarea, select, [contenteditable="true"], [role="dialog"], [role="radiogroup"]')) return;
      if (e.key === 'Escape' && full === 'window') setFull(false);
      else if (e.key === 'k' || (e.key === ' ' && !el?.closest('button, a, summary'))) { e.preventDefault(); press(); }
      else if (e.key === 'ArrowRight') { if (index < units.length - 1) jump(index + 1); }
      else if (e.key === 'ArrowLeft') { if (index > 0) jump(index - 1); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!scene || !current) return null;
  const now = ended ? total : current.from;
  const asking = (Boolean(scene.question) || saying) && started && !ended;
  const face: Feeling = ended ? 'happy' : picked !== null ? (picked === (scene.question?.correctIndex ?? 0) ? 'proud' : 'thinking') : FACE[scene.kind] ?? 'happy';
  const view = saying ? <SayFirst ask={current.text} count={scene.items.length} onShow={goOn} /> : (
    <SceneView scene={scene} stage={stage} aside={<WaveStill feeling={face} size="100%" />}>
      {scene.question && (scene.kind === 'place' ? <PlaceView key={sceneIndex} scene={scene} stage={stage} picked={picked} onPick={pick} onGo={goOn} /> : <QuestionView question={scene.question} picture={drawing} picked={picked} onPick={pick} onGo={goOn} />)}
    </SceneView>
  );
  // The last quote stays up until the next one, so the page under the picture doesn't jump.
  const source = sources?.slice(0, sceneIndex + 1).findLast(Boolean) ?? sources?.find(Boolean);
  const quietButton = full ? 'text-white hover:bg-white/15' : '';

  return (
    <div className="space-y-4">
      <div ref={frame} className={cn('flex flex-col gap-2', full && 'bg-navy p-3 text-white sm:p-4', full === 'window' && 'fixed inset-0 z-[70] !m-0 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-[max(0.75rem,env(safe-area-inset-top))]')}>
        <div className={cn(full && 'flex min-h-0 flex-1 items-center justify-center [container-type:size]')}>
          {/* A phone gets a taller picture, so the words on it can be bigger. A question may grow past it. */}
          <div data-testid="stage" data-still={!playing && !held || undefined} onClick={() => { if (started && !asking) press(); }}
            className={cn('relative grid grid-cols-1 overflow-hidden rounded-xl bg-navy text-white [container-type:inline-size] [&_:not(pre)>code]:bg-white/15',
              full ? 'w-[min(100cqw,133cqh)] sm:w-[min(100cqw,177.7cqh)]' : 'w-full')}>
            <div className="col-start-1 row-start-1 aspect-[4/3] w-full sm:aspect-video" aria-hidden="true" />
            {started ? (
              <div key={saying ? 'say' : picture} className={cn('animate-fade-in', asking ? 'col-start-1 row-start-1 min-w-0' : 'absolute inset-0')}>{view}</div>
            ) : (
              <div className="absolute inset-0 flex flex-col items-start justify-between gap-3 p-[5cqw]">
                <div className="min-w-0">
                  <p className="text-[clamp(1.5rem,6.4cqw,4.25rem)] font-extrabold tracking-tight leading-[1.08]" dir="auto"><RichInline text={lesson.scenes[0].heading || lesson.title} /></p>
                  <p className="mt-[1.6cqw] text-[clamp(0.875rem,2.4cqw,1.375rem)] text-brand-200">{t.videos.about(Math.max(1, Math.round(total / 60_000)))}</p>
                </div>
                <div className="flex w-full items-end justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    <Button variant="white" size="lg" icon={<Play className="size-5" />} onClick={start}>{left ? t.videos.carryOn(clock(units[left].from)) : t.videos.startLesson}</Button>
                    {left > 0 && <button type="button" className="min-h-11 font-semibold underline-offset-4 hover:underline" onClick={() => { prime(); jump(0, { play: true }); }}>{t.videos.startOver}</button>}
                  </div>
                  <span className="w-[24cqw] shrink-0" aria-hidden="true"><WaveStill feeling="happy" size="100%" /></span>
                </div>
              </div>
            )}
          </div>
        </div>

        {ended ? (
          <div className="flex flex-wrap items-center gap-3 border-y-2 border-accent-400 bg-surface py-3 text-fg">
            <p className="me-auto text-lg font-extrabold tracking-tight">{t.videos.finished}</p>
            {after}
            <Button variant="secondary" icon={<RotateCcw className="size-4" />} onClick={start}>{t.videos.replay}</Button>
          </div>
        ) : captions && started && (
          <p className={cn('flex min-h-[4.5rem] items-center justify-center rounded-xl px-3 py-2 text-center leading-snug sm:min-h-[3.5rem]', full ? 'text-lg' : 'bg-surface-2 text-base')} dir="auto">{ltr(current.text)}</p>
        )}

        {/* In every language time runs to the right and "play" points there, as in the players students know. */}
        <div className="flex items-center gap-3" dir="ltr">
        <div className="relative h-6 min-w-0 flex-1">
          <div className="absolute inset-x-0 top-1/2 flex h-2 -translate-y-1/2 gap-1" aria-hidden="true">
            {chapters.map((c) => (
              <span key={c.scene} className={cn('relative min-w-1 overflow-hidden rounded-full', full ? 'bg-white/20' : 'bg-line')} style={{ flexGrow: c.to - c.from, flexBasis: 0 }}>
                <span className={cn('absolute inset-0 origin-left transition-transform duration-300', full ? 'bg-accent-400' : 'bg-brand-600 dark:bg-brand-400')} style={{ transform: `scaleX(${Math.min(1, Math.max(0, (now - c.from) / Math.max(1, c.to - c.from)))})` }} />
              </span>
            ))}
          </div>
          <input type="range" min={0} max={total} step={1} value={now} aria-label={t.videos.position}
            aria-valuetext={`${t.videos.at(clock(now), clock(total))}, ${chapters.filter((c) => c.from <= now).at(-1)?.name ?? ''}`}
            onChange={(e) => { const at = Number(e.target.value); const i = units.findLastIndex((u) => u.from <= at); if (i !== index || ended) jump(i); }}
            onKeyDown={(e) => {
              const step = e.key === 'ArrowUp' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowDown' || e.key === 'ArrowLeft' ? -1 : 0;
              if (step) { e.preventDefault(); jump(index + step); }
            }}
            className="lesson-bar absolute inset-0 size-full" />
        </div>
        <span className={cn('shrink-0 text-sm tabular-nums', full ? 'text-white/80' : 'text-muted')}>{clock(now)} / {clock(total)}</span>
        </div>

        {/* On a phone two even rows of four. */}
        <div className="items-center gap-1 max-sm:grid max-sm:grid-cols-4 max-sm:[&_button]:w-full! sm:flex" dir="ltr">
          <Button size="icon" aria-label={playing ? t.videos.pause : t.videos.play} onClick={press}>
            {playing ? <Pause className="size-5" aria-hidden="true" /> : <Play className="size-5" aria-hidden="true" />}
          </Button>
          <Button variant="ghost" size="icon" className={quietButton} aria-label={t.videos.sayAgain} title={t.videos.sayAgain} disabled={!started} onClick={() => { prime(); jump(cue === 0 && index > 0 && playing ? index - 1 : index, { play: true }); }}>
            <RotateCcw className="size-5" aria-hidden="true" />
          </Button>
          <Button variant="ghost" size="icon" className={quietButton} aria-label={t.videos.prevScene} title={t.videos.prevScene} onClick={() => goScene(sceneIndex - 1)} disabled={sceneIndex === 0}>
            <ChevronLeft className="size-5" aria-hidden="true" />
          </Button>
          <Button variant="ghost" size="icon" className={quietButton} aria-label={t.videos.nextScene} title={t.videos.nextScene} onClick={() => goScene(sceneIndex + 1)} disabled={sceneIndex >= lesson.scenes.length - 1}>
            <ChevronRight className="size-5" aria-hidden="true" />
          </Button>

          <div className="ms-auto flex items-center gap-1 max-sm:contents">
            <label className="sr-only" htmlFor="video-rate">{t.videos.speed}</label>
            <select id="video-rate" value={rate} onChange={(e) => setRate(Number(e.target.value))} title={t.videos.speed}
              className="h-11 appearance-none rounded-xl bg-surface-2 px-3 text-center text-fg [text-align-last:center] max-sm:w-full">
              {RATES.map((r) => <option key={r} value={r}>{r}×</option>)}
            </select>
            <Button variant="ghost" size="icon" className={quietButton} aria-pressed={captions} aria-label={t.videos.captions} title={t.videos.captions} onClick={() => setCaptions((c) => !c)}>
              <Captions className={cn('size-5', !captions && 'opacity-40')} aria-hidden="true" />
            </Button>
            <Button variant="ghost" size="icon" className={quietButton} aria-pressed={voiceOn} aria-label={voiceOn ? t.videos.voiceOn : t.videos.voiceOff} title={voiceOn ? t.videos.voiceOn : t.videos.voiceOff}
              onClick={() => { quiet(); stopTones(); setVoiceOn((v) => !v); }}>
              {voiceOn ? <Volume2 className="size-5" aria-hidden="true" /> : <VolumeX className="size-5" aria-hidden="true" />}
            </Button>
            <Button variant="ghost" size="icon" className={quietButton} aria-label={full ? t.videos.exitFullscreen : t.videos.fullscreen} title={full ? t.videos.exitFullscreen : t.videos.fullscreen} onClick={fullscreen}>
              {full ? <Minimize2 className="size-5" aria-hidden="true" /> : <Maximize className="size-5" aria-hidden="true" />}
            </Button>
          </div>
        </div>
      </div>

      {voicesChecked && voiceOn && !cloud && voices.length === 0 && <p className="text-sm text-muted">{t.videos.noVoice}</p>}

      {onAsk && <Button variant="secondary" className="max-sm:w-full" icon={<MessageCircleQuestion className="size-4" />} onClick={() => { pause(); quiet(); onAsk(sceneIndex); }}>{t.videos.ask}</Button>}

      {source && <LectureWords quote={source} className="min-h-[4.5rem]" />}

      {/* Everything that is said, to read, search and jump: tap a sentence to hear it. */}
      <details className="group">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-4 text-xl font-extrabold tracking-tight [&::-webkit-details-marker]:hidden">
          {t.videos.parts}<ChevronDown className="size-5 shrink-0 transition-transform group-open:rotate-180" aria-hidden="true" />
        </summary>
        <ol className="space-y-4 pb-4">
          {chapters.map((c) => (
            <li key={c.scene}>
              <button type="button" onClick={() => jump(c.first)} className="flex min-h-11 w-full items-center gap-3 text-start font-bold hover:text-brand-700 dark:hover:text-brand-300">
                <span className="w-10 shrink-0 text-sm font-semibold tabular-nums text-muted" dir="ltr">{clock(c.from)}</span><span dir="auto">{c.name}</span>
              </button>
              <p className="ps-[3.25rem] leading-relaxed" dir="auto">
                {units.slice(c.first, c.next).map((u, i) => {
                  const at = c.first + i, here = started && !ended && at === index;
                  return <button key={at} type="button" onClick={() => jump(at)} aria-current={here || undefined} className={cn('me-1 inline rounded text-start hover:bg-surface-2', here ? 'bg-brand-200 text-brand-950' : 'text-muted hover:text-fg')}>{u.text}</button>;
                })}
              </p>
            </li>
          ))}
        </ol>
      </details>
    </div>
  );
};
