import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowUp } from '@/ui/icons';
import { useT } from '@/i18n';
import { cn } from '@/lib/cn';
import { ApiError, CUT, streamAi } from '@/lib/api';
import { useAiError } from '@/lib/useAiError';
import { Alert } from '@/ui/Alert';
import { Button } from '@/ui/Button';
import { Input } from '@/ui/Field';
import { Rich } from '@/ui/Rich';
import { Shimmer } from '@/ui/Feedback';
import { reducedMotion } from '@/ui/motion';
import { SumCheck } from './SumCheck';
import type { ChatTurn } from '@shared/learn';
import type { WhyWrongInput } from '@shared/whyWrong';

const MAX_FOLLOW_UPS = 5;

/**
 * "Why is my answer wrong?" under a wrong answer: the AI explains the mistake
 * in the student's own answer (from the lecture, when there is one), and they
 * can ask a few follow-up questions.
 */
export const WhyWrong = ({ facts, now }: { facts: Omit<WhyWrongInput, 'followUps'>; /** Asked for already: it starts by itself and takes the focus. */ now?: boolean }) => {
  const t = useT();
  const tw = t.quiz.whyWrong;
  const toMessage = useAiError();
  /** The conversation: the first answer, then follow-ups and answers. */
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [streaming, setStreaming] = useState(false);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  /** The last answer broke off: it stays, with a way to get all of it. */
  const [broken, setBroken] = useState(false);
  const abort = useRef<AbortController | null>(null);
  useEffect(() => () => abort.current?.abort(), []);

  const ask = async (history: ChatTurn[]) => {
    setError('');
    setBroken(false);
    setTurns([...history, { role: 'assistant', content: '' }]);
    setStreaming(true);
    const ctrl = new AbortController();
    abort.current = ctrl;
    try {
      await streamAi('whyWrong', { ...facts, followUps: history }, (chunk) => setTurns((all) => {
        const copy = all.slice();
        copy[copy.length - 1] = { role: 'assistant', content: copy[copy.length - 1].content + chunk };
        return copy;
      }), ctrl.signal);
    } catch (err) {
      setError(toMessage(err) || t.auth.errors.generic);
      if (err instanceof ApiError && err.message === CUT) { setBroken(true); return; }
      setTurns(history.length ? history.slice(0, -1) : []); // let them try again
      if (history.length) setDraft(history[history.length - 1].content);
    } finally { setStreaming(false); }
  };

  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!now) return;
    const start = setTimeout(() => {
      void ask([]);
      requestAnimationFrame(() => { title.current?.focus({ preventScroll: true }); title.current?.parentElement?.scrollIntoView({ block: 'start', behavior: reducedMotion() ? 'auto' : 'smooth' }); });
    });
    return () => clearTimeout(start);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now]);

  const followUp = (e: FormEvent) => {
    e.preventDefault();
    const q = draft.trim();
    if (!q || streaming) return;
    setDraft('');
    void ask([...turns, { role: 'user', content: q.slice(0, 1000) }]);
  };

  const asked = turns.filter((x) => x.role === 'user').length;

  if (!turns.length) {
    return (
      <>
        {error && <Alert tone="error">{error}</Alert>}
        <Button variant="secondary" size="sm" onClick={() => void ask([])}>{tw.ask}</Button>
      </>
    );
  }

  return (
    <section aria-label={tw.title} className="space-y-3 border-t-2 border-line pt-4 animate-fade-in">
      <h3 ref={title} tabIndex={-1} className="text-xl font-extrabold tracking-tight outline-none">{tw.title}</h3>
      <div className="space-y-3" aria-live="polite" aria-busy={streaming}>
        {turns.map((turn, i) => turn.role === 'user' ? (
          <p key={i} className="ms-auto w-fit max-w-[85%] rounded-xl bg-navy px-4 py-2 text-white" dir="auto">{turn.content}</p>
        ) : turn.content ? (
          <div key={i} className={cn(streaming && i === turns.length - 1 && 'ai-streaming')}><Rich text={turn.content} className="text-[1.0625rem] leading-relaxed" />
            {!(streaming && i === turns.length - 1) && <SumCheck text={turn.content} student={[facts.given, ...(facts.options ?? []), ...turns.flatMap((x) => (x.role === 'user' ? [x.content] : []))]} />}</div>
        ) : (
          <p key={i} className="text-sm text-muted"><Shimmer text={tw.thinking} /></p>
        ))}
      </div>
      {error && (
        <Alert tone="error">
          <span className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <span className="min-w-0 flex-[1_1_12rem]">{error}</span>
            {broken && <Button size="sm" variant="secondary" onClick={() => void ask(turns.slice(0, -1))}>{t.common.tryAgain}</Button>}
          </span>
        </Alert>
      )}
      {!streaming && asked < MAX_FOLLOW_UPS && (
        <form onSubmit={followUp} className="flex gap-2">
          <Input aria-label={tw.followUp} placeholder={tw.followUp} value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={1000} dir="auto" />
          <Button type="submit" size="icon" className="size-12" aria-label={t.tutor.send} disabled={!draft.trim()}>
            <ArrowUp className="size-5" aria-hidden="true" />
          </Button>
        </form>
      )}
    </section>
  );
};
