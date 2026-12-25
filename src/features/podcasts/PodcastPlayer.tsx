import { useAuth } from '@/features/auth/AuthProvider';
import { isYoung } from '@shared/grades';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ChevronsLeft, ChevronsRight, Hand, Headphones, MessageCircleQuestion, Moon, Pause, Play, RotateCcw, SkipBack, SkipForward, Star } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { ltr } from '@/ui/ltr';
import { cn } from '@/lib/cn';
import { storage } from '@/lib/storage';
import { Button } from '@/ui/Button';
import type { Locale } from '@shared/locales';
import type { Tone } from '@shared/tone';
import { CHOOSE_MS, gapBefore, type PodcastScript } from '@shared/podcast';
import { estimateMs, speak, useVoices, type Voice } from '@/features/media/speech';
import { primeAudio, useCloudVoices } from '@/features/media/cloudVoice';
import { clock, listened, moments, stood, went } from '@/features/media/place';
import { sting } from '@/features/media/sting';
import { VOICE_PAIRS } from '@shared/tts';
import { usePlayback } from '@/features/media/usePlayback';
import { LectureWords, type LectureQuote } from '@/features/media/LectureWords';
import { RaiseHand, type AskedQuestion } from './RaiseHand';
import { YourAnswer, YourTurn } from './YourTurn';
import { lineMeant } from '@shared/moments';
import { Moments } from './Moments';
import { StandNow, TakeASide } from './Stand';
import { OnTheGo } from './OnTheGo';
import { HostFace } from './HostFace';
import { TONE_TEXTS } from './toneTexts';
import { MOMENT_TEXTS } from './momentTexts';

const RATES = [0.75, 1, 1.25, 1.5, 2];
const RATE_KEY = 'bw.podcastRate';
const SLEEP = [5, 10, 20, 30];
/** A control on the blue player: white icon, a soft white wash on hover. */
const PLAYER_BTN = 'flex size-11 items-center justify-center rounded-full text-white transition-[background-color,transform] duration-150 hover:bg-white/15 active:scale-95 disabled:opacity-40';
const PLAYER_SELECT = 'h-10 max-w-full rounded-full bg-white/15 px-3 text-sm font-semibold text-white ring-1 ring-inset ring-white/30 pointer-coarse:h-11 [&>option]:bg-surface [&>option]:text-fg';

const HOST_STYLE = [
  'bg-violet-100 text-violet-700 dark:bg-violet-900/60 dark:text-violet-200',
  'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-200',
];

interface Props {
  /** Remembers where the listener stopped. */
  id: string;
  script: PodcastScript;
  locale: Locale;
  title: string;
  onAsk?: (lineIndex: number) => void;
  /** The listener's first name, for the hosts to greet them when they raise their hand. */
  listener?: string;
  /** Per line: where the lecture it was made from says it. */
  sources?: (LectureQuote | null)[];
  /** What to do next, shown when the episode is over. */
  after?: ReactNode;
}

