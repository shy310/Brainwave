import { WaveHere } from '@/wave/Here';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import { play } from '@/lib/sound';
import { Button } from '@/ui/Button';
import { ChevronDown, Repeat, X } from '@/ui/icons';
import { askConfirm } from '@/ui/Confirm';
import { BackLeaves } from '@/app/BackLeaves';
import { useStudying } from '@/app/chrome';
import { DOCK_TEXTS } from './dockTexts';
import { DrawCheck } from '@/ui/Feedback';
import { Rich, RichInline } from '@/ui/Rich';
import { SoundToggle } from '@/ui/SoundToggle';
import { mixAnswers } from '@shared/fairQuiz';
import type { Question } from '@shared/learn';
import { QuestionCard } from './QuestionCard';
import { RETRY_TEXTS } from './retryTexts';
import { MASTERY_SCORE } from './progress';
import { track } from '@/features/stats/activity';

interface Props {
  questions: Question[];
  topicId?: string;
  /** The score of the first try. Trying the missed ones again doesn't change it. */
  onFinish?: (score: number) => void;
  onPractice?: () => void;
  /** Buttons shown on the results card: how many were missed at first, and how many are still wrong. */
  resultActions?: ReactNode | ((missed: number, left: number) => ReactNode);
  /** Said about the first score in place of the usual sentence. */
  verdict?: ReactNode;
  /** Shown on the results card under the score, e.g. how each lecture went. */
  summary?: ReactNode;
  /** An exam: Wave doesn't help in the middle of a question. */
  alone?: boolean;
  /** Course text written answers are graded against. */
  context?: string;
  /** Each answer of the first try as it's checked (e.g. to remember the misses), with the very question that was given. */
  onQuestion?: (question: Question, correct: boolean, given: string) => void;
  /** Where a question comes from (its lecture), shown when it went wrong. */
  source?: (question: Question) => ReactNode;
  /** Stop in the middle and go back to where the round was started. */
  onLeave: () => void;
  /** The round is only a part of its page: the back button leaves the round, and the page stays. */
  inPage?: boolean;
  /** What it was, when it isn't called a quiz. */
  doneTitle?: string;
}

/** One question's answer: what the student said and whether it was right. */
interface Answer { ok: boolean; given: string }

