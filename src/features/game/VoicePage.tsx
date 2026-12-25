import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Mic, Pause, RotateCcw, Volume2 } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { useHideTabBar } from '@/app/chrome';
import { cn } from '@/lib/cn';
import { play } from '@/lib/sound';
import { Alert } from '@/ui/Alert';
import { Button } from '@/ui/Button';
import { linkButton } from '@/ui/linkButton';
import { LiveWave } from '@/ui/LiveWave';
import { Segmented } from '@/ui/Segmented';
import { reducedMotion } from '@/ui/motion';
import { track } from '@/features/stats/activity';
import { holdTone } from '@/features/media/tones';
import { SILENCE, STEPS, hear, listenTo, startOf, taskOf, type Reading, type Task } from '@shared/voice';
import { GameHead } from './GameHead';
import { showAfter } from './showAfter';
import { VOICE_TEXTS, type VoiceTexts } from './voiceTexts';
import { Mark, Onward, board, card } from './tripParts';

type Mode = 'voice' | 'dials';
/** See your voice: hum or whistle, and four small tasks show what high and loud look like. Everything is worked out on the device. */
export default function VoicePage() {
  const { t, locale } = useI18n();
  const tx = VOICE_TEXTS[locale];
  useHideTabBar();
  const [params] = useSearchParams();
  const [mode, setMode] = useState<Mode>(params.get('with') === 'dials' ? 'dials' : 'voice');
  const [round, setRound] = useState(0);
  const go = (m: Mode) => { setMode(m); setRound((r) => r + 1); };
  return (
    <div className="mx-auto max-w-2xl space-y-4 short:space-y-2">
      <GameHead name={t.game.voice.name} className="short:sr-only" />
      <Segmented<Mode> fill label={tx.mode} value={mode} onChange={go} options={(['voice', 'dials'] as const).map((m) => ({ value: m, label: tx.modes[m] }))} />
      <Steps key={round} mode={mode} tx={tx} go={go} />
    </div>
  );
}

/** What is heard right now, and how it looks: a fiftieth of a second as heights around 0. */
interface Moment { reading: Reading; line: Float32Array | null }
const WINDOW = 0.02, POINTS = 200;
const W = 340, H = 150, MID = 70;
/** One scale for both lines, so their heights can be compared; it shrinks when one of them would leave the picture. */
const fitting = (scale: number, ...lines: (Float32Array | null)[]) => Math.min(scale, ...lines.map((l) => (l ? 62 / Math.max(0.0001, ...Array.from(l, Math.abs)) : Infinity)));
const pathOf = (line: Float32Array, scale: number) => Array.from(line, (v, i) => `${i ? 'L' : 'M'}${((i / (line.length - 1)) * W).toFixed(1)} ${(MID - v * scale).toFixed(1)}`).join('');

/** The microphone, only while it is on: read about 15 times a second, never kept. */
const useMic = (onMoment: (m: Moment) => void) => {
  const [state, setState] = useState<'off' | 'asking' | 'on' | 'blocked' | 'none'>(() => (typeof navigator.mediaDevices?.getUserMedia === 'function' ? 'off' : 'none'));
  const end = useRef<() => void>(() => {}), tell = useRef(onMoment), gone = useRef(false);
  tell.current = onMoment;
  const stop = useCallback(() => { end.current(); end.current = () => {}; setState((s) => (s === 'on' ? 'off' : s)); }, []);
  const start = async () => {
    setState('asking');
    let stream: MediaStream | undefined, ctx: AudioContext | undefined;
    try {
      ctx = new AudioContext();
      // Untouched: the phone's own levelling would make loud and quiet look the same.
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      if (gone.current) throw new Error('left');
      if (ctx.state === 'suspended') await ctx.resume();
    } catch { stream?.getTracks().forEach((x) => x.stop()); void ctx?.close(); if (!gone.current) setState('blocked'); return; }
    const own = stream, at = ctx, ear = at.createAnalyser();
    ear.fftSize = 4096;
    const source = at.createMediaStreamSource(own);
    source.connect(ear);
    const samples = new Float32Array(ear.fftSize), long = Math.round(at.sampleRate * WINDOW);
    const timer = setInterval(() => {
      ear.getFloatTimeDomainData(samples);
      const recent = samples.subarray(samples.length - long * 3), from = startOf(recent, long);
      tell.current({ reading: listenTo(samples, at.sampleRate), line: Float32Array.from({ length: POINTS }, (_, i) => recent[from + Math.round((i / (POINTS - 1)) * (long - 1))] ?? 0) });
    }, reducedMotion() ? 200 : 66);
    end.current = () => { clearInterval(timer); source.disconnect(); own.getTracks().forEach((x) => x.stop()); void at.close(); };
    own.getTracks().forEach((x) => x.addEventListener('ended', stop));
    setState('on');
  };
  // Nobody listens in a tab that isn't looked at.
  useEffect(() => {
    gone.current = false;
    const hidden = () => { if (document.hidden) stop(); };
    document.addEventListener('visibilitychange', hidden);
    return () => { gone.current = true; document.removeEventListener('visibilitychange', hidden); end.current(); };
  }, [stop]);
  return { state, start, stop };
};

