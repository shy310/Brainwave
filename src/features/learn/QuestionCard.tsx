import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { ReportButton } from '@/ui/ReportButton';
import { Lightbulb, ListOrdered, Square, Volume2, Repeat, TrendingDown, X } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { play } from '@/lib/sound';
import { callAi } from '@/lib/api';
import { ltr } from '@/ui/ltr';
import { cn } from '@/lib/cn';
import { Button } from '@/ui/Button';
import { Input, Textarea } from '@/ui/Field';
import { Rich, RichInline } from '@/ui/Rich';
import { Spinner } from '@/ui/Spinner';
import { Alert } from '@/ui/Alert';
import type { GradeResult, Question, Steps } from '@shared/learn';
import type { GradeAnswer } from '@shared/grading';
import { givesAway } from '@shared/givesAway';
import { RETRY_TEXTS } from './retryTexts';
import { useAiTask } from './useAiTask';
import { DrawCheck } from '@/ui/Feedback';
import { SumCheck } from './SumCheck';
import { WhyWrong } from './WhyWrong';
import { Stuck } from './Stuck';
import { useSayQuestion } from './useSayQuestion';
import { reducedMotion } from '@/ui/motion';
import { LiveWave } from '@/ui/LiveWave';

interface Verdict { correct: boolean; feedback?: string; grade?: GradeAnswer }

interface Props {
  question: Question;
  topicId?: string;
  /** Called once, with the student's first answer. A second look doesn't change it. */
  onAnswered?: (correct: boolean, given: string) => void;
  /** Rendered after answering (e.g. a Next button). */
  footer?: ReactNode;
  /** Offer worked steps and practice questions after answering. */
  extras?: boolean;
  /** An exam: no "I'm stuck", and no second look. */
  alone?: boolean;
  /** The student has seen the answer before: a wrong one is explained at once. */
  seen?: boolean;
  onPractice?: () => void;
  /** Course text written answers are graded against (e.g. the lecture). */
  context?: string;
  /** The question is all there is on the page: it may read itself out for a student who wants that. */
  main?: boolean;
  /** Shown under the explanation of a wrong answer, e.g. where the lecture says it. */
  source?: ReactNode;
}