export const PodcastPlayer = ({ id, script, locale, title, onAsk, listener, sources, after }: Props) => {
  const { t, locale: words } = useI18n();
  const tp = t.podcasts;
  const tx = MOMENT_TEXTS[words];
  const { lines, hosts } = script;
  const voices = useVoices(locale);
  const cloud = useCloudVoices();
  /** The youngest get more time between the lines. */
  const hurry = isYoung(useAuth().profile?.grade) ? 0.6 : 1;
  const [rate, setRate] = useState(() => { const r = Number(storage.get(RATE_KEY)); return RATES.includes(r) ? r : 1; });
  useEffect(() => { storage.set(RATE_KEY, String(rate)); }, [rate]);
  const [voicesChecked, setVoicesChecked] = useState(false);
  useEffect(() => { const timer = setTimeout(() => setVoicesChecked(true), 1500); return () => clearTimeout(timer); }, []);

  // Two different voices when the device has them; otherwise one voice at two pitches.
  const v0: Voice = cloud ? { cloud: VOICE_PAIRS[locale][0] } : voices[0] ?? null;
  const v1: Voice = cloud ? { cloud: VOICE_PAIRS[locale][1] } : voices.find((v) => v !== v0) ?? v0;
  const samePitch = !cloud && v0 === v1;
  const unit = useCallback((l: { speaker: number; text: string; tone?: Tone }) => ({
    text: l.text,
    tone: l.tone,
    voice: l.speaker === 1 ? v1 : v0,
    pitch: samePitch ? (l.speaker === 1 ? 0.85 : 1.15) : 1,
    pauseAfter: 220,
  }), [v0, v1, samePitch]);
  // The script says how the next line comes in: at once, after a beat, or after time to think.
  const units = useMemo(() => lines.map((l, i) => ({ ...unit(l), pauseAfter: () =>
      // Answers to read need more time than silence, but only for someone who is looking.
      (lines[i + 1]?.guess && !document.hidden ? CHOOSE_MS : gapBefore(lines, i + 1, rate * hurry)), think: lines[i + 1]?.pace === 'think' })), [lines, unit, rate, hurry]);
  const [left] = useState(() => {
    let at = listened.get(id);
    // After a while, a little earlier: enough to hear what they were talking about.
    if (went.longAgo(id)) for (let back = 3; back > 0 && at > 0 && !lines[at]?.chapter; back--) at--;
    return at > 1 && at < lines.length - 1 ? at : 0;
  });
  const { index, playing, waiting, ended, play, pause, seek, toggle } = usePlayback(units, rate, left);
  const [started, setStarted] = useState(false);
  // A debate: which side the listener is on before it begins.
  const [side, setSide] = useState(() => (script.stand ? stood.get(id) : undefined));
  const asking = Boolean(script.stand) && !started && index === 0 && side === undefined;
  useEffect(() => { if (playing) setStarted(true); }, [playing]);

  const times = useMemo(() => {
    let at = 0;
    return lines.map((l, i) => { at += gapBefore(lines, i, hurry); const from = at; at += estimateMs(l.text); return { from, to: at }; });
  }, [lines]);
  const total = times[times.length - 1]?.to ?? 0;
  const chapters = useMemo(() => {
    const starts = lines.flatMap((l, i) => (l.chapter ? [i] : []));
    return starts.map((first, n) => ({ first, name: lines[first].chapter, next: starts[n + 1] ?? lines.length }));
  }, [lines]);
  const chapter = Math.max(0, chapters.findLastIndex((c) => c.first <= index));
  useEffect(() => {
    if (!started) return;
    listened.set(id, ended ? 0 : index);
    const at = times[index]?.from ?? 0;
    went.set(id, { kind: 'podcast', part: total ? at / total : 0, leftMs: total - at, chapter: chapters[chapter]?.name ?? '', ended });
  }, [id, started, ended, index]);

  // Raise your hand: pause, ask, the hosts answer, then the episode carries on.
  const [hand, setHand] = useState(false);
  const [questions, setQuestions] = useState<AskedQuestion[]>([]);
  const raise = () => { primeAudio(); setReply(null); pause(); setHand(true); };
  const resume = useCallback(() => { setHand(false); if (!ended) play(); }, [ended, play]);

  // The listener's answers, by the line that gives the hosts' own. `reply` is on while the host reacts to one.
  const [picked, setPicked] = useState<Record<number, number>>({});
  const [reply, setReply] = useState<{ line: number; speaker: number; text: string; tone?: Tone } | null>(null);
  const pick = useCallback((n: number) => {
    const at = index + 1, guess = lines[at]?.guess, text = guess?.replies[n];
    if (!text) return;
    primeAudio();
    pause();
    setPicked((all) => ({ ...all, [at]: n }));
    // To a right answer the host says something cheeky, never praise.
    setReply({ line: at, speaker: lines[index].speaker, text, ...(n === guess!.answer && { tone: 'tease' as const }) });
  }, [index, lines, pause]);
  const how = useRef({ unit, rate, seek });
  how.current = { unit, rate, seek };
  useEffect(() => {
    if (!reply) return;
    const u = how.current.unit(reply);
    return speak(u.text, { voice: u.voice, rate: how.current.rate, pitch: u.pitch, tone: u.tone }, () => {
      setReply(null);
      how.current.seek(reply.line, { play: true });
    });
  }, [reply]);

  // Marking a moment that wasn't clear, while the episode goes on.
  const [marks, setMarks] = useState(() => moments.get(id).filter((n) => n < lines.length));
  const [justMarked, setJustMarked] = useState(0);
  const [go, setGo] = useState(false);
  const began = useRef(0);
  useEffect(() => { began.current = Date.now(); }, [index, playing]);
  const keepMarks = (all: number[]) => { setMarks(all); moments.set(id, all); };
  const meant = () => (playing && !waiting ? lineMeant(index, Date.now() - began.current) : index);
  const mark = () => {
    const at = meant();
    if (!marks.includes(at)) keepMarks([...marks, at].sort((a, b) => a - b));
    setJustMarked(Date.now());
    sting('mark');
    navigator.vibrate?.(20);
  };
  useEffect(() => { if (!justMarked) return; const timer = setTimeout(() => setJustMarked(0), 1600); return () => clearTimeout(timer); }, [justMarked]);
  const again = () => { setReply(null); primeAudio(); began.current = Date.now(); seek(meant(), { play: true }); };

  const jump = (i: number) => { setReply(null); seek(i); };
  const playFrom = (i: number) => { setReply(null); primeAudio(); seek(i, { play: true }); };
  const press = () => {
    primeAudio();
    // Pausing the host's reaction: the episode waits at the line after it.
    if (reply) { setReply(null); seek(reply.line); return; }
    if (!playing && (ended || !started) && (ended || index === 0)) sting('open');
    toggle();
  };

  // A new chapter is announced by two soft notes in the pause before it.
  const wasAt = useRef(index);
  useEffect(() => {
    const stepped = index === wasAt.current + 1;
    wasAt.current = index;
    if (playing && stepped && lines[index]?.chapter) sting('chapter');
  }, [index, playing, lines]);

  // Sleep timer: it never cuts a sentence, the episode stops when the line is over.
  const [sleep, setSleep] = useState('');
  const [asleep, setAsleep] = useState(false);
  /** At the end the listener says the main points from memory before seeing them. */
  const [recalled, setRecalled] = useState(false);
  useEffect(() => { if (!ended) setRecalled(false); }, [ended]);
  const sleepAt = useRef<{ time?: number; line?: number }>({});
  const setTimer = (v: string) => {
    setSleep(v);
    setAsleep(false);
    sleepAt.current = v === 'chapter' ? { line: chapters[chapter]?.next } : v ? { time: Date.now() + Number(v) * 60_000 } : {};
  };
  useEffect(() => {
    const { time, line } = sleepAt.current;
    if (!playing || !((time && Date.now() >= time) || (line && index >= line))) return;
    sleepAt.current = {};
    pause();
    setSleep('');
    setAsleep(true);
  }, [index, playing, pause]);
  useEffect(() => { if (playing) setAsleep(false); }, [playing]);

  // The transcript follows inside its own box, so the page never moves under the listener.
  const box = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const el = box.current?.children[index] as HTMLElement | undefined;
    if (!playing || !el || !box.current || box.current.matches(':hover, :focus-within')) return;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    box.current.scrollTo({ top: el.offsetTop - box.current.clientHeight / 3, behavior: calm ? 'auto' : 'smooth' });
  }, [index, playing]);

  const hands = useRef({ again, mark });
  hands.current = { again, mark };
  // Headphone buttons and lock-screen controls where supported.
  useEffect(() => {
    if (!('mediaSession' in navigator)) return;
    navigator.mediaSession.metadata = new MediaMetadata({ title, artist: hosts.map((h) => h.name).join(' & '), album: 'BrainWave' });
    const handlers: [MediaSessionAction, () => void][] = [
      ['play', play], ['pause', pause],
      // On the go the phone is in a pocket: "next" marks and "back" repeats, as the screen says.
      ...(['previoustrack', 'seekbackward'] as const).map((a): [MediaSessionAction, () => void] => [a, () => (go ? hands.current.again() : seek(index - 1))]),
      ...(['nexttrack', 'seekforward'] as const).map((a): [MediaSessionAction, () => void] => [a, () => (go ? hands.current.mark() : seek(index + 1))]),
    ];
    handlers.forEach(([a, h]) => { try { navigator.mediaSession.setActionHandler(a, h); } catch { /* unsupported */ } });
    return () => handlers.forEach(([a]) => { try { navigator.mediaSession.setActionHandler(a, null); } catch { /* unsupported */ } });
  }, [title, hosts, play, pause, seek, index, go]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (hand || e.ctrlKey || e.metaKey || e.altKey || el?.closest?.('input, textarea, select, [contenteditable="true"], [role="dialog"]')) return;
      if (e.key === 'k' || (e.key === ' ' && !el?.closest('button, a, summary'))) { e.preventDefault(); press(); }
      else if (e.key === 'm' && started && !ended) mark();
      else if (e.key === 'ArrowRight') jump(index + 1);
      else if (e.key === 'ArrowLeft') jump(index - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const line = reply ?? lines[index];
  const speaking = playing || reply !== null;
  if (!line) return null;
  const now = ended ? total : times[index].from;
  const takeaways = script.takeaways ?? [];
  const answered = Object.entries(picked);

  const turn = <YourTurn asked={line.text} guess={lines[index + 1]?.guess} onPick={pick} onGo={() => playFrom(index + 1)} />;

  return (
    <div className="space-y-5">
      {go && (
        <OnTheGo tx={tx} title={title} chapter={chapters[chapter]?.name} time={`${clock(now)} / ${clock(total)}`} done={total ? now / total : 0} speaking={speaking} ended={ended} asking={waiting} marks={marks.length} justMarked={justMarked > 0}
          onPress={press} onAgain={again} onMark={mark} onClose={() => setGo(false)}>
          {waiting ? turn : <p dir="auto" className="text-center font-display text-2xl font-bold leading-snug"><HostFace host={line.speaker === 1 ? 1 : 0} tone={line.tone} talks speaking={speaking} className="mx-auto mb-1 size-20 [@media(max-height:36rem)]:hidden" /><span className="mb-1 block text-base font-semibold text-accent-300"><bdi>{hosts[line.speaker]?.name}</bdi>{line.tone && ` · ${TONE_TEXTS[words][line.tone]}`}</span>{ltr(line.text)}</p>}
        </OnTheGo>
      )}
      <div data-testid="player" className="overflow-hidden rounded-[var(--radius-card)] bg-[linear-gradient(150deg,#003ef0,#003176)] p-4 text-white shadow-[var(--shadow-lift)] sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <p className="min-w-0 truncate font-display text-lg font-bold" dir="auto">{chapters[chapter]?.name}</p>
          <p className="shrink-0 text-sm tabular-nums" dir="ltr">{clock(now)} / {clock(total)}</p>
        </div>
        <p className="sr-only">{hosts.map((h) => h.name).join(' · ')}</p>

        {/* The two hosts at their table. Whoever speaks leans in, and what they say comes from their side. */}
        <div className="mt-2 grid min-h-[15.75rem] short:min-h-[13.5rem] content-start gap-3 sm:min-h-[14rem]">
          {ended && takeaways.length > 0 ? (
            <div className="animate-fade-in space-y-3 rounded-2xl bg-white/12 p-4">
              <h2 className="font-display text-lg font-bold">{recalled ? tp.takeaways : tp.recall.title}</h2>
              {!recalled && <><p className="leading-snug">{tp.recall.body}</p><Button variant="sun" onClick={() => setRecalled(true)}>{tp.recall.show}</Button></>}
              {recalled && <ul className="space-y-2">
                {takeaways.map((x, i) => <li key={i} className="flex gap-2.5 leading-snug"><span className="mt-2 size-2 shrink-0 rounded-full bg-accent-400" aria-hidden="true" /><span dir="auto">{ltr(x)}</span></li>)}
              </ul>}
            </div>
          ) : asking ? (
            <TakeASide stand={script.stand!} locale={locale} onPick={(s) => { stood.set(id, s); setSide(s); press(); }} />
          ) : waiting ? (
            turn
          ) : (
            <>
              <div className="flex h-[7rem] short:h-[5.75rem] items-end justify-between gap-3 px-1 sm:px-4">
                {([0, 1] as const).map((n) => {
                  const talks = line.speaker === n;
                  return (
                    <span key={n} className={'flex min-w-0 flex-col items-center gap-1'}>
                      <HostFace host={n} tone={line.tone} talks={talks} speaking={speaking}
                        className={cn('size-[4.75rem] short:size-[3.75rem] origin-bottom transition-transform duration-300 ease-[var(--ease-out)]', !talks && 'scale-[0.78]')} />
                      <span className={cn('max-w-40 truncate text-sm', talks ? 'font-semibold' : 'text-white/80')}><bdi>{hosts[n]?.name}</bdi>{talks && line.tone && <span className="font-normal"> · {TONE_TEXTS[words][line.tone]}</span>}</span>
                    </span>
                  );
                })}
              </div>
              <p key={reply ? 'reply' : index} dir="auto" className={cn('animate-fade-in rounded-2xl bg-white/12 px-4 py-3 text-lg short:text-base font-semibold leading-snug sm:text-xl', line.speaker === 1 ? 'sm:ms-16' : 'sm:me-16')}>
                {ltr(line.text)}
                {speaking && (
                  <span className="ms-2 inline-flex h-3 items-end gap-0.5" aria-hidden="true">
                    {[0, 1, 2].map((b) => <span key={b} className="podcast-eq w-0.5 rounded-full bg-accent-400" style={{ animationDelay: `${b * 120}ms` }} />)}
                  </span>
                )}
              </p>
              {!reply && lines[index].guess && picked[index] !== undefined && <YourAnswer guess={lines[index].guess!} picked={picked[index]} className="animate-fade-in" />}
            </>
          )}
        </div>

        <div className="relative mt-4 h-6" dir="ltr">
          <div className="absolute inset-x-0 top-1/2 flex h-2 -translate-y-1/2 gap-1" aria-hidden="true">
            {chapters.map((c) => {
              const from = times[c.first].from, to = times[c.next]?.from ?? total;
              return (
                <span key={c.first} className="relative min-w-1 overflow-hidden rounded-full bg-white/25" style={{ flexGrow: to - from, flexBasis: 0 }}>
                  <span className="absolute inset-0 origin-left bg-accent-400 transition-transform duration-300" style={{ transform: `scaleX(${Math.min(1, Math.max(0, (now - from) / Math.max(1, to - from)))})` }} />
                </span>
              );
            })}
          </div>
          <input type="range" min={0} max={lines.length - 1} value={index} onChange={(e) => jump(Number(e.target.value))} aria-label={tp.position}
            aria-valuetext={`${tp.at(clock(now), clock(total))}, ${chapters[chapter]?.name ?? ''}`} className="lesson-bar absolute inset-0 size-full" />
        </div>

        <div className="mt-2 flex items-center justify-center gap-1 sm:gap-2" dir="ltr">
          <button type="button" className={PLAYER_BTN} aria-label={tp.prevChapter} title={tp.prevChapter}
            onClick={() => jump(index > chapters[chapter].first ? chapters[chapter].first : chapters[chapter - 1]?.first ?? 0)}>
            <ChevronsLeft className="size-5" aria-hidden="true" />
          </button>
          <button type="button" className={PLAYER_BTN} aria-label={tp.back} title={tp.back} onClick={() => jump(index - 1)}>
            <SkipBack className="size-5" aria-hidden="true" />
          </button>
          <button type="button" aria-label={ended ? tp.replay : speaking ? tp.pause : tp.play} onClick={press}
            className="mx-1 flex size-16 items-center justify-center rounded-full bg-white text-violet-700 shadow-[0_10px_24px_-10px_rgb(11_16_34/0.6)] transition-transform duration-150 ease-out active:scale-95">
            {ended ? <RotateCcw className="size-7" aria-hidden="true" /> : speaking ? <Pause className="size-7" weight="fill" aria-hidden="true" /> : <Play className="ml-1 size-7" weight="fill" aria-hidden="true" />}
          </button>
          <button type="button" className={PLAYER_BTN} aria-label={tp.forward} title={tp.forward} onClick={() => jump(index + 1)}>
            <SkipForward className="size-5" aria-hidden="true" />
          </button>
          <button type="button" className={PLAYER_BTN} aria-label={tp.nextChapter} title={tp.nextChapter} disabled={chapter >= chapters.length - 1}
            onClick={() => jump(chapters[chapter].next)}>
            <ChevronsRight className="size-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <button type="button" onClick={mark} disabled={!started || ended}
            className={cn('inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold ring-1 ring-inset ring-white/35 transition-[background-color,transform] duration-150 active:scale-[0.97] disabled:opacity-50',
              justMarked ? 'bg-accent-400 text-brand-950' : 'bg-white/15 text-white hover:bg-white/25')}>
            <Star className="size-4" weight={justMarked ? 'fill' : 'bold'} aria-hidden="true" />{justMarked ? tx.marked : tx.mark}
          </button>
          <span role="status" className="sr-only">{justMarked && !go ? tx.marked : ''}</span>
          {onAsk && <button type="button" aria-pressed={hand} onClick={() => (hand ? setHand(false) : raise())}
            className={cn('inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold transition-[background-color,transform] duration-150 active:scale-[0.97]',
              hand ? 'bg-accent-400 text-brand-950' : 'bg-white/15 text-white ring-1 ring-inset ring-white/35 hover:bg-white/25')}>
            <Hand className={cn('size-4', hand && 'animate-wave')} aria-hidden="true" />
            {hand ? tp.hand.lower : tp.hand.raise}
          </button>}
          <select aria-label={tp.speed} title={tp.speed} value={rate} onChange={(e) => setRate(Number(e.target.value))} className={PLAYER_SELECT}>
            {RATES.map((r) => <option key={r} value={r}>{r}×</option>)}
          </select>
          <span className="relative inline-flex min-w-0 items-center">
            <Moon className={cn('pointer-events-none absolute size-4', sleep ? 'start-3' : 'start-3.5')} aria-hidden="true" />
            <select aria-label={tp.sleep} title={tp.sleep} value={sleep} onChange={(e) => setTimer(e.target.value)} className={cn(PLAYER_SELECT, sleep ? 'ps-9' : 'w-11 appearance-none')} style={sleep ? undefined : { color: 'transparent' }}>
              <option value="">{tp.sleepOff}</option>
              {SLEEP.map((m) => <option key={m} value={m}>{tp.sleepMin(m)}</option>)}
              {chapters.length > 1 && <option value="chapter">{tp.sleepChapter}</option>}
            </select>
          </span>
          <button type="button" onClick={() => { setGo(true); if (!speaking && !ended) press(); }}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-white/15 px-5 text-sm font-semibold text-white ring-1 ring-inset ring-white/35 transition-[background-color,transform] duration-150 hover:bg-white/25 active:scale-[0.97]">
            <Headphones className="size-4" aria-hidden="true" />{tx.go}
          </button>
        </div>
        {asleep && <p className="mt-3 text-center text-sm" role="status">{tp.asleep}</p>}
        {voicesChecked && !cloud && voices.length === 0 && <p className="mt-3 text-center text-sm">{tp.noVoice}</p>}
        {voicesChecked && voices.length > 0 && samePitch && <p className="mt-3 text-center text-sm">{tp.oneVoice}</p>}
      </div>

      {ended && script.stand && <StandNow stand={script.stand} locale={locale} before={side} />}

      {ended && (
        <div className="flex animate-fade-in flex-wrap items-center gap-3 rounded-[var(--radius-card)] bg-surface p-4 shadow-[var(--shadow-soft)]">
          <p className="me-auto font-semibold">{tp.finished}{answered.length > 1 && <span className="block font-normal text-muted">{tp.guess.score(answered.filter(([i, n]) => lines[Number(i)]?.guess?.answer === n).length, answered.length)}</span>}</p>
          {after}
        </div>
      )}

      <Moments tx={tx} script={script} marks={marks} at={(i) => times[i].from} unit={unit} rate={rate} playing={speaking || hand}
        onHear={() => { setReply(null); pause(); }} onExplain={onAsk && ((i) => { pause(); onAsk(i); })} onGot={(i) => keepMarks(marks.filter((m) => m !== i))} />

      {hand && (
        <RaiseHand script={script} title={title} locale={locale} at={index} listener={listener} rate={rate} unit={unit}
          earlier={questions} onAnswered={(q) => setQuestions((all) => [...all, q])} onResume={resume} onClose={() => setHand(false)} />
      )}

      {questions.length > 0 && !hand && (
        <details className="rounded-xl border border-line bg-surface px-4 py-2.5">
          <summary className="cursor-pointer text-sm font-medium">{tp.hand.yours(questions.length)}</summary>
          <ul className="mt-2 space-y-3 pb-1">
            {questions.map((q, i) => (
              <li key={i} className="space-y-1 text-sm">
                <p className="font-medium" dir="auto">{ltr(q.question)}</p>
                {q.lines.map((l, j) => <p key={j} className="text-muted" dir="auto">{hosts[l.speaker]?.name}: {ltr(l.text)}</p>)}
              </li>
            ))}
          </ul>
        </details>
      )}

      {chapters.length > 1 && (
        <nav aria-label={tp.chapters} className="flex flex-wrap gap-2">
          {chapters.map((c, n) => (
            <button key={c.first} type="button" onClick={() => playFrom(c.first)} aria-current={n === chapter}
              className={cn('inline-flex min-h-11 items-center gap-2 rounded-full border px-4 py-1 text-sm transition-colors',
                n === chapter ? 'border-violet-500 bg-violet-50 font-semibold text-violet-800 dark:bg-violet-900/40 dark:text-violet-100' : 'border-line bg-surface hover:bg-surface-2')}>
              <span dir="auto">{c.name}</span><span className="tabular-nums text-muted" dir="ltr">{clock(times[c.first].from)}</span>
            </button>
          ))}
        </nav>
      )}

      <section aria-labelledby="podcast-transcript" className="overflow-hidden rounded-[var(--radius-card)] bg-surface shadow-[var(--shadow-soft)]">
        <h2 id="podcast-transcript" className="px-4 pt-4 font-display text-lg font-bold sm:px-6">{tp.transcript}</h2>
        {sources?.some(Boolean) && <p className="px-4 pt-1 text-sm text-muted sm:px-6">{t.lectureWords.podcastHint}</p>}
        <ol ref={box} className="relative mt-2 max-h-[min(70vh,34rem)] space-y-1 overflow-y-auto overscroll-contain px-2 pb-4 sm:px-4">
          {lines.map((l, i) => (
            <li key={i}>
              {l.chapter && <p className="px-2.5 pb-1 pt-4 font-bold" dir="auto">{l.chapter}</p>}
              <div className={cn('group flex gap-3 rounded-xl p-2.5 transition-colors', i === index ? 'bg-violet-50 ring-1 ring-inset ring-violet-200 dark:bg-violet-900/30 dark:ring-violet-800' : 'hover:bg-surface-2')}>
                <span className={cn('mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold', HOST_STYLE[l.speaker])} aria-hidden="true">
                  {hosts[l.speaker]?.name.charAt(0)}
                </span>
                <div className="min-w-0 flex-1">
                <button type="button" onClick={() => playFrom(i)} aria-current={i === index || undefined} className="w-full text-start" aria-label={`${tp.playFrom}: ${ltr(l.text)}`}>
                  <span className="flex items-center gap-1.5 text-sm font-medium text-muted">{hosts[l.speaker]?.name}{marks.includes(i) && <Star className="size-3.5 text-accent-500" weight="fill" aria-label={tx.star} />}</span>
                  <span className={cn('block', i === index && 'font-medium')} dir="auto">{ltr(l.text)}</span>
                </button>
                {l.guess && picked[i] !== undefined && <YourAnswer guess={l.guess} picked={picked[i]} className="mt-1.5" />}
                {sources?.[i] && <LectureWords quote={sources[i]} className="mt-2" />}
                </div>
                {onAsk && (
                  <Button variant="ghost" size="icon" className="opacity-70 group-hover:opacity-100" aria-label={tp.askLine} title={tp.askLine}
                    onClick={() => { pause(); onAsk(i); }}>
                    <MessageCircleQuestion className="size-4" aria-hidden="true" />
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
};
