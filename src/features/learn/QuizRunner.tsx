import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useI18n, useT } from '@/i18n';
import { cn } from '@/lib/cn';
import { play } from '@/lib/sound';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { ChevronDown, Repeat, X } from '@/ui/icons';
import { DrawCheck } from '@/ui/Feedback';
import { Rich, RichInline } from '@/ui/Rich';
import { Mascot, WaveScene } from '@/ui/Mascot';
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
}

/** One question's answer: what the student said and whether it was right. */
interface Answer { ok: boolean; given: string }

/** Plays a list of questions one at a time, shows the score, and lets the student try the missed ones again until they are right. */
export const QuizRunner = ({ questions, topicId, onFinish, onPractice, resultActions, verdict, summary, context, onQuestion, alone, source }: Props) => {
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
  useEffect(() => { if (finished && !playing) heading.current?.focus({ preventScroll: true }); }, [finished, playing]);

  if (playing) {
    return (
      <Round key={retried ? `again-${playing.join()}` : finished ? 'again' : 'first'} questions={playing.map((i) => questions[i])} alone={alone && !finished} label={finished ? tr.secondTry : undefined}
        topicId={topicId} context={context} onPractice={onPractice} source={source}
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
    );
  }
  if (!finished) return null;

  const missed = first.flatMap((a, i) => (a.ok ? [] : [i]));
  const left = missed.filter((i) => !later[i]?.ok);
  const score = percent(first);
  const mastered = score >= MASTERY_SCORE;
  const allFixed = missed.length > 0 && !left.length;
  return (
    <Card className="relative space-y-5 overflow-hidden p-6 text-center animate-fade-up sm:p-10">
      {/* One burst of confetti for a mastered quiz; a calm, encouraging Wave otherwise. */}
      {mastered && !retried && <Confetti />}
      {mastered || allFixed ? <WaveScene scene="win" size={176} className="mx-auto" /> : <Mascot mood="determined" size={132} className="mx-auto" />}
      <div>
        <h2 ref={heading} tabIndex={-1} className="text-2xl font-bold outline-none">{t.quiz.resultTitle}</h2>
        <p className="mx-auto mt-3 flex size-32 items-center justify-center rounded-full bg-accent-400 font-display text-5xl font-extrabold tabular-nums text-brand-950 shadow-[0_6px_0_var(--color-accent-600)]">{score}%</p>
        <p className="mt-1 text-muted">{t.quiz.score(first.length - missed.length, first.length)}</p>
      </div>
      <div className="mx-auto flex max-w-xs justify-center gap-1" aria-hidden="true">
        {first.map((a, i) => <span key={i} className={cn('h-3 flex-1 rounded-full', a.ok ? 'bg-emerald-400' : later[i]?.ok ? 'bg-accent-400' : 'bg-coral-400')} />)}
      </div>
      <p aria-live="polite">{!retried && verdict ? verdict : retried ? (allFixed ? tr.allFixed : tr.someFixed(retried.fixed, retried.of)) : mastered ? (topicId ? t.quiz.masteredMsg : missed.length ? tr.strong : tr.allRight) : tr.look}</p>
      {left.length > 0 && (
        <Button size="lg" icon={<Repeat className="size-5" />} onClick={() => setPlaying(left)}>{tr.again(left.length)}</Button>
      )}
      {summary}
      {missed.length > 0 && (
        <section aria-label={tr.missed} className="space-y-2 text-start">
          <h3 className="font-semibold">{tr.missed}</h3>
          <ul className="space-y-2">
            {missed.map((i) => <MissedQuestion key={i} question={questions[i]} given={(later[i] ?? first[i]).given} fixed={!!later[i]?.ok} source={source?.(questions[i])} />)}
          </ul>
        </section>
      )}
      {resultActions && <div className="flex flex-wrap justify-center gap-2">{typeof resultActions === 'function' ? resultActions(missed.length, left.length) : resultActions}</div>}
    </Card>
  );
};

const percent = (answers: Answer[]) => (answers.length ? Math.round((answers.filter((a) => a.ok).length / answers.length) * 100) : 0);

