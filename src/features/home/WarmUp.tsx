import { useEffect, useRef, useState } from 'react';
import { X } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import { play } from '@/lib/sound';
import { Button } from '@/ui/Button';
import { DrawCheck } from '@/ui/Feedback';
import { RichInline } from '@/ui/Rich';
import { tellWave } from '@/wave/bus';
import { lectureRepo } from '@/features/lectures/repo';
import { rateFrom, reviewRepo } from '@/features/lectures/reviews';
import { lectureTitle } from '@/features/lectures/title';
import { loadMistakes, recordQuizAnswer } from '@/features/weak/mistakeRepo';
import { isResting, openMistakes } from '@shared/mistakes';
import { localDay } from '@shared/activity';
import { WARM_UP, pickWarmUp, saveWarmUp, warmUpToday, type WarmUpQuestion } from './warmUp';

/** Shown while the questions load, the size of a question, so the page doesn't jump. */
const WarmUpLoading = () => <div className="h-56 animate-pulse rounded-2xl bg-line/40 motion-reduce:animate-none" aria-hidden="true" />;

/**
 * Three questions from the student's own cards and quizzes, answered right on Home.
 * `onDone(right)` after the last one; `onDone(null)` when there is nothing to ask or they'd rather not.
 */
export default function WarmUp({ onDone }: { onDone: (right: number | null) => void }) {
  const { t, locale } = useI18n();
  const tw = t.home.warm;
  const [today, setToday] = useState(() => warmUpToday(localDay()));
  const [questions, setQuestions] = useState<WarmUpQuestion[] | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const done = useRef(onDone);
  done.current = onDone;
  const states = useRef<ReturnType<typeof reviewRepo.list> | null>(null);
  const loaded = useRef(false);
  const nextButton = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null), row = useRef(0);

  useEffect(() => {
    // Once: a question must not change under the student's finger.
    if (loaded.current) return;
    loaded.current = true;
    states.current = reviewRepo.list();
    Promise.all([lectureRepo.studyMaterial('all'), states.current, loadMistakes().catch(() => [])]).then(([pool, st, ms]) => {
      const qs = pickWarmUp(pool, st, openMistakes(ms).filter((m) => !isResting(m, Date.now())), (l) => lectureTitle(l, t.lectures.untitled, locale), Date.now());
      if (!qs.length) { done.current(null); return; }
      setQuestions(qs.slice(0, WARM_UP - today.answered));
    }).catch(() => { states.current = null; done.current(null); }); // the page itself says when nothing can be loaded
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const answered = picked !== null;
  useEffect(() => {
    if (!answered) return;
    nextButton.current?.focus({ preventScroll: true });
    // On a small phone the button is under the tab bar.
    nextButton.current?.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }, [answered]);

  if (!questions) return <WarmUpLoading />;
  // `today` moves on with the answer, the question only with "Next".
  const q = questions[0];
  const right = picked === q.correct;
  const step = today.answered + (answered ? 0 : 1);

  const choose = (i: number) => {
    if (answered) return;
    const ok = i === q.correct;
    setPicked(i);
    row.current = ok ? row.current + 1 : 0;
    tellWave(ok ? { is: 'right', inARow: row.current } : { is: 'wrong' });
    play(ok ? 'right' : 'wrong');
    const next = { ...today, answered: today.answered + 1, right: today.right + (ok ? 1 : 0) };
    setToday(next);
    saveWarmUp(next);
    // Picking from three is easier than remembering, so a right answer doesn't move a card along. A miss does bring it back.
    if (q.card && !ok) void rateFrom(states, q.card, 'again');
    if (q.quiz) void recordQuizAnswer(q.quiz, q.lectureId, ok, q.options[i]);
  };
  const next = () => {
    if (questions.length === 1) { onDone(today.right); return; }
    setQuestions(questions.slice(1));
    setPicked(null);
    requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
  };
  // First what was wrong with this answer, then why the right one is right.
  const why = answered ? [right ? '' : q.quiz?.whyNot?.[picked!], q.quiz?.explanation].filter(Boolean).join(' ') : undefined;

  return (
    <section aria-labelledby="warm-q" data-wave="card" className="space-y-3 rounded-[var(--radius-card)] border-[1.5px] border-line bg-surface p-4 shadow-[var(--shadow-soft)] sm:p-5">
      <div className="flex items-center gap-3">
        <p className="flex-1 text-sm font-bold text-link">{tw.title}</p>
        <p className="sr-only">{tw.step(step, WARM_UP)}</p>
        <span aria-hidden="true" className="flex gap-1.5">
          {Array.from({ length: WARM_UP }, (_, i) => (
            <span key={i} className={cn('h-1.5 w-6 rounded-[3px] transition-colors duration-300', i < today.answered ? 'bg-accent-400' : i === step - 1 ? 'bg-brand-600 dark:bg-brand-300' : 'bg-line')} />
          ))}
        </span>
      </div>
      <div key={q.prompt} className="space-y-3 animate-fade-up">
        <div>
          <h2 id="warm-q" ref={heading} tabIndex={-1} className="font-display text-lg font-bold leading-snug outline-none sm:text-xl" dir="auto"><RichInline text={q.prompt} /></h2>
          {q.from && <p className="mt-0.5 text-sm text-muted" dir="auto">{q.from}</p>}
        </div>
        <div role="group" aria-labelledby="warm-q" className="grid gap-2">
          {q.options.map((o, i) => {
            const isRight = answered && i === q.correct, isWrong = answered && i === picked && !right;
            return (
              <button key={i} type="button" disabled={answered} onClick={() => choose(i)}
                className={cn('flex min-h-12 items-center gap-3 rounded-xl border-2 px-3.5 py-2 text-start font-semibold transition-[background-color,border-color,opacity,transform] duration-200 ease-[var(--ease-out)]',
                  !answered && 'border-line bg-surface hover:border-brand-400 active:scale-[0.98]',
                  isRight && 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40',
                  isWrong && 'border-rose-600 bg-rose-100 dark:bg-rose-700/20',
                  answered && !isRight && !isWrong && 'border-line opacity-55')}>
                <span className="min-w-0 flex-1" dir="auto"><RichInline text={o} /></span>
                {isRight && <DrawCheck className="size-5 shrink-0 text-emerald-600 dark:text-emerald-400" />}
                {isWrong && <X className="size-5 shrink-0 text-rose-600 dark:text-rose-300" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </div>
      <div aria-live="polite" className="text-[15px]" data-wave="why">
        {answered && <p><span className="font-bold">{right ? t.quiz.correct : t.quiz.incorrect}</span> {!right && <>{t.quiz.answerWas}: <bdi className="font-semibold"><RichInline text={q.options[q.correct]} /></bdi>. {tw.comesBack}</>}</p>}
        {why && why.length <= 360 && <p className="mt-1 text-muted" dir="auto"><RichInline text={why} /></p>}
      </div>
      {answered
        ? <Button ref={nextButton} className="scroll-mb-32" onClick={next}>{questions.length === 1 ? tw.finish : t.common.continue}</Button>
        : <Button variant="ghost" size="sm" className="-ms-2.5" onClick={() => { saveWarmUp({ ...today, answered: WARM_UP }); onDone(null); }}>{tw.skip}</Button>}
    </section>
  );
}
