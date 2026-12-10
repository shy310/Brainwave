import { useEffect, useState, type FormEvent } from 'react';
import { ArrowUp, Hand, Mic, Square, X } from '@/ui/icons';
import { useT } from '@/i18n';
import { callAi } from '@/lib/api';
import { cn } from '@/lib/cn';
import { useAiError } from '@/lib/useAiError';
import { Alert } from '@/ui/Alert';
import { Button } from '@/ui/Button';
import { Input } from '@/ui/Field';
import { Shimmer } from '@/ui/Feedback';
import type { Locale } from '@shared/locales';
import type { Scene, VideoAnswer, VideoScript } from '@shared/media';
import { usePlayback } from '@/features/media/usePlayback';
import { primeAudio } from '@/features/media/cloudVoice';
import { useDictation } from '@/features/media/useDictation';
import type { Voice } from '@/features/media/speech';

export interface VideoQuestion { question: string; lines: string[] }

const narration = (v: VideoScript) => v.scenes.map((s, i) => `Scene ${i + 1} — ${s.heading}: ${s.narration}`).join('\n');
const onScreen = (s: Scene | undefined) => (s ? [s.heading, ...s.items, s.latex, s.fn && `y = ${s.fn}`, s.narration].filter(Boolean).join('\n') : '');

/**
 * The student raised their hand: the lesson is paused, they ask by voice or
 * text, and the narrator answers out loud. When the answer ends the lesson
 * carries on from where it stopped.
 */
export const VideoRaiseHand = ({ script, locale, scene, listener, rate, voice, earlier, onAnswered, onResume, onClose }: {
  script: VideoScript; locale: Locale;
  /** The scene the lesson paused on. */
  scene: number;
  listener?: string; rate: number; voice: Voice;
  earlier: VideoQuestion[];
  onAnswered: (q: VideoQuestion) => void;
  onResume: () => void;
  onClose: () => void;
}) => {
  const t = useT();
  const th = t.videos.hand;
  const ph = t.podcasts.hand;
  const toMessage = useAiError();
  const [draft, setDraft] = useState('');
  const [asked, setAsked] = useState<VideoQuestion | null>(null);
  const [thinking, setThinking] = useState(false);
  const [error, setError] = useState('');
  const [round, setRound] = useState(0);
  const mic = useDictation(locale);

  const ask = async (text: string) => {
    const question = text.trim().slice(0, 600);
    if (!question || thinking) return;
    primeAudio();
    setThinking(true);
    setError('');
    try {
      const out = await callAi<VideoAnswer>('videoAnswer', {
        title: script.title.slice(0, 200), locale,
        script: narration(script).slice(0, 80_000),
        focus: onScreen(script.scenes[scene]).slice(0, 3000),
        question, listener: listener?.slice(0, 40) || undefined,
        earlier: earlier.slice(-5).map((e) => ({ question: e.question, answer: e.lines.join(' ').slice(0, 3000) })),
      });
      if (!out.lines.length) throw new Error('empty');
      const q = { question, lines: out.lines };
      setRound((n) => n + 1);
      setAsked(q);
      onAnswered(q);
    } catch (err) {
      setError(toMessage(err) || t.auth.errors.generic);
      setDraft(question);
    } finally { setThinking(false); }
  };

  const submit = (e: FormEvent) => { e.preventDefault(); void ask(draft); setDraft(''); };

  return (
    <section aria-label={th.title} className="relative space-y-4 overflow-hidden rounded-[var(--radius-card)] border border-amber-300 bg-amber-50/70 p-5 animate-pop-in dark:border-amber-700/60 dark:bg-amber-950/30">
      <div className="flex items-start gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-amber-400 text-slate-950 shadow-sm">
          <Hand className="size-6 animate-wave" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-semibold">{asked ? th.answering : th.title}</h2>
          <p className="text-sm text-muted" dir="auto">{asked ? asked.question : th.body}</p>
        </div>
        <Button variant="ghost" size="sm" className="size-9 shrink-0 px-0" aria-label={th.lower} title={th.lower} onClick={onClose}>
          <X className="size-4" aria-hidden="true" />
        </Button>
      </div>

      {error && <Alert tone="error">{error}</Alert>}

      {thinking ? (
        <p className="py-2 text-sm text-muted" aria-live="polite"><Shimmer text={th.thinking} /></p>
      ) : asked ? (
        <Answer key={round} lines={asked.lines} voice={voice} rate={rate} onResume={onResume} onAgain={() => setAsked(null)} />
      ) : (
        <div className="space-y-3">
          {mic.supported && (
            <div className="flex flex-col items-center gap-2 py-1">
              <button type="button" onClick={() => (mic.listening ? mic.stop() : mic.start((words) => void ask(words)))}
                aria-pressed={mic.listening} aria-label={mic.listening ? ph.stop : ph.speak}
                className={cn('relative flex size-16 items-center justify-center rounded-full text-white shadow-[var(--shadow-lift)] transition-transform active:scale-95',
                  mic.listening ? 'bg-rose-500' : 'bg-brand-600 hover:bg-brand-700')}>
                {mic.listening && <span className="absolute inset-0 animate-ping rounded-full bg-rose-400/50 motion-reduce:hidden" aria-hidden="true" />}
                {mic.listening ? <Square className="relative size-6" weight="fill" aria-hidden="true" /> : <Mic className="size-7" aria-hidden="true" />}
              </button>
              <p className="min-h-5 text-center text-sm text-muted" aria-live="polite" dir="auto">
                {mic.listening ? (mic.text || ph.listening) : mic.denied ? ph.micDenied : ph.speak}
              </p>
            </div>
          )}
          <form onSubmit={submit} className="flex gap-2">
            <Input aria-label={ph.type} placeholder={ph.type} value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={600} dir="auto"
              autoFocus={!mic.supported} className="h-11 bg-surface" />
            <Button type="submit" className="size-11 shrink-0 px-0" aria-label={t.tutor.send} disabled={!draft.trim()}>
              <ArrowUp className="size-5" aria-hidden="true" />
            </Button>
          </form>
        </div>
      )}
    </section>
  );
};

/** The narrator's answer, spoken line by line; when it ends the lesson carries on. */
const Answer = ({ lines, voice, rate, onResume, onAgain }: {
  lines: string[]; voice: Voice; rate: number; onResume: () => void; onAgain: () => void;
}) => {
  const t = useT();
  const th = t.videos.hand;
  const answer = usePlayback(lines.map((text) => ({ text, voice, pauseAfter: 200 })), rate);
  const { play, ended } = answer;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { play(); }, []);
  useEffect(() => { if (ended) onResume(); }, [ended, onResume]);
  return (
    <>
      <ol className="space-y-2" aria-live="polite">
        {lines.map((text, i) => (
          <li key={i} className={cn('rounded-xl p-2 text-sm transition-[background-color,opacity] duration-300',
            i === answer.index && answer.playing ? 'bg-white/80 shadow-sm dark:bg-white/10' : i > answer.index && !ended ? 'opacity-45' : '')} dir="auto">
            {text}
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={onResume}>{th.back}</Button>
        <Button size="sm" variant="secondary" icon={<Hand className="size-4" />} onClick={() => { answer.pause(); onAgain(); }}>{th.again}</Button>
      </div>
    </>
  );
};
