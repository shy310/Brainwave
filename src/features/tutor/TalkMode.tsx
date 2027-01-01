import { ltr } from '@/ui/ltr';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Mic, X } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { ApiError, CUT, streamAi } from '@/lib/api';
import { likesInput } from '@/features/media/likes';
import { cn } from '@/lib/cn';
import { parseInline } from '@/lib/rich';
import { RichInline } from '@/ui/Rich';
import { sentencesOf } from '@/features/reading/sayText';
import { useAiError } from '@/lib/useAiError';
import { Button } from '@/ui/Button';
import { THINKING, useDictation } from '@/features/media/useDictation';
import { speak, splitSentences, useVoices, type Voice } from '@/features/media/speech';
import { primeAudio, useCloudVoices } from '@/features/media/cloudVoice';
import { VOICE_PAIRS } from '@shared/tts';
import { SumCheck } from '@/features/learn/SumCheck';
import { CHECK_TEXTS } from '@/features/learn/checkTexts';
import { claimTex, wrongClaims } from '@shared/math/claims';
import { useWaveMode } from '@/wave/Here';
import { WaveStill } from '@/wave/Still';
import type { ChatTurn, TutorInput } from '@shared/learn';

const saidBy = (turns: ChatTurn[]) => turns.filter((x) => x.role === 'user').map((x) => x.content);

type Phase = 'idle' | 'listening' | 'thinking' | 'speaking';

/**
 * Talk mode: a hands-free spoken conversation with the tutor. You talk; it
 * answers out loud, sentence by sentence as the answer streams in; then it
 * listens again. Tap the orb to interrupt or to talk.
 */