/** A question that was wrong, closed: open it to see what was said, what is right, and why. */
const MissedQuestion = ({ question: q, given, fixed, source }: { question: Question; given: string; fixed: boolean; source?: ReactNode }) => {
  const { t, locale } = useI18n();
  const tr = RETRY_TEXTS[locale];
  const answer = q.kind === 'choice' ? q.options[q.correctIndex] ?? q.answer : q.answer;
  return (
    <li>
      <details className="group rounded-2xl bg-surface-2">
        <summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 rounded-2xl px-3.5 py-3 [&::-webkit-details-marker]:hidden">
          <span className={cn('flex size-7 shrink-0 items-center justify-center rounded-full text-white', fixed ? 'bg-emerald-600' : 'bg-coral-600')}>
            {fixed ? <DrawCheck className="size-4" /> : <X className="size-4" aria-hidden="true" />}
          </span>
          <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
            <span className="block font-medium" dir="auto"><RichInline text={q.prompt} /></span>
            {fixed && <span className="block text-sm text-muted">{tr.fixed}</span>}
          </span>
          <ChevronDown className="size-4 shrink-0 text-muted transition-transform group-open:rotate-180" aria-hidden="true" />
        </summary>
        <div className="space-y-2 px-3.5 pb-4 text-sm [overflow-wrap:anywhere]">
          {given && !fixed && <p><span className="font-medium">{tr.yours}: </span><bdi><RichInline text={given} /></bdi></p>}
          <p><span className="font-medium">{t.quiz.answerWas}: </span><bdi><RichInline text={answer} /></bdi></p>
          <Rich text={q.explanation} className="text-muted" />
          {source}
        </div>
      </details>
    </li>
  );
};

interface RoundProps extends Pick<Props, 'questions' | 'topicId' | 'context' | 'onPractice' | 'alone' | 'source'> {
  /** Shown over the questions, e.g. "Second try". */
  label?: string;
  onQuestion?: (index: number, correct: boolean, given: string) => void;
  onDone: (answers: Answer[]) => void;
}

/** The questions, one after the other. */
const Round = ({ questions: given, label, alone, topicId, context, onPractice, source, onQuestion, onDone }: RoundProps) => {
  const t = useT();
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

  const question = questions[index];
  if (!question) return null;
  const answeredCurrent = results.length > index;

  return (
    <Card className="space-y-5 p-5 sm:p-7">
      <div className="flex items-center gap-3">
        <h2 ref={heading} tabIndex={-1} className="shrink-0 rounded-full bg-brand-600 px-3 py-1 text-sm font-bold tabular-nums text-white outline-none">{t.quiz.progress(index + 1, questions.length)}</h2>
        <div className="flex flex-1 gap-1.5" aria-hidden="true">
          {questions.map((_, i) => (
            <span key={i} className={cn('h-3 flex-1 rounded-full transition-colors duration-300',
              i < results.length ? (results[i].ok ? 'bg-emerald-400' : 'bg-coral-400') : i === index ? 'bg-brand-500' : 'bg-surface-2')} />
          ))}
        </div>
        <SoundToggle />
      </div>
      {label && <p className="text-sm font-semibold text-muted">{label}</p>}
      <QuestionCard
        key={index}
        question={question}
        topicId={topicId}
        context={context}
        source={source?.(question)}
        alone={alone}
        seen={!!label}
        main
        onAnswered={(ok, said) => {
          if (results.length <= index) { onQuestion?.(index, ok, said); play(ok ? 'right' : 'wrong'); }
          setResults((r) => (r.length > index ? r : [...r, { ok, given: said }]));
        }}
        onPractice={onPractice}
        footer={answeredCurrent && (
          <Button size="lg" block onClick={next}>{index + 1 < questions.length ? t.quiz.next : t.quiz.finish}</Button>
        )}
      />
    </Card>
  );
};

const CONFETTI = ['#0064e6', '#febf46', '#22c997', '#ff7468', '#8b5cf6', '#3d98ff'];
/** A single, short confetti burst (CSS only; nothing under reduced motion). */
const Confetti = () => (
  <div className="confetti pointer-events-none absolute inset-x-0 top-0 h-full" aria-hidden="true">
    {Array.from({ length: 28 }, (_, i) => (
      <span key={i} style={{
        insetInlineStart: `${(i * 37) % 100}%`, background: CONFETTI[i % CONFETTI.length],
        '--dx': `${((i * 53) % 80) - 40}px`, '--r': `${(i * 97) % 540}deg`, animationDelay: `${(i % 7) * 40}ms`,
      } as CSSProperties} />
    ))}
  </div>
);
