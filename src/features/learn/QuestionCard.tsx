import { WaveHere, useWaveMode } from '@/wave/Here';
import { tellWave } from '@/wave/bus';
import { useCallback, useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react';
import { ReportButton } from '@/ui/ReportButton';
import { Lightbulb, ListOrdered, MessageCircle, Square, Volume2, Repeat, TrendingDown, X } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { play } from '@/lib/sound';
import { callAi } from '@/lib/api';
import { ltr } from '@/ui/ltr';
import { cn } from '@/lib/cn';
import { optionLetter } from '@/lib/optionLetter';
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
import { HINT_TEXTS } from './hintTexts';
import { useSayQuestion } from './useSayQuestion';
import { AnswerDock, type DockHandle } from './AnswerDock';
import { reducedMotion } from '@/ui/motion';

/** How long a question is open before Wave brings a hint. */
const STUCK_AFTER = 25_000;

/** What was asked for comes to the top of the sheet. */
const intoView = (el: HTMLElement | null) => { el?.scrollIntoView({ block: 'start', behavior: reducedMotion() ? 'auto' : 'smooth' }); };
/** The same place and size, whatever it says. */
const DOCK_BUTTON = 'min-h-13 w-[52%] min-w-min grow px-4! sm:w-60';

interface Verdict { correct: boolean; feedback?: string; grade?: GradeAnswer }

interface Props {
  question: Question;
  topicId?: string;
  /** Called once, with the student's first answer. A second look doesn't change it. */
  onAnswered?: (correct: boolean, given: string) => void;
  /** Rendered after answering (e.g. a Next button). */
  footer?: ReactNode;
  /** The question has the screen to itself: its one button stands at the bottom and never moves, the answer rises from behind it. */
  next?: { label: string; go: () => void };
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
  /** Right answers just before this one: Wave gets more excited. */
  row?: number;
  /** Inside another question's card (a practice question): no card of its own and no second Wave. */
  nested?: boolean;
}

export const QuestionCard = ({ question, topicId, onAnswered, footer, next, extras = true, alone, seen, onPractice, context, main, source, row = 0, nested }: Props) => {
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
  const docked = !!next, dock = useRef<DockHandle>(null), asked = useRef<HTMLDivElement>(null), formId = useId();
  /** When the button changed its word. The second half of a double tap still means the word before. */
  const turned = useRef(0), leaving = useRef(false);
  const smooth = (): ScrollBehavior => (reducedMotion() ? 'auto' : 'smooth');
  useEffect(() => { if (miss) {
    missNote.current?.focus({ preventScroll: true });
    // Beside the sheet: another try needs every answer in sight, so the last one comes to stand above it.
    (docked ? document.getElementById(formId)?.querySelector('[role=radiogroup] > :last-child') : missNote.current?.parentElement)?.scrollIntoView({ block: 'nearest', behavior: smooth() });
  } }, [miss, docked, formId]);
  /** How many hints are showing; each one gives a little more away. */
  const [hintsShown, setHintsShown] = useState(0);
  const [gradeError, setGradeError] = useState('');
  /** The answer couldn't be checked, so the student sees the right one and decides. */
  const [comparing, setComparing] = useState(false);
  const ask = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (comparing) {
    ask.current?.focus({ preventScroll: true });
    ask.current?.parentElement?.scrollIntoView({ block: 'nearest', behavior: smooth() });
  } }, [comparing]);
  const hints = [question.hint, ...(question.moreHints ?? [])].filter(Boolean);
  const wave = !nested && !alone;
  // Open for a while without an answer: Wave pushes a hint in from the side and asks. Typing or choosing starts the wait again.
  const [offer, setOffer] = useState<'no' | 'ask' | 'closed'>('no');
  const slip = useRef<HTMLDivElement>(null);
  const push = useCallback((out: number) => {
    const el = slip.current; if (!el) return;
    const r = el.parentElement!.getBoundingClientRect(), rtl = getComputedStyle(el).direction === 'rtl';
    el.style.transform = out ? `translateX(${(rtl ? -1 : 1) * out * ((rtl ? r.right : innerWidth - r.left) + 20)}px)` : '';
  }, []);
  const mayOffer = wave && !verdict && !checking && !comparing && offer === 'no' && hintsShown < hints.length;
  useEffect(() => { if (!mayOffer) return; const wait = window.setTimeout(() => setOffer('ask'), STUCK_AFTER); return () => clearTimeout(wait); }, [mayOffer, choice, typed]);
  useEffect(() => { if (offer === 'ask') tellWave({ is: 'stuck', push }); }, [offer, push]);
  const steps = useAiTask<Steps>();
  const practice = useAiTask<Question>();
  const [talking, setTalking] = useState(false);
  const waveOn = useWaveMode() !== 'off';

  const voice = useSayQuestion(question, !!main);

  const answered = verdict !== null;
  /** Wrong answers nobody picked, with a reason to tell. */
  const others = question.options.flatMap((_, i) => (i !== question.correctIndex && i !== choice && question.whyNot?.[i] ? [i] : []));

  const after = useRef<HTMLDivElement>(null);
  const right = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!answered) return;
    // Beside the sheet: the right answer comes into sight above it.
    (docked ? right : after).current?.scrollIntoView({ block: 'nearest', behavior: smooth() });
  }, [answered, docked]);
  const goOn = (e: { detail: number }) => {
    if (leaving.current || (e.detail > 1 && performance.now() - turned.current < 600)) return;
    leaving.current = true;
    dock.current?.leave();
    next?.go();
  };

  const finish = (v: Verdict, last = false) => {
    setOffer('closed');
    turned.current = performance.now();
    if (wave) window.setTimeout(() => tellWave(v.correct ? { is: 'right', inARow: miss ? 1 : row + 1 } : { is: 'wrong' }), 30);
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
    turned.current = performance.now();
    setChoice(miss.choice);
    setTyped(miss.typed);
    // What was said to help with a second try has done its work: next to the answer, "try again" makes no sense.
    setVerdict({ correct: false });
    voice.sayVerdict(t.quiz.incorrect, false, miss.choice, undefined, t.quiz.answerWas);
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

  /** Arrows walk through the answers, as in any group of choices; the letter or number of an answer picks it. */
  const pick = (i: number, group: Element) => {
    setChoice(i); voice.sayOption(i);
    group.querySelectorAll<HTMLElement>('[role=radio]')[i]?.focus();
  };
  const onKeys = (e: KeyboardEvent) => {
    if (answered || e.ctrlKey || e.metaKey || e.altKey) return;
    const can = question.options.map((_, i) => i).filter((i) => i !== miss?.choice), all = e.currentTarget.querySelectorAll('[role=radio]');
    const by = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    const at = can.indexOf([...all].indexOf(document.activeElement as Element));
    if (by) { e.preventDefault(); pick(can[(at + (at < 0 && by < 0 ? 0 : by) + can.length) % can.length], e.currentTarget); return; }
    const i = /^[1-9]$/.test(e.key) ? Number(e.key) - 1 : /^[a-i]$/i.test(e.key) ? e.key.toLowerCase().charCodeAt(0) - 97 : -1;
    if (can.includes(i)) { e.preventDefault(); pick(i, e.currentTarget); }
  };
  const loadSteps = () => steps.run((signal) =>
    callAi<Steps>('steps', { problem: question.prompt, answer: question.answer, topicId }, signal));

  const loadPractice = (mode: 'similar' | 'easier') => practice.run(async (signal) =>
    (await callAi<{ question: Question }>('practice', { question, mode, topicId }, signal)).question);

  // The pieces of what came of the answer: under the question, or in the sheet at the bottom.
  const partial = verdict?.grade?.verdict === 'partial';
  const outcome = verdict && (
    <p className={cn('flex items-center gap-3 text-[1.35rem] font-extrabold tracking-tight', verdict.correct ? 'text-emerald-600 dark:text-emerald-300' : partial ? 'text-amber-700 dark:text-accent-300' : 'text-rose-600 dark:text-rose-300')}>
      <span className={cn('flex size-10 shrink-0 items-center justify-center rounded-full text-white', verdict.correct ? 'bg-emerald-600' : partial ? 'bg-amber-700' : 'bg-rose-600')}>
        {verdict.correct ? <DrawCheck className="size-5" /> : <X className="size-5" aria-hidden="true" />}
      </span>
      {verdict.correct ? (miss ? tr.fixed : t.quiz.correct) : partial ? t.quiz.partial : t.quiz.incorrect}
      {verdict.grade && <span className="ms-auto tabular-nums">{t.quiz.outOf100(verdict.grade.score)}</span>}
    </p>
  );
  const reason = verdict && (
    <>
      {verdict.feedback && <p dir="auto">{ltr(verdict.feedback)}</p>}
      {verdict.grade && (
        <ul className="mt-2 space-y-1">
          {verdict.grade.criteria.map((c, i) => (
            <li key={i} dir="auto"><span className="font-medium">{c.name} {c.score}/10</span> — {c.comment}</li>
          ))}
        </ul>
      )}
      {/* What was wrong with this very answer comes first; it's there at once, without asking the AI. */}
      {!verdict.correct && choice !== null && question.whyNot?.[choice] && <p className="mt-2" dir="auto"><RichInline text={question.whyNot[choice]} /></p>}
      {question.kind === 'open' ? (
        <div className="mt-2"><p className="font-semibold">{t.quiz.modelAnswer}:</p><Rich text={question.answer} /></div>
      ) : !verdict.correct && (
        <p className="mt-2"><span className="font-semibold">{t.quiz.answerWas}: </span><RichInline text={question.kind === 'choice' ? question.options[question.correctIndex] ?? question.answer : question.answer} /></p>
      )}
      <div data-wave="whytext" className="mt-2">
        <Rich text={question.explanation} />
        <SumCheck text={question.explanation} student={[typed]} />
      </div>
      {!verdict.correct && source && <div className="mt-3">{source}</div>}
      {others.length > 0 && (
        <details className="mt-3">
          <summary className="w-fit cursor-pointer rounded py-1.5 font-semibold">{t.quiz.others}</summary>
          <dl className="mt-1 space-y-2">
            {others.map((i) => (
              <div key={i}><dt className="font-medium" dir="auto"><RichInline text={question.options[i]} /></dt><dd dir="auto"><RichInline text={question.whyNot![i]} /></dd></div>
            ))}
          </dl>
        </details>
      )}
      <ReportButton kind="question" className="-ms-2.5 mt-1" text={() => [question.prompt, ...question.options, `= ${question.kind === 'choice' ? question.options[question.correctIndex] ?? question.answer : question.answer}`, question.explanation].join('\n')} />
    </>
  );
  /** In the sheet the talk starts from the button at the bottom, and the sheet makes room for it. */
  const mayAsk = !!verdict && !verdict.correct && (question.kind === 'choice' ? choice !== null : !!typed.trim());
  const more = verdict && (
    <>
      {mayAsk && (!docked || talking) && (
        <WhyWrong now={docked} facts={{
          question: question.prompt.slice(0, 4000),
          options: question.kind === 'choice' ? question.options.slice(0, 8).map((o) => o.slice(0, 1000)) : undefined,
          correct: (question.kind === 'choice' ? question.options[question.correctIndex] ?? question.answer : question.answer).slice(0, 4000),
          given: (question.kind === 'choice' ? question.options[choice!] : typed.trim()).slice(0, 4000),
          explanation: question.explanation?.slice(0, 4000) || undefined,
          context: context?.slice(0, 20_000) || undefined,
        }} />
      )}

      {extras && (
        <div className="flex flex-wrap gap-2 border-t-[1.5px] border-line pt-4">
          {!steps.data && (
            <Button variant="secondary" size="sm" icon={<ListOrdered className="size-4" />} loading={steps.loading} onClick={() => { dock.current?.grow(); void loadSteps(); }}>
              {t.quiz.showSteps}
            </Button>
          )}
          <Button variant="secondary" size="sm" icon={<Repeat className="size-4" />} disabled={practice.loading} onClick={() => { dock.current?.grow(); void loadPractice('similar'); }}>
            {t.quiz.practiceSimilar}
          </Button>
          {!verdict.correct && (
            <Button variant="secondary" size="sm" icon={<TrendingDown className="size-4" />} disabled={practice.loading} onClick={() => { dock.current?.grow(); void loadPractice('easier'); }}>
              {t.quiz.practiceEasier}
            </Button>
          )}
        </div>
      )}

      {steps.error && <Alert tone="error">{steps.error}</Alert>}
      {steps.data && (
        <section ref={docked ? intoView : undefined} className="border-t-2 border-line pt-4" aria-label={t.quiz.steps}>
          <h3 className="mb-3 text-xl font-extrabold tracking-tight">{t.quiz.steps}</h3>
          <ol className="space-y-3">
            {steps.data.steps.map((s, i) => (
              <li key={i} className="flex gap-3">
                <span className="w-6 shrink-0 text-xl font-extrabold leading-tight tabular-nums text-link">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{s.title}</p>
                  <Rich text={s.body} />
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
        <section ref={docked ? intoView : undefined} className="border-t-2 border-line pt-5" aria-label={t.quiz.practiceTitle}>
          <p className="mb-3 font-semibold text-link">{t.quiz.practiceTitle}</p>
          <QuestionCard main nested key={practice.data.prompt} question={practice.data} topicId={topicId} extras={false}
            onAnswered={() => onPractice?.()} />
        </section>
      )}
    </>
  );
  const check = (
    <Button type="submit" form={formId} size="lg" loading={checking} className={docked ? DOCK_BUTTON : 'min-w-36'}
      disabled={question.kind === 'choice' ? choice === null : !typed.trim() || typed.trim() === miss?.typed}>
      {checking ? (question.kind === 'open' ? t.quiz.grading : t.quiz.checking) : t.quiz.check}
    </Button>
  );
  const showIt = miss && <Button variant="secondary" size={docked ? 'sm' : 'md'} disabled={checking} onClick={show}>{tr.show}</Button>;
  const hint = hintsShown < hints.length && (
    <Button variant="ghost" className={docked ? '-ms-2 gap-1.5! px-2!' : undefined} icon={<Lightbulb className="size-5 shrink-0" />} onClick={() => { setOffer('closed'); setHintsShown(hintsShown + 1); voice.sayHint(hints[hintsShown] ?? ''); }}>
      {hintsShown === 0 ? t.quiz.hint : t.quiz.anotherHint}
    </Button>
  );

  const card = (
    <div className={cn('space-y-5', !nested && 'rounded-[1.25rem] border-2 border-line bg-surface p-4 sm:p-7')}>
      {wave && <WaveHere at="card" tell="question" />}
      <div ref={asked} className="flex items-start gap-3">
        <div className={cn('min-w-0 flex-1 rounded-lg', voice.at === 'q' && 'saying')}>
          <Rich text={question.prompt} className="text-[1.45rem] font-extrabold leading-tight tracking-tight sm:text-[1.9rem]" />
        </div>
        {/* A picture of a loudspeaker needs no reading. */}
        {voice.can && (
          <button type="button" onClick={voice.press} aria-label={voice.at === null ? voice.texts.say : voice.texts.stop} title={voice.at === null ? voice.texts.say : voice.texts.stop}
            className={cn('press flex size-11 shrink-0 items-center justify-center rounded-xl', voice.at === null ? 'bg-surface-2 text-link hover:bg-line' : 'bg-brand-600 text-white')}>
            {voice.at === null ? <Volume2 className="size-5" weight="fill" /> : <Square className="size-4" weight="fill" />}
          </button>
        )}
      </div>

      <form id={formId} onSubmit={submit} className="space-y-3">
        {question.kind === 'choice' ? (
          <div role="radiogroup" aria-label={t.quiz.yourAnswer} onKeyDown={onKeys}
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
                <button key={i} ref={i === question.correctIndex ? right : undefined} type="button" role="radio" aria-checked={choice === i} disabled={answered || tried}
                  onClick={() => { setChoice(i); voice.sayOption(i); }}
                  className={cn(docked && 'scroll-mb-[calc(var(--dock,0px)+1rem)]',
                    'press flex min-h-[3.75rem] items-center gap-3.5 big:gap-2.5 rounded-[0.85rem] border-2 px-3 py-2.5 text-start text-[min(1.0625rem,7vw)] font-medium leading-snug sm:px-3.5',
                    // Tried and wrong: still there to compare with, but not to pick.
                    tried && !answered && 'border-dashed border-rose-500 text-muted',
                    !answered && !tried && (choice === i ? 'border-brand-600 bg-surface-2 dark:border-brand-400' : 'border-line hover:border-brand-400 hover:bg-surface-2'),
                    // Right: green with a check (dashed when it wasn't the one picked). Wrong: red with a cross. Never colour alone.
                    isAnswer && cn('border-emerald-600 bg-emerald-50 font-semibold dark:border-emerald-400 dark:bg-emerald-950', !verdict.correct && 'border-dashed'),
                    voice.at === i && 'saying',
                    isWrongPick && 'border-rose-600 bg-rose-50 dark:border-rose-400 dark:bg-rose-950',
                    answered && !isAnswer && !isWrongPick && 'border-line text-muted',
                  )}>
                  <span className={cn('flex size-9 shrink-0 items-center justify-center rounded-lg text-[0.9375rem] font-extrabold',
                    isAnswer ? 'bg-emerald-600 text-white' : isWrongPick || tried ? 'bg-rose-600 text-white' : choice === i ? 'bg-brand-600 text-white' : 'bg-surface-2 text-link')}>
                    {isAnswer ? <DrawCheck className="size-4" />
                      : isWrongPick || tried ? <X className="size-4" aria-hidden="true" /> : optionLetter(i, locale)}
                  </span>
                  <span className="min-w-0 flex-1 [overflow-wrap:anywhere]"><RichInline text={opt} /></span>
                </button>
              );
            })}
          </div>
        ) : question.kind === 'open' ? (
          <div className="space-y-1.5">
            <label htmlFor={inputId} className="font-semibold">{t.quiz.writeAnswer}</label>
            <Textarea id={inputId} value={typed} onChange={(e) => setTyped(e.target.value)} readOnly={answered || comparing} disabled={checking}
              rows={4} maxLength={4000} dir="auto"
              className={cn(answered && (verdict.correct ? 'border-emerald-500' : 'border-amber-400'))} />
          </div>
        ) : (
          <div className="space-y-1.5">
            <label htmlFor={inputId} className="sr-only">{t.quiz.yourAnswer}</label>
            <Input id={inputId} value={typed} onChange={(e) => setTyped(e.target.value)} readOnly={answered || comparing} disabled={checking}
              placeholder={t.quiz.answerPlaceholder} autoComplete="off" dir="auto"
              className={cn(answered && (verdict.correct ? 'border-emerald-500' : 'border-rose-500'))} />
          </div>
        )}

        {miss && !answered && !docked && (
          <div data-wave="why" className="scroll-mb-48 scroll-mt-40 border-t-2 border-line pt-4 animate-fade-in">
            <p ref={missNote} tabIndex={-1} className="flex items-center gap-3 text-xl font-extrabold tracking-tight text-rose-600 outline-none dark:text-rose-300"><span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-rose-600 text-white"><X className="size-5" aria-hidden="true" /></span>{tr.oneMore}</p>
            {miss.help && <p data-wave="whytext" className="mt-2 text-[1.0625rem]" dir="auto"><RichInline text={miss.help} /></p>}
          </div>
        )}

        {!answered && !comparing && !docked && <div className="flex flex-wrap items-center gap-2">{check}{showIt}{hint}</div>}
      </form>

      {/* Room above for Wave, who leans on the slip and pushes it in. */}
      {offer === 'ask' && !answered && (
        <div className="mt-[5.5rem] overflow-x-clip pt-4">
          <div ref={slip} data-wave="hint" role="status" className="relative flex flex-wrap items-center justify-between gap-x-5 gap-y-2.5 rounded-[0.85rem] bg-navy px-4 py-3.5 text-white">
            <p className="font-semibold">{HINT_TEXTS[locale].ask}</p>
            <span className="flex flex-wrap gap-2">
              <Button variant="white" size="sm" onClick={() => { setOffer('closed'); setHintsShown(hintsShown + 1); voice.sayHint(hints[hintsShown] ?? ''); tellWave({ is: 'hint', wanted: true, push }); }}>{HINT_TEXTS[locale].yes}</Button>
              <Button variant="onColor" size="sm" onClick={() => { setOffer('closed'); tellWave({ is: 'hint', wanted: false, push }); }}>{HINT_TEXTS[locale].no}</Button>
            </span>
          </div>
        </div>
      )}

      {gradeError && !answered && !comparing && (
        <Alert tone="error">
          <p>{gradeError}</p>
          <Button variant="secondary" size="sm" className="mt-2" onClick={() => { setComparing(true); voice.sayAgain(tr.compareAsk, question.answer); }}>{tr.compare}</Button>
        </Alert>
      )}
      {comparing && !answered && (
        <section className="scroll-mb-28 scroll-mt-40 space-y-3 border-t-2 border-line pt-4 animate-fade-in">
          <div><p className="font-semibold">{question.kind === 'open' ? t.quiz.modelAnswer : t.quiz.answerWas}:</p><Rich text={question.answer} /></div>
          <p ref={ask} tabIndex={-1} className="text-xl font-extrabold tracking-tight outline-none">{tr.compareAsk}</p>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => finish({ correct: true }, true)}>{tr.same}</Button>
            <Button variant="secondary" onClick={() => finish({ correct: false }, true)}>{tr.notSame}</Button>
          </div>
        </section>
      )}
      {!answered && hints.slice(0, hintsShown).map((h, i) => i !== miss?.hintAt && (
        <div key={i} role="status" className="flex gap-3 border-t-[1.5px] border-line pt-4 text-[1.0625rem] animate-fade-in">
          <Lightbulb className="mt-0.5 size-6 shrink-0 text-link" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            {hints.length > 1 && <p className="font-semibold">{t.quiz.hintOf(i + 1, hints.length)}</p>}
            <RichInline text={h} />
          </div>
        </div>
      ))}
      {/* The hints come first; they are there at once and cost nothing. */}
      {!alone && !answered && !comparing && !checking && hintsShown >= hints.length && <Stuck question={question} topicId={topicId} hints={hints} />}

      {answered && !docked && (
        <div ref={after} className="scroll-mb-24 space-y-5 animate-fade-in" aria-live="polite">
          <div>
            {outcome}
            <div data-wave="why" className={cn('border-t-2 border-line pt-4 text-[1.0625rem]', wave && !verdict.correct ? 'mt-20' : 'mt-4')}>{reason}</div>
          </div>
          {footer}
          {more}
        </div>
      )}
    </div>
  );
  if (!next) return card;
  return (
    <>
      {card}
      <AnswerDock handle={dock} question={() => asked.current} wave={wave && waveOn && !verdict?.correct}
        tone={verdict ? (verdict.correct ? 'right' : partial ? 'almost' : 'wrong') : miss ? 'almost' : undefined}
        title={outcome || (miss && (
          <p ref={missNote} tabIndex={-1} className="flex items-center gap-3 text-[1.35rem] font-extrabold leading-tight tracking-tight text-amber-700 outline-none dark:text-accent-300">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-amber-700 text-white"><Repeat className="size-5" aria-hidden="true" /></span>{tr.oneMore}
          </p>
        ))}
        beside={verdict ? mayAsk && !talking && <Button variant="ghost" size="sm" icon={<MessageCircle className="size-5" />} className="-ms-2 text-start" onClick={() => { setTalking(true); dock.current?.grow(); }}>{t.quiz.whyWrong.ask}</Button> : comparing ? null : hint}
        button={verdict ? <Button size="lg" className={DOCK_BUTTON} onKeyDown={(e) => { if (e.repeat) e.preventDefault(); }} onClick={goOn}>{next.label}</Button> : check}>
        {verdict ? <><div className="text-[1.0625rem]">{reason}</div>{more}</> : <>{miss?.help && <p data-wave="whytext" className="text-[1.0625rem]" dir="auto"><RichInline text={miss.help} /></p>}{showIt}</>}
      </AnswerDock>
    </>
  );
};