/** Plays a list of questions one at a time, shows the score, and lets the student try the missed ones again until they are right. */
export const QuizRunner = ({ questions, topicId, onFinish, onPractice, resultActions, verdict, summary, context, onQuestion, alone, source, onLeave, inPage, doneTitle }: Props) => {
  const { t, locale } = useI18n();
  const tr = RETRY_TEXTS[locale];
  /** The questions being played, by place in the quiz; null while the results show. */
  const [playing, setPlaying] = useState<number[] | null>(() => questions.map((_, i) => i));
  const [first, setFirst] = useState<Answer[]>([]);
  /** The newest answer to each question that was wrong at first. */
  const [later, setLater] = useState<Record<number, Answer>>({});
  /** How many the last second try was about, and how many of them it got right. */
  const [retried, setRetried] = useState<{ of: number; fixed: number } | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const finished = first.length > 0;
  useStudying(!!playing);
  useEffect(() => { if (finished && !playing) heading.current?.focus({ preventScroll: true }); }, [finished, playing]);

  if (playing) {
    const leave = finished ? () => setPlaying(null) : onLeave;
    return <>
      {inPage && <BackLeaves onLeave={leave} />}
      <Round key={retried ? `again-${playing.join()}` : finished ? 'again' : 'first'} questions={playing.map((i) => questions[i])} alone={alone && !finished} label={finished ? tr.secondTry : undefined}
        topicId={topicId} context={context} onPractice={onPractice} source={source} onLeave={leave}
        // Right a minute after reading the answer proves little, so only the first try counts for the score and the weak spots.
        onQuestion={finished ? undefined : (i, ok, given) => onQuestion?.(questions[i], ok, given)}
        onDone={(answers) => {
          if (finished) {
            setLater((was) => ({ ...was, ...Object.fromEntries(playing.map((q, i) => [q, answers[i]])) }));
            setRetried({ of: answers.length, fixed: answers.filter((a) => a.ok).length });
          } else {
            setFirst(answers);
            onFinish?.(percent(answers));
            track({ quizzes: 1 });
          }
          setPlaying(null);
          play('done');
        }} />
    </>;
  }
  if (!finished) return null;

  const missed = first.flatMap((a, i) => (a.ok ? [] : [i]));
  const left = missed.filter((i) => !later[i]?.ok);
  const score = percent(first);
  const mastered = score >= MASTERY_SCORE;
  const allFixed = missed.length > 0 && !left.length;
  return (
    // The score, what happened with each question, and the one next thing to do. The rest is a list on the page.
    <section className="mx-auto max-w-2xl space-y-6 animate-fade-in">
      <div className="rounded-[1.25rem] border-2 border-line bg-surface p-5 sm:p-7">
        {(mastered || allFixed) && <WaveHere />}
        <h2 ref={heading} tabIndex={-1} className="text-xl font-extrabold tracking-tight outline-none">{doneTitle ?? t.quiz.resultTitle}</h2>
        <div className="mt-1 flex flex-wrap items-baseline gap-x-4">
          <p className="text-[4rem] font-extrabold leading-none tracking-tight tabular-nums sm:text-[5rem]">{score}%</p>
          <p className="text-lg text-muted">{t.quiz.score(first.length - missed.length, first.length)}</p>
        </div>
        <Steps answers={first} fixed={(i) => !!later[i]?.ok} className="mt-4" />
        <p aria-live="polite" className="mt-4 text-[1.0625rem]">{!retried && verdict ? verdict : retried ? (allFixed ? tr.allFixed : tr.someFixed(retried.fixed, retried.of)) : mastered ? (topicId ? t.quiz.masteredMsg : missed.length ? tr.strong : tr.allRight) : tr.look}</p>
        {left.length > 0 && (
          <Button size="lg" className="mt-5 max-sm:w-full" icon={<Repeat className="size-5" />} onClick={() => setPlaying(left)}>{tr.again(left.length)}</Button>
        )}
        {resultActions && <div className="mt-5 flex flex-wrap gap-2 max-sm:*:flex-1">{typeof resultActions === 'function' ? resultActions(missed.length, left.length) : resultActions}</div>}
      </div>
      {summary}
      {missed.length > 0 && (
        <section aria-label={tr.missed}>
          <h3 className="mb-3 text-xl font-extrabold tracking-tight">{tr.missed}</h3>
          <ul className="border-t-[1.5px] border-line">
            {missed.map((i) => <MissedQuestion key={i} question={questions[i]} given={(later[i] ?? first[i]).given} fixed={!!later[i]?.ok} source={source?.(questions[i])} />)}
          </ul>
        </section>
      )}
    </section>
  );
};

/** How many were right one after the other, up to now. */
const rowBefore = (answers: Answer[]) => { let n = 0; while (n < answers.length && answers[answers.length - 1 - n].ok) n++; return n; };

const percent = (answers: Answer[]) => (answers.length ? Math.round((answers.filter((a) => a.ok).length / answers.length) * 100) : 0);

/** One bar for each question: yellow when it was right at once, green when it was put right later, red when it is still wrong. */
const Steps = ({ answers, fixed, of = answers.length, at, className }: { answers: Answer[]; fixed?: (i: number) => boolean; of?: number; /** The question on the page. */ at?: number; className?: string }) => (
  <div data-steps className={cn('flex flex-1 gap-1', of > 24 && 'gap-px', className)} aria-hidden="true">
    {Array.from({ length: of }, (_, i) => (
      <span key={i} className={cn('h-3 flex-1 rounded transition-colors duration-300',
        i < answers.length ? (answers[i].ok ? 'bg-accent-400' : fixed?.(i) ? 'bg-emerald-600' : 'bg-rose-500') : i === at ? 'bg-brand-600' : 'bg-line')} />
    ))}
  </div>
);

