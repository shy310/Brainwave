import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router';
import { ArrowLeft, MessageCircle } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { callAi } from '@/lib/api';
import { cn } from '@/lib/cn';
import { Alert } from '@/ui/Alert';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { linkButton } from '@/ui/linkButton';
import { Mascot } from '@/ui/Mascot';
import { WaveLoader } from '@/ui/Wave';
import { useAiTask } from '@/features/learn/useAiTask';
import { QuizRunner } from '@/features/learn/QuizRunner';
import { recordQuizAnswer } from '@/features/weak/mistakeRepo';
import type { ChatTurn, Question } from '@shared/learn';
import { OWN_COUNT } from '@shared/onMyOwn';
import { OWN_TEXTS } from './ownTexts';

interface Props {
  turns: () => ChatTurn[];
  topicId?: string;
  onBack: () => void;
  /** Back into the chat, with this said to the tutor. */
  onAsk: (text: string) => void;
}

const GUESSES = Array.from({ length: OWN_COUNT + 1 }, (_, n) => n);

/** After a chat with the tutor: first a guess, then three new questions without any help. */
export default function OnMyOwn({ turns, topicId, onBack, onAsk }: Props) {
  const { locale, t } = useI18n();
  const tx = OWN_TEXTS[locale];
  const task = useAiTask<{ nothing: boolean; questions: Question[] }>();
  const [guess, setGuess] = useState<number | null>(null);
  const [answers, setAnswers] = useState<{ question: Question; ok: boolean; given: string }[]>([]);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus({ preventScroll: true }); window.scrollTo({ top: 0 }); }, []);

  const start = (n: number) => {
    setGuess(n);
    void task.run((signal) => callAi('onMyOwn', { turns: turns().slice(-20), topicId }, signal));
  };
  const all = task.data?.questions;
  // No hints here, but a question that goes to the weak spots keeps its own for the next time.
  const played = useMemo(() => all?.map((q): Question => ({ ...q, hint: '', moreHints: [] })) ?? [], [all]);
  const got = answers.filter((a) => a.ok).length, missed = answers.filter((a) => !a.ok);
  const answered = (q: Question, ok: boolean, given: string) => {
    const question = all?.[played.indexOf(q)] ?? q;
    setAnswers((a) => [...a, { question, ok, given }]);
    void recordQuizAnswer(question, null, ok, given);
  };

  return (
    <div className="mx-auto w-full max-w-2xl space-y-5 short:space-y-3">
      <Button variant="ghost" size="sm" className="-ms-3" icon={<ArrowLeft className="size-4 rtl:-scale-x-100" />} onClick={onBack}>{tx.back}</Button>
      {(!played.length || task.loading) ? (
        <Card className="flex flex-col items-center gap-4 p-6 text-center short:gap-2.5 short:p-4 sm:p-8" aria-busy={task.loading}>
          <Mascot mood={task.loading ? 'reading' : task.data ? 'curious' : 'determined'} size={104} className="short:hidden" />
          <h1 ref={heading} tabIndex={-1} className="text-2xl font-bold outline-none sm:text-3xl">{tx.title}</h1>
          {task.loading ? <p role="status" className="flex items-center gap-3 font-medium text-muted">{tx.writing}<WaveLoader /></p>
            : task.data ? <><p role="status" className="max-w-md text-balance">{tx.nothing}</p><Button size="lg" onClick={onBack}>{tx.back}</Button></>
              : task.error && guess !== null ? <><Alert tone="error">{task.error}</Alert><Button size="lg" onClick={() => start(guess)}>{t.common.tryAgain}</Button></>
                : (
                  <>
                    <p className="max-w-md text-balance text-muted">{tx.intro}</p>
                    <div role="group" aria-labelledby="own-guess" className="space-y-3">
                      <h2 id="own-guess" className="font-display text-lg font-bold">{tx.ask}</h2>
                      <div className="flex justify-center gap-3" dir="ltr">
                        {GUESSES.map((n) => (
                          <button key={n} type="button" aria-label={tx.guess(n)} onClick={() => start(n)}
                            className="flex size-14 items-center justify-center rounded-2xl bg-brand-600 font-display text-2xl font-bold tabular-nums text-white shadow-[0_4px_0_var(--color-brand-800)] transition-transform hover:bg-brand-700 active:translate-y-0.5">{n}</button>
                        ))}
                      </div>
                    </div>
                  </>
                )}
        </Card>
      ) : (
        <>
          <h1 className="sr-only">{tx.title}</h1>
          <QuizRunner questions={played} alone onQuestion={answered}
            verdict={guess !== null && <span className="mx-auto block max-w-md text-balance font-semibold">{got === guess ? tx.as(got) : got > guess ? tx.more(guess, got) : tx.fewer(guess, got)}</span>}
            summary={<p className="mx-auto max-w-md text-balance text-muted">{missed.length ? tx.some : tx.all}</p>}
            resultActions={(wrong) => <>
              {wrong > 0 && (
                <Button variant="secondary" icon={<MessageCircle className="size-4" />}
                  onClick={() => onAsk(tx.message(missed.map((m) => ({ question: m.question.prompt, said: m.given }))))}>{tx.together}</Button>
              )}
              {wrong > 0 && <Link to="/practice" className={cn(linkButton, 'hover:bg-surface-2')}>{tx.weak}</Link>}
              <Button variant={wrong ? 'ghost' : 'primary'} onClick={onBack}>{tx.back}</Button>
            </>} />
        </>
      )}
    </div>
  );
}