const Steps = ({ mode, tx, go }: { mode: Mode; tx: VoiceTexts; go: (m: Mode) => void }) => {
  const [n, setN] = useState(0);
  const [task, setTask] = useState<Task>(() => taskOf('hold'));
  const [moment, setMoment] = useState<Moment>({ reading: SILENCE, line: null });
  const [firstLine, setFirstLine] = useState<Float32Array | null>(null);
  const [scale, setScale] = useState(160);
  const solved = useRef(0), last = useRef(0), now = useRef(task), head = useRef<HTMLHeadingElement>(null), onward = useRef<HTMLButtonElement>(null), top = useRef<HTMLDivElement>(null);
  now.current = task;

  const onMoment = (m: Moment) => {
    const at = performance.now(), ms = Math.min(250, at - last.current);
    last.current = at;
    setMoment(m);
    // Until there is a first tone the line fits itself; after that its height means something.
    if (!now.current.base && m.reading.hz) setScale(24 / m.reading.level);
    const next = hear(now.current, m.reading, ms);
    if (next.done && !now.current.done) {
      play('right');
      solved.current++;
      if (next.step === 'hold') { setFirstLine(m.line); setScale(24 / Math.max(0.001, next.base!.level)); }
    }
    now.current = next;
    setTask(next);
  };
  const mic = useMic(onMoment);

  // The two dials: the same tasks, with a tone the app makes.
  const [hz, setHz] = useState(250), [loud, setLoud] = useState(30), [on, setOn] = useState(false);
  const tone = useRef<ReturnType<typeof holdTone> | null>(null), dials = useRef({ hz, loud, on });
  dials.current = { hz, loud, on };
  const tell = useRef(onMoment);
  tell.current = onMoment;
  useEffect(() => {
    if (!on) return;
    tone.current = holdTone(dials.current.hz, dials.current.loud / 100);
    const send = () => { const d = dials.current; tell.current({ reading: { hz: d.hz, level: d.loud / 200 }, line: Float32Array.from({ length: POINTS }, (_, i) => Math.sin(2 * Math.PI * d.hz * WINDOW * (i / (POINTS - 1))) * (d.loud / 200) * Math.SQRT2) }); };
    send();
    const timer = setInterval(send, 66), hidden = () => { if (document.hidden) setOn(false); };
    document.addEventListener('visibilitychange', hidden);
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', hidden); tone.current?.stop(); tone.current = null; };
  }, [on]);
  useEffect(() => { tone.current?.set(hz, loud / 100); }, [hz, loud]);

  const live = mode === 'voice' ? mic.state === 'on' : on;
  useEffect(() => { if (!live) { setMoment({ reading: SILENCE, line: null }); setTask((k) => (k.done ? k : taskOf(k.step, k.base))); } }, [live]);
  useEffect(() => { if (n) head.current?.focus({ preventScroll: true }); }, [n]);
  useEffect(() => { if (task.done) showAfter(top.current, onward.current); }, [task.done]);

  if (n >= STEPS.length) return <Done tx={tx} mode={mode} go={go} count={solved.current > 1} />;
  const forward = () => {
    if (n + 1 >= STEPS.length) { mic.stop(); setOn(false); }
    else setTask(taskOf(STEPS[n + 1], task.base));
    setN(n + 1);
  };
  const { step, base } = task, heard = moment.reading.hz, size = fitting(scale, moment.line, step === 'hold' ? null : firstLine);
  const hint = task.done || !live ? '' : (mode === 'dials' && tx.dialHint[task.hint]) || tx.hint[task.hint];
  return (
    <section className="space-y-3 short:space-y-2">
      <div>
        <p className="text-sm text-muted">{tx.step(n + 1, STEPS.length)}</p>
        <h2 ref={head} tabIndex={-1} className="text-balance font-display text-xl font-bold outline-none sm:text-2xl">{tx.task[step]}</h2>
        <p className="mt-1 text-muted short:text-sm">{mode === 'dials' && step === 'hold' ? tx.dialHold : tx.body[step]}</p>
      </div>
      <div ref={top} className={cn(board, 'space-y-1')}>
        <div className="flex min-h-9 items-baseline justify-between gap-3">
          <p className="font-display text-2xl font-bold tabular-nums text-[#febf46]" data-testid="now">{heard ? tx.hz(String(Math.round(heard))) : <span className="text-base font-semibold text-white/80">{tx.noTone}</span>}</p>
          {base && step !== 'hold' && <p className="text-sm font-semibold tabular-nums text-[#80b8ff]">{tx.first}: {tx.hz(String(Math.round(base.hz)))}</p>}
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto block w-full low:max-w-md" aria-hidden="true" direction="ltr">
          <path d={`M0 ${MID}H${W}`} stroke="#fff" strokeOpacity="0.3" />
          {firstLine && step !== 'hold' && <path d={pathOf(firstLine, size)} fill="none" stroke="#80b8ff" strokeOpacity="0.75" strokeWidth="2.5" strokeLinejoin="round" data-line="first" />}
          {moment.line && <path d={pathOf(moment.line, size)} fill="none" stroke="#febf46" strokeWidth="3.5" strokeLinejoin="round" data-line="now" />}
          <path d={`M1 ${H - 14}v6H${W - 1}v-6`} fill="none" stroke="#fff" strokeOpacity="0.7" strokeWidth="1.3" />
        </svg>
        <p className="text-center text-sm text-white/85">{tx.window}</p>
      </div>

      {task.done ? (
        <>
          <div role="status" className={cn(card, 'flex animate-fade-in items-start gap-3')}><Mark ok /><p className="pt-0.5 font-semibold">{tx.seen[step](Math.round((task.base ?? SILENCE).hz))}</p></div>
          <Button ref={onward} size="lg" className="w-full sm:w-auto" onClick={forward}>{n + 1 === STEPS.length ? tx.result : tx.next}<Onward /></Button>
        </>
      ) : live && <p role="status" className={cn('text-balance font-semibold', mode === 'voice' ? 'min-h-12' : 'min-h-6')} data-testid="hint">{hint}</p>}

      {mode === 'dials' && !task.done && (
        <div className="grid grid-cols-2 gap-4">
          {([['high', hz, setHz, 150, 1200, 10], ['loud', loud, setLoud, 10, 100, 5]] as const).map(([what, value, set, min, max, by]) => (
            <label key={what} className="block space-y-1 font-semibold">
              <span className="block">{tx[what]}</span>
              <input type="range" dir="ltr" min={min} max={max} step={by} value={value} onChange={(e) => set(Number(e.target.value))} aria-valuetext={what === 'high' ? tx.hz(String(value)) : tx.strength(value)} className="block h-11 w-full accent-brand-600 dark:accent-brand-400" />
            </label>
          ))}
        </div>
      )}
      {mode === 'voice' && (mic.state === 'blocked' || mic.state === 'none') && <Alert>{tx[mic.state]}</Alert>}
      {!task.done && (
        <div className="flex flex-wrap items-center gap-2">
          {mode === 'dials' ? (
            <Button size="lg" variant={on ? 'secondary' : 'primary'} className="flex-1" icon={on ? <Pause className="size-5" /> : <Volume2 className="size-5" />} onClick={() => setOn(!on)}>{on ? tx.pause : tx.play}</Button>
          ) : mic.state === 'none' ? <Button size="lg" className="flex-1" onClick={() => go('dials')}>{tx.toDials}</Button> : (
            <>
              <Button size="lg" variant={live ? 'secondary' : 'primary'} className="flex-1" disabled={mic.state === 'asking'} icon={<Mic className="size-5" />} onClick={() => { if (live) mic.stop(); else void mic.start(); }}>{live ? tx.stop : tx.start}</Button>
              {mic.state === 'blocked' && <Button size="lg" variant="secondary" className="flex-1" onClick={() => go('dials')}>{tx.toDials}</Button>}
            </>
          )}
          {/* The other steps are measured against the first tone. */}
          {step !== 'hold' && <Button size="lg" variant="ghost" onClick={forward}>{tx.skip}</Button>}
        </div>
      )}
      {mode === 'voice' && !live && !task.done && <p className="text-sm text-muted">{tx.stays}</p>}
    </section>
  );
};