/** A question that was wrong, closed: open it to see what was said, what is right, and why. */
const MissedQuestion = ({ question: q, given, fixed, source }: { question: Question; given: string; fixed: boolean; source?: ReactNode }) => {
  const { t, locale } = useI18n();
  const tr = RETRY_TEXTS[locale];
  const answer = q.kind === 'choice' ? q.options[q.correctIndex] ?? q.answer : q.answer;
  return (
    <li className="border-b-[1.5px] border-line">
      <details className="group">
        <summary className="flex min-h-16 cursor-pointer list-none items-center gap-3 rounded-lg py-3 [&::-webkit-details-marker]:hidden">
          <span className={cn('flex size-7 shrink-0 items-center justify-center rounded-full text-white', fixed ? 'bg-emerald-600' : 'bg-rose-600')}>
            {fixed ? <DrawCheck className="size-4" /> : <X className="size-4" aria-hidden="true" />}
          </span>
          <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
            <span className="block font-semibold" dir="auto"><RichInline text={q.prompt} /></span>
            {fixed && <span className="block text-sm text-muted">{tr.fixed}</span>}
          </span>
          <ChevronDown className="size-4 shrink-0 text-muted transition-transform group-open:rotate-180" aria-hidden="true" />
        </summary>
        <div className="space-y-2 pb-5 ps-10 [overflow-wrap:anywhere]">
          {given && !fixed && <p><span className="font-semibold">{tr.yours}: </span><bdi><RichInline text={given} /></bdi></p>}
          <p><span className="font-semibold">{t.quiz.answerWas}: </span><bdi><RichInline text={answer} /></bdi></p>
          <Rich text={q.explanation} className="text-muted" />
          {source}
        </div>
      </details>
    </li>
  );
};

interface RoundProps extends Pick<Props, 'questions' | 'topicId' | 'context' | 'onPractice' | 'alone' | 'source' | 'onLeave'> {
  /** Shown over the questions, e.g. "Second try". */
  label?: string;
  onQuestion?: (index: number, correct: boolean, given: string) => void;
  onDone: (answers: Answer[]) => void;
}

/** The questions, one after the other. */
const Round = ({ questions: given, label, alone, topicId, context, onPractice, source, onQuestion, onDone, onLeave }: RoundProps) => {
  const { t, locale } = useI18n();
  const tx = DOCK_TEXTS[locale];
  // The answers stand in another order each time, so a second round tests the idea and not the place. Same questions, same order while playing.
  const questions = useMemo(() => given.map((q) => mixAnswers(q)), [given.map((q) => q.prompt).join('\n')]);
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<Answer[]>([]);
  const heading = useRef<HTMLHeadingElement>(null);
  // A second try starts from a button that is gone now.
  useEffect(() => { if (label) heading.current?.focus(); }, []);

  const next = () => {
    if (index + 1 < questions.length) {
      setIndex(index + 1);
      requestAnimationFrame(() => heading.current?.focus());
    } else onDone(results);
  };

  // Every answer was kept as it was given; only the place in this round is lost.
  const leave = async () => { if (!results.length || await askConfirm({ message: tx.leaveAsk, action: 'leave' })) onLeave(); };

  const question = questions[index];
  if (!question) return null;

  return (
    <section data-round className="mx-auto max-w-[47.5rem]">
      {/* The way out and how far you are stay in sight, whatever the page scrolls to. Wave (30) goes under it. */}
      <div data-round-top className="sticky top-0 z-[31] -mx-4 -mt-2 flex min-h-11 items-center gap-3 bg-ground px-4 pt-2 sm:-mx-6 sm:px-6">
        <button type="button" onClick={leave} aria-label={tx.leave} title={tx.leave} className="press -ms-2 flex size-11 shrink-0 items-center justify-center rounded-xl hover:bg-fg/8"><X className="size-6" weight="bold" aria-hidden="true" /></button>
        <Steps answers={results} of={questions.length} at={index} />
        <SoundToggle />
      </div>
      <h2 ref={heading} tabIndex={-1} className="mt-1 scroll-mt-16 text-[0.9375rem] font-semibold tabular-nums text-muted outline-none">{label && <span className="me-2 text-fg">{label}</span>}{t.quiz.progress(index + 1, questions.length)}</h2>
      {/* Room between the bar and the card is Wave's: he looks over the card's edge. */}
      <div className="pt-3">
      <QuestionCard
        key={index}
        question={question}
        topicId={topicId}
        context={context}
        source={source?.(question)}
        alone={alone}
        seen={!!label}
        main
        row={rowBefore(results.slice(0, index))}
        onAnswered={(ok, said) => {
          if (results.length <= index) { onQuestion?.(index, ok, said); play(ok ? 'right' : 'wrong'); }
          setResults((r) => (r.length > index ? r : [...r, { ok, given: said }]));
        }}
        onPractice={onPractice}
        next={{ label: index + 1 < questions.length ? t.quiz.next : t.quiz.finish, go: next }}
      />
      </div>
    </section>
  );
};