export const QuestionCard = ({ question, topicId, onAnswered, footer, extras = true, alone, seen, onPractice, context, main, source }: Props) => {
  const { t, locale } = useI18n();
  const tr = RETRY_TEXTS[locale];
  const inputId = useId();
  const [choice, setChoice] = useState<number | null>(null);
  const [typed, setTyped] = useState('');
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [checking, setChecking] = useState(false);
  /** The first answer, when it was wrong and the right one hasn't been shown yet. */
  const [miss, setMiss] = useState<{ choice: number | null; typed: string; feedback?: string; help: string; hintAt?: number } | null>(null);
  const missNote = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (miss) {
    missNote.current?.focus({ preventScroll: true });
    missNote.current?.parentElement?.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' });
  } }, [miss]);
  /** How many hints are showing; each one gives a little more away. */
  const [hintsShown, setHintsShown] = useState(0);
  const [gradeError, setGradeError] = useState('');
  /** The answer couldn't be checked, so the student sees the right one and decides. */
  const [comparing, setComparing] = useState(false);
  const ask = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (comparing) {
    ask.current?.focus({ preventScroll: true });
    ask.current?.parentElement?.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' });
  } }, [comparing]);
  const hints = [question.hint, ...(question.moreHints ?? [])].filter(Boolean);
  const steps = useAiTask<Steps>();
  const practice = useAiTask<Question>();

  const voice = useSayQuestion(question, !!main);

  const answered = verdict !== null;
  /** Wrong answers nobody picked, with a reason to tell. */
  const others = question.options.flatMap((_, i) => (i !== question.correctIndex && i !== choice && question.whyNot?.[i] ? [i] : []));

  const finish = (v: Verdict, last = false) => {
    setGradeError('');
    setComparing(false);
    const first = !miss;
    // A wrong answer gets one more look, with a hint, before the right one is shown. Written answers are graded in full
    // instead, and with two answers to choose from there would be nothing left to think about.
    if (first && !last && !v.correct && !alone && !seen && (question.kind === 'choice' ? question.options.length > 2 : question.kind !== 'open')) {
      const why = choice !== null ? question.whyNot?.[choice] ?? '' : v.feedback ?? '';
      const useHint = !why || givesAway(why, question);
      const help = useHint ? hints[hintsShown] ?? '' : why;
      if (useHint && help) setHintsShown(hintsShown + 1);
      setMiss({ choice, typed: typed.trim(), feedback: v.feedback, help, hintAt: useHint ? hintsShown : undefined });
      setChoice(null);
      voice.sayAgain(tr.oneMore, help);
      onAnswered?.(false, choice !== null ? question.options[choice] ?? '' : typed.trim());
      return;
    }
    setVerdict(v);
    if (!first) play(v.correct ? 'right' : 'wrong');
    voice.sayVerdict(v.correct ? (first ? t.quiz.correct : tr.fixed) : v.grade?.verdict === 'partial' ? t.quiz.partial : t.quiz.incorrect, v.correct, choice, v.feedback, t.quiz.answerWas);
    if (first) onAnswered?.(v.correct, choice !== null ? question.options[choice] ?? '' : typed.trim());
  };

  /** Enough thought: the right answer, and what was wrong with the first one. */
  const show = () => {
    if (!miss) return;
    setChoice(miss.choice);
    setTyped(miss.typed);
    setVerdict({ correct: false, feedback: miss.feedback });
    voice.sayVerdict(t.quiz.incorrect, false, miss.choice, miss.feedback, t.quiz.answerWas);
  };

  const submit = async (e?: FormEvent) => {
    e?.preventDefault();
    if (answered || checking) return;
    if (question.kind === 'choice') {
      if (choice === null) return;
      finish({ correct: choice === question.correctIndex });
      return;
    }
    if (!typed.trim()) return;
    setChecking(true);
    setGradeError('');
    if (question.kind === 'open') {
      try {
        const grade = await callAi<GradeAnswer>('gradeAnswer', {
          question: question.prompt, answer: typed.trim(), reference: question.answer, kind: 'quiz', context: context?.slice(0, 20_000) || undefined,
        });
        finish({ correct: grade.verdict === 'correct', feedback: grade.feedback, grade });
      } catch {
        setGradeError(t.quiz.gradeFailed); // let them try again instead of marking it wrong
      } finally {
        setChecking(false);
      }
      return;
    }
    try {
      const { checkAnswer } = await import('@shared/math/check');
      const local = checkAnswer(typed, question.answer, question.accepted);
      if (local.method !== 'unsure') { finish({ correct: local.correct }); return; }
      const graded = await callAi<GradeResult>('grade', {
        prompt: question.prompt, expected: question.answer, accepted: question.accepted, given: typed.trim(),
      });
      finish(graded);
    } catch {
      setGradeError(t.quiz.gradeFailed); // no connection says nothing about the answer
    } finally {
      setChecking(false);
    }
  };

  const loadSteps = () => steps.run((signal) =>
    callAi<Steps>('steps', { problem: question.prompt, answer: question.answer, topicId }, signal));

  const loadPractice = (mode: 'similar' | 'easier') => practice.run(async (signal) =>
    (await callAi<{ question: Question }>('practice', { question, mode, topicId }, signal)).question);

  return (
    <div className="space-y-4">
      {/* Wave asks the question in a speech bubble, and reacts once you've answered. */}
      <div className="flex items-start gap-3">
        <div className="flex shrink-0 flex-col items-center gap-2">
        <LiveWave expression={!answered ? 'thinking' : verdict.correct ? 'starry' : verdict.grade?.verdict === 'partial' ? 'wink' : 'determined'}
          size={extras ? 56 : 40} className="mascot-live mt-1 shrink-0 sm:size-16" />
        {/* Wave says it: a picture of a loudspeaker needs no reading. */}
        {voice.can && (
          <button type="button" onClick={voice.press} aria-label={voice.at === null ? voice.texts.say : voice.texts.stop} title={voice.at === null ? voice.texts.say : voice.texts.stop}
            className={cn('pressable flex size-11 items-center justify-center rounded-full transition-colors', voice.at === null ? 'bg-brand-100 text-brand-700 hover:bg-brand-200 dark:bg-brand-400/20 dark:text-brand-100' : 'bg-brand-600 text-white')}>
            {voice.at === null ? <Volume2 className="size-5" weight="fill" /> : <Square className="size-4" weight="fill" />}
          </button>
        )}
        </div>
        <div className={cn('min-w-0 flex-1 rounded-[1.5rem] rounded-ss-md bg-surface-2 px-4 py-3 sm:px-5 sm:py-4', voice.at === 'q' && 'saying')}>
          <Rich text={question.prompt} className="font-display text-xl font-bold leading-snug sm:text-2xl" />
        </div>
      </div>

      <form onSubmit={submit} className="space-y-3">
        {question.kind === 'choice' ? (
          <div role="radiogroup" aria-label={t.quiz.yourAnswer}
            // Short answers sit two by two, like answer tiles; anything longer (or with maths) gets a full row.
            // On a narrow phone they only do so when the longest word fits next to its letter.
            className="grid gap-2.5" style={{ gridTemplateColumns: question.options.every((o) => o.length <= 24 && !o.includes('$'))
              ? `repeat(auto-fit, minmax(min(100%, max(${(5 + Math.max(...question.options.flatMap((o) => o.split(/\s+/)).map((w) => w.length)) * 0.65).toFixed(1)}rem, calc(50% - 0.7rem))), 1fr))` : undefined }}>
            {question.options.map((opt, i) => {
              const isAnswer = answered && i === question.correctIndex;
              const isWrongPick = answered && i === choice && !verdict.correct;
              /** Tried already: still there to compare with, but not to pick. */
              const tried = i === miss?.choice && !isWrongPick;
              return (
                <button key={i} type="button" role="radio" aria-checked={choice === i} disabled={answered || tried}
                  onClick={() => { setChoice(i); voice.sayOption(i); }}
                  className={cn(
                    'flex min-h-16 items-center gap-3 rounded-[1.25rem] border-2 px-3.5 py-3 text-start font-bold transition-[background-color,border-color,color,box-shadow,transform] duration-200 ease-[var(--ease-out)]',
                    // The picked tile turns solid blue, like a pressed key.
                    tried && !answered && 'border-dashed border-coral-500 bg-coral-50 text-muted dark:bg-coral-500/15',
                    !answered && !tried && (choice === i ? 'border-brand-600 bg-brand-600 text-white shadow-[0_4px_0_var(--color-brand-800)]' : 'border-line bg-surface shadow-[0_3px_0_var(--line)] hover:border-brand-300 active:translate-y-0.5 active:shadow-none'),
                    // Right answer: solid mint (dashed mint when it wasn't the one picked). Wrong pick: solid coral. Each also has its mark, never colour alone.
                    isAnswer && (verdict.correct ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-dashed border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40'),
                    voice.at === i && 'saying',
                    isWrongPick && 'animate-shake border-coral-600 bg-coral-600 text-white',
                    answered && !isAnswer && !isWrongPick && 'border-line opacity-55',
                  )}>
                  <span className={cn('flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-extrabold',
                    // On a solid tile the marker is white; otherwise a soft blue disc with the letter.
                    isAnswer && verdict.correct ? 'bg-white text-emerald-700' : isAnswer ? 'bg-emerald-600 text-white' : isWrongPick ? 'bg-white text-coral-700' : tried ? 'bg-coral-600 text-white'
                      : choice === i ? 'bg-white text-brand-700' : 'bg-brand-100 text-brand-700 dark:bg-brand-400/20 dark:text-brand-200')}>
                    {isAnswer ? <DrawCheck className="size-4" />
                      : isWrongPick || tried ? <X className="size-4" aria-hidden="true" /> : String.fromCharCode(65 + i)}
                  </span>
                  <span className="min-w-0 flex-1 [overflow-wrap:anywhere]"><RichInline text={opt} /></span>
                </button>
              );
            })}
          </div>
        ) : question.kind === 'open' ? (
          <div className="space-y-1.5">
            <label htmlFor={inputId} className="text-sm text-muted">{t.quiz.writeAnswer}</label>
            <Textarea id={inputId} value={typed} onChange={(e) => setTyped(e.target.value)} readOnly={answered || comparing} disabled={checking}
              rows={4} maxLength={4000} dir="auto"
              className={cn(answered && (verdict.correct ? 'border-emerald-500' : 'border-amber-400'))} />
          </div>
        ) : (
          <div className="space-y-1.5">
            <label htmlFor={inputId} className="sr-only">{t.quiz.yourAnswer}</label>
            <Input id={inputId} value={typed} onChange={(e) => setTyped(e.target.value)} readOnly={answered || comparing} disabled={checking}
              placeholder={t.quiz.answerPlaceholder} autoComplete="off" dir="auto"
              className={cn(answered && (verdict.correct ? 'border-emerald-500' : 'animate-shake border-rose-400'))} />
          </div>
        )}

        {miss && !answered && (
          <div className="scroll-mb-48 scroll-mt-40 rounded-[1.25rem] bg-accent-200/70 px-4 py-3 animate-fade-up dark:bg-accent-600/15">
            <p ref={missNote} tabIndex={-1} className="font-display text-lg font-bold outline-none">{tr.oneMore}</p>
            {miss.help && <p className="mt-0.5" dir="auto"><RichInline text={miss.help} /></p>}
          </div>
        )}

        {!answered && !comparing && (
          <div className="flex flex-wrap items-center gap-2">
            <Button type="submit" size="lg" loading={checking} className="min-w-36 rounded-full font-display text-lg"
              disabled={question.kind === 'choice' ? choice === null : !typed.trim() || typed.trim() === miss?.typed}>
              {checking ? (question.kind === 'open' ? t.quiz.grading : t.quiz.checking) : t.quiz.check}
            </Button>
            {miss && <Button variant="secondary" className="rounded-full" disabled={checking} onClick={show}>{tr.show}</Button>}
            {hintsShown < hints.length && (
              <Button variant="ghost" className="rounded-full" icon={<Lightbulb className="size-4 text-accent-500" weight="fill" />} onClick={() => { setHintsShown(hintsShown + 1); voice.sayHint(hints[hintsShown] ?? ''); }}>
                {hintsShown === 0 ? t.quiz.hint : t.quiz.anotherHint}
              </Button>
            )}
          </div>
        )}
      </form>

      {gradeError && !answered && !comparing && (
        <Alert tone="error">
          <p>{gradeError}</p>
          <Button variant="secondary" size="sm" className="mt-2" onClick={() => { setComparing(true); voice.sayAgain(tr.compareAsk, question.answer); }}>{tr.compare}</Button>
        </Alert>
      )}
      {comparing && !answered && (
        <section className="scroll-mb-28 scroll-mt-40 space-y-3 rounded-[1.25rem] bg-surface-2 p-4 animate-fade-up">
          <div><p className="text-sm font-medium">{question.kind === 'open' ? t.quiz.modelAnswer : t.quiz.answerWas}:</p><Rich text={question.answer} /></div>
          <p ref={ask} tabIndex={-1} className="font-display text-lg font-bold outline-none">{tr.compareAsk}</p>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => finish({ correct: true }, true)}>{tr.same}</Button>
            <Button variant="secondary" onClick={() => finish({ correct: false }, true)}>{tr.notSame}</Button>
          </div>
        </section>
      )}
      {!answered && hints.slice(0, hintsShown).map((h, i) => i !== miss?.hintAt && (
        <Alert key={i}>
          {hints.length > 1 && <p className="mb-0.5 text-xs font-semibold">{t.quiz.hintOf(i + 1, hints.length)}</p>}
          <RichInline text={h} />
        </Alert>
      ))}
      {/* The hints come first; they are there at once and cost nothing. */}
      {!alone && !answered && !comparing && !checking && hintsShown >= hints.length && <Stuck question={question} topicId={topicId} hints={hints} />}

      {answered && (
        <div className="space-y-4 animate-fade-up" aria-live="polite">
          <div className={cn('rounded-[1.5rem] p-4 sm:p-5',
            verdict.correct ? 'bg-emerald-100 dark:bg-emerald-950/50'
              : verdict.grade?.verdict === 'partial' ? 'bg-accent-200/70 dark:bg-accent-600/15'
                : 'bg-coral-100 dark:bg-coral-700/20')}>
            <p className="flex items-center gap-2 font-display text-xl font-bold">
              {verdict.correct ? <DrawCheck className="size-5 text-emerald-600" /> : <X className="size-5 text-coral-600" aria-hidden="true" />}
              {verdict.correct ? (miss ? tr.fixed : t.quiz.correct) : verdict.grade?.verdict === 'partial' ? t.quiz.partial : t.quiz.incorrect}
              {verdict.grade && <span className="ms-auto tabular-nums">{t.quiz.outOf100(verdict.grade.score)}</span>}
            </p>
            {verdict.feedback && <p className="mt-1 text-sm" dir="auto">{ltr(verdict.feedback)}</p>}
            {verdict.grade && (
              <ul className="mt-2 space-y-1 text-sm">
                {verdict.grade.criteria.map((c, i) => (
                  <li key={i} dir="auto"><span className="font-medium">{c.name} {c.score}/10</span> — {c.comment}</li>
                ))}
              </ul>
            )}
            {/* What was wrong with this very answer comes first; it's there at once, without asking the AI. */}
            {!verdict.correct && choice !== null && question.whyNot?.[choice] && <p className="mt-2" dir="auto"><RichInline text={question.whyNot[choice]} /></p>}
            {question.kind === 'open' ? (
              <div className="mt-2 text-sm"><p className="font-medium">{t.quiz.modelAnswer}:</p><Rich text={question.answer} /></div>
            ) : !verdict.correct && (
              <p className="mt-2 text-sm"><span className="font-medium">{t.quiz.answerWas}: </span><RichInline text={question.kind === 'choice' ? question.options[question.correctIndex] ?? question.answer : question.answer} /></p>
            )}
            <div className="mt-3 border-t border-black/5 pt-3 text-sm dark:border-white/10">
              <Rich text={question.explanation} />
              <SumCheck text={question.explanation} student={[typed]} />
            </div>
            {!verdict.correct && source && <div className="mt-3">{source}</div>}
            {others.length > 0 && (
              <details className="mt-3 text-sm">
                <summary className="w-fit cursor-pointer rounded py-1.5 font-semibold">{t.quiz.others}</summary>
                <dl className="mt-1 space-y-2">
                  {others.map((i) => (
                    <div key={i}><dt className="font-medium" dir="auto"><RichInline text={question.options[i]} /></dt><dd dir="auto"><RichInline text={question.whyNot![i]} /></dd></div>
                  ))}
                </dl>
              </details>
            )}
            <ReportButton kind="question" className="-ms-2.5 mt-1" text={() => [question.prompt, ...question.options, `= ${question.kind === 'choice' ? question.options[question.correctIndex] ?? question.answer : question.answer}`, question.explanation].join('\n')} />
          </div>

          {!verdict.correct && (question.kind === 'choice' ? choice !== null : typed.trim()) && (
            <WhyWrong facts={{
              question: question.prompt.slice(0, 4000),
              options: question.kind === 'choice' ? question.options.slice(0, 8).map((o) => o.slice(0, 1000)) : undefined,
              correct: (question.kind === 'choice' ? question.options[question.correctIndex] ?? question.answer : question.answer).slice(0, 4000),
              given: (question.kind === 'choice' ? question.options[choice!] : typed.trim()).slice(0, 4000),
              explanation: question.explanation?.slice(0, 4000) || undefined,
              context: context?.slice(0, 20_000) || undefined,
            }} />
          )}

          {extras && (
            <div className="flex flex-wrap gap-2">
              {!steps.data && (
                <Button variant="secondary" size="sm" icon={<ListOrdered className="size-4" />} loading={steps.loading} onClick={loadSteps}>
                  {t.quiz.showSteps}
                </Button>
              )}
              <Button variant="secondary" size="sm" icon={<Repeat className="size-4" />} disabled={practice.loading} onClick={() => loadPractice('similar')}>
                {t.quiz.practiceSimilar}
              </Button>
              {!verdict.correct && (
                <Button variant="secondary" size="sm" icon={<TrendingDown className="size-4" />} disabled={practice.loading} onClick={() => loadPractice('easier')}>
                  {t.quiz.practiceEasier}
                </Button>
              )}
            </div>
          )}

          {steps.error && <Alert tone="error">{steps.error}</Alert>}
          {steps.data && (
            <section className="rounded-xl border border-line p-4" aria-label={t.quiz.steps}>
              <h3 className="mb-3 font-semibold">{t.quiz.steps}</h3>
              <ol className="space-y-3">
                {steps.data.steps.map((s, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700 dark:bg-brand-900/50 dark:text-brand-200">{i + 1}</span>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">{s.title}</p>
                      <Rich text={s.body} className="text-sm text-muted" />
                      <SumCheck text={s.body} />
                    </div>
                  </li>
                ))}
              </ol>
              <p className="mt-3 font-medium">{t.learn.answer}: <RichInline text={steps.data.answer} /></p>
            </section>
          )}

          {practice.loading && <p className="flex items-center gap-2 text-sm text-muted"><Spinner className="size-4" />{t.quiz.makingPractice}</p>}
          {practice.error && <Alert tone="error">{practice.error}</Alert>}
          {practice.data && (
            <section className="rounded-xl border border-dashed border-brand-300 p-4 dark:border-brand-700" aria-label={t.quiz.practiceTitle}>
              <p className="mb-3 text-sm font-semibold text-brand-700 dark:text-brand-300">{t.quiz.practiceTitle}</p>
              <QuestionCard main key={practice.data.prompt} question={practice.data} topicId={topicId} extras={false}
                onAnswered={() => onPractice?.()} />
            </section>
          )}

          {footer}
        </div>
      )}
    </div>
  );
};