const Done = ({ tx, mode, go, count }: { tx: VoiceTexts; mode: Mode; go: (m: Mode) => void; /** Skipped through isn't played. */ count: boolean }) => {
  const head = useRef<HTMLHeadingElement>(null);
  useEffect(() => { play('done'); if (count) track({ quizzes: 1 }); head.current?.focus({ preventScroll: true }); }, []);
  return (
    <section className={cn(card, 'animate-fade-in space-y-5 text-center')}>
      <LiveWave expression="starry" size={104} className="mx-auto" />
      <div>
        <h2 ref={head} tabIndex={-1} className="font-display text-2xl font-bold outline-none">{tx.done}</h2>
        <p className="mx-auto mt-1 max-w-prose text-muted">{tx.doneBody}</p>
      </div>
      <div className="mx-auto flex max-w-md flex-col gap-2">
        <Button size="lg" onClick={() => go(mode === 'voice' ? 'dials' : 'voice')}>{mode === 'voice' ? tx.toDials : tx.toVoice}</Button>
        <Button size="lg" variant="secondary" icon={<RotateCcw className="size-4" />} onClick={() => go(mode)}>{tx.again}</Button>
        <Link to="/videos/example-hum" className={cn(linkButton, 'text-brand-700 hover:bg-surface-2 dark:text-brand-300')}>{tx.lesson}</Link>
      </div>
    </section>
  );
};