export const TalkMode = ({ open, onClose, context, title }: {
  open: boolean;
  onClose: () => void;
  /** The tutor's context, e.g. the lecture. */
  context: () => Omit<TutorInput, 'messages' | 'attachment'>;
  title: string;
}) => {
  const { t, locale } = useI18n(), off = useWaveMode() === 'off';
  const tt = t.tutor.talk;
  const toMessage = useAiError();
  const mic = useDictation(locale, { pause: THINKING });
  const cloud = useCloudVoices();
  const voices = useVoices(locale);
  const voice: Voice = cloud ? { cloud: VOICE_PAIRS[locale][0] } : voices[0] ?? null;

  const [phase, setPhase] = useState<Phase>('idle');
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  /** The last answer is there in full: only then its sums can be judged. */
  const [whole, setWhole] = useState(true);
  const [error, setError] = useState('');
  /** What was asked when no answer came: saying it all again would be tiring. */
  const [unanswered, setUnanswered] = useState('');
  const alive = useRef(false);
  const abort = useRef<AbortController | null>(null);
  const stopVoice = useRef<(() => void) | null>(null);
  const queue = useRef<string[]>([]);
  const streamDone = useRef(false);
  const history = useRef<ChatTurn[]>([]);
  const listenRef = useRef<() => void>(() => {});
  const listenedAt = useRef(0);

  const hush = () => {
    abort.current?.abort();
    stopVoice.current?.();
    stopVoice.current = null;
    queue.current = [];
  };

  // Say the queued sentences one after another; when the answer is over, listen again.
  const sayNext = useCallback(() => {
    if (!alive.current) return;
    const next = queue.current.shift();
    if (next === undefined) {
      stopVoice.current = null;
      if (streamDone.current) listenRef.current();
      return;
    }
    setPhase('speaking');
    stopVoice.current = speak(next, { voice, rate: 1 }, () => { stopVoice.current = null; sayNext(); });
  }, [voice]);

  const ask = useCallback(async (words: string) => {
    const question = words.trim();
    if (!question || !alive.current) return;
    hush();
    setError('');
    setUnanswered('');
    const asked: ChatTurn[] = [...history.current, { role: 'user', content: question }];
    history.current = [...asked, { role: 'assistant', content: '' }];
    setTurns(history.current);
    setWhole(false);
    setPhase('thinking');
    streamDone.current = false;
    let queued = 0; // sentences already sent to the voice
    let text = '';
    const ctrl = new AbortController();
    abort.current = ctrl;
    const queueComplete = (final: boolean) => {
      const sentences = splitSentences(text);
      const upTo = final ? sentences.length : sentences.length - 1; // the last one may still be growing
      for (; queued < upTo; queued++) { queue.current.push(...sentencesOf(parseInline(sentences[queued].replace(/^#+\s/, '')), locale)); }
      if (!stopVoice.current && queue.current.length) sayNext();
    };
    try {
      await streamAi('tutor', { ...likesInput(), ...context(), spoken: true, messages: asked.slice(-20) }, (chunk) => {
        text += chunk;
        history.current = [...asked, { role: 'assistant', content: text }];
        setTurns(history.current);
        queueComplete(false);
      }, ctrl.signal);
      streamDone.current = true;
      setWhole(true);
      queueComplete(true);
      // Whoever only listens has to hear it too when a sum in the answer was wrong.
      const wrong = wrongClaims(text, saidBy(asked)).slice(0, 2), tx = CHECK_TEXTS[locale];
      if (wrong.length) {
        const lines = wrong.map((c) => { const { right, said } = claimTex(c, locale === 'ru'); return tx.line(`$${right}$`, `$${said}$`); });
        queue.current.push(...sentencesOf(parseInline(`${tx.title} ${lines.join(' ')}`), locale));
        if (!stopVoice.current) sayNext();
      }
      if (!stopVoice.current && !queue.current.length) listenRef.current();
    } catch (err) {
      if (ctrl.signal.aborted) return;
      setError(toMessage(err) || t.auth.errors.generic);
      if (err instanceof ApiError && err.message === CUT) {
        // Half an answer stays, and its whole sentences are still said. Then it listens: "go on" is enough.
        streamDone.current = true;
        if (!stopVoice.current && !queue.current.length) listenRef.current();
        return;
      }
      history.current = asked.slice(0, -1);
      setTurns(history.current);
      setUnanswered(question);
      setPhase('idle');
    }
  }, [context, sayNext, toMessage, t, locale]);

  const listen = useCallback(() => {
    if (!alive.current) return;
    if (!mic.supported) { setPhase('idle'); return; }
    setPhase('listening');
    listenedAt.current = Date.now();
    mic.start((words) => void ask(words));
  }, [mic, ask]);
  listenRef.current = listen;

  // When listening ends with nothing heard, wait for a tap.
  useEffect(() => { if (phase === 'listening' && !mic.listening && !mic.text) { const id = setTimeout(() => setPhase((p) => (p === 'listening' ? 'idle' : p)), 300); return () => clearTimeout(id); } }, [phase, mic.listening, mic.text]);

  // Opening starts listening at once; closing stops everything.
  useEffect(() => {
    if (!open) return;
    alive.current = true;
    primeAudio();
    listenRef.current();
    // Escape ends talk mode only (not the panel underneath).
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } };
    document.addEventListener('keydown', onKey, true);
    return () => {
      alive.current = false;
      document.removeEventListener('keydown', onKey, true);
      hush();
      mic.stop();
      setPhase('idle');
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // The orb: tap to talk, to send now, or to interrupt.
  const tap = () => {
    primeAudio();
    // A tap meant to interrupt an answer that ended just now: it listens already, so don't switch it off.
    if (phase === 'listening') { if (mic.text || Date.now() - listenedAt.current > 600) mic.stop(); return; }
    if (phase === 'speaking' || phase === 'thinking') { hush(); listen(); return; }
    listen();
  };

  if (!open) return null;
  const status = phase === 'listening' ? (mic.text || tt.listening) : phase === 'thinking' ? tt.thinking : phase === 'speaking' ? tt.speaking : mic.supported ? tt.tap : tt.noMic;

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={tt.title} className="fixed inset-0 z-[70] flex flex-col bg-bg animate-pop-in print:hidden">
      <div className="flex items-center gap-2 px-4 pb-2 pt-[calc(0.75rem+env(safe-area-inset-top))]">
        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-extrabold tracking-tight">{tt.title}</h2>
          <p className="line-clamp-2 [overflow-wrap:anywhere] text-sm text-muted" dir="auto">{title}</p>
        </div>
        <Button variant="ghost" size="icon" aria-label={tt.end} onClick={onClose}><X className="size-5" aria-hidden="true" /></Button>
      </div>

      <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-8 px-6">
        {/* Wave stands on the button and follows the conversation: listening, thinking, answering. */}
        <div className="flex flex-col items-center">
          {!off && <WaveStill feeling={phase === 'thinking' ? 'thinking' : phase === 'listening' ? 'curious' : 'happy'} size={104} className="relative z-10 -mb-3" />}
          <button type="button" onClick={tap} aria-label={phase === 'listening' ? tt.send : phase === 'speaking' || phase === 'thinking' ? tt.interrupt : tt.tap} data-phase={phase}
            className="talk press relative flex size-40 items-center justify-center rounded-full bg-brand-600 text-white hover:bg-brand-700">
            {phase === 'idle' || phase === 'listening' ? <Mic className="size-6" weight="fill" aria-hidden="true" /> : <span className="talk-bars" aria-hidden="true"><i /><i /><i /><i /></span>}
          </button>
        </div>
        <p className="min-h-6 max-w-md text-center text-lg font-medium" aria-live="polite" dir="auto">{status}</p>
        {error && <p role="alert" className="max-w-md text-center text-sm text-rose-600 dark:text-rose-300">{error}</p>}
        {unanswered && phase === 'idle' && (
          <div className="flex max-w-md flex-col items-center gap-3">
            <p className="line-clamp-2 text-center text-muted" dir="auto">{unanswered}</p>
            <Button onClick={() => { primeAudio(); void ask(unanswered); }}>{t.common.tryAgain}</Button>
          </div>
        )}
      </div>

      {/* What was said, so you can read along. */}
      <div className="max-h-[32vh] overflow-y-auto border-t border-line px-4 py-3 pb-[calc(1rem+env(safe-area-inset-bottom))]">
        <ol className="mx-auto max-w-xl space-y-2 text-sm">
          {turns.map((x, i) => x.content && (
            <li key={i} className={cn('rounded-xl px-3 py-2', x.role === 'user' ? 'ms-auto w-fit max-w-[85%] bg-brand-600 text-white' : 'bg-surface-2')} dir="auto">
              <span className="sr-only">{x.role === 'user' ? t.tutor.you : t.tutor.name}: </span>{x.role === 'user' ? ltr(x.content) : <RichInline text={x.content} />}
              {x.role === 'assistant' && (whole || i < turns.length - 1) && <SumCheck text={x.content} student={saidBy(turns)} />}
            </li>
          ))}
          {!turns.length && <li className="text-center text-muted">{tt.hint}</li>}
        </ol>
      </div>
    </div>,
    document.body,
  );
};
