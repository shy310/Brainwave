import { WaveHere } from '@/wave/Here';
import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { BookOpen, ChevronRight, RotateCcw } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { useHideTabBar } from '@/app/chrome';
import { cn } from '@/lib/cn';
import { play, touch } from '@/lib/sound';
import { useFailed } from '@/lib/useFailed';
import { Alert } from '@/ui/Alert';
import { Button } from '@/ui/Button';
import { linkButton } from '@/ui/linkButton';
import { NoConnection } from '@/ui/NoConnection';
import { NotThere } from '@/ui/NotThere';
import { Rich, RichInline } from '@/ui/Rich';
import { Loading } from '@/ui/WaveLoader';
import { groupsRepo } from '@/features/groups/groupsRepo';
import { lectureRepo, type StudyLecture } from '@/features/lectures/repo';
import { lectureTitle } from '@/features/lectures/title';
import { useKeepAwake } from '@/features/lectures/useKeepAwake';
import { useAuth } from '@/features/auth/AuthProvider';
import { track } from '@/features/stats/activity';
import { gradeBand } from '@shared/grades';
import type { Question } from '@shared/learn';
import { EASY_FINGER_QUESTIONS, FINGER_QUESTIONS } from './fingerQuestions';
import { FINGER_TEXTS, type FingerTexts } from './fingerTexts';
import { asQuestion, canPlay, fingerRound } from './fingers';
import { GameHead } from './GameHead';
import { showAfter } from './showAfter';
import { Mark, Onward } from './tripParts';

interface Source { questions: Question[]; title?: string; back: string }

/** Fingers up: everyone thinks alone, shows the number of an answer at the same moment, and those who differ talk it over. Nothing is saved: no names, no scores. */
export default function FingersPage() {
  const { t, locale } = useI18n();
  const { profile, user } = useAuth();
  const visitor = !user;
  const easy = !!profile && ['early', 'elementary'].includes(gradeBand(profile.grade));
  const tx = FINGER_TEXTS[locale];
  useHideTabBar();
  const [params] = useSearchParams();
  const lecture = params.get('lecture'), group = params.get('group'), share = params.get('share');
  const [source, setSource] = useState<Source | null | undefined>(undefined);
  const [lectures, setLectures] = useState<StudyLecture[]>([]);
  const [round, setRound] = useState(0);
  const { failed, failOr, attempt, retry } = useFailed();
  useEffect(() => {
    if (lecture) lectureRepo.get(lecture).then((l) => setSource(l?.quiz ? { questions: l.quiz.questions, title: lectureTitle(l, t.lectures.untitled, locale), back: `/lectures/${l.id}` } : null)).catch(failOr(() => setSource(null)));
    else if (group && share) groupsRepo.get(group).then((d) => { const s = d?.shares.find((x) => x.id === share); setSource(s?.quiz ? { questions: s.quiz.questions, title: s.title, back: `/groups/${group}/s/${share}` } : null); }).catch(failOr(() => setSource(null)));
    else {
      setSource({ questions: (easy ? EASY_FINGER_QUESTIONS : FINGER_QUESTIONS)[locale].map(asQuestion), back: '/play' });
      // The page works without them, so a failed request only leaves the list out. A visitor has none.
      if (!visitor) lectureRepo.studyMaterial('all').then((all) => setLectures(all.filter((l) => canPlay(l.quiz?.questions)).reverse().slice(0, 5))).catch(() => {});
    }
  }, [lecture, group, share, easy, locale, t, attempt, failOr, visitor]);

  if (failed) return <NoConnection onRetry={retry} />;
  if (source === undefined) return <Loading label={t.common.loading} />;
  if (!source) return <NotThere message={tx.missing} to="/play/fingers" label={t.game.fingers.name} />;
  return (
    <div className="mx-auto max-w-2xl space-y-4 short:space-y-2">
      <GameHead name={t.game.fingers.name} back={source.title ? { to: source.back, label: source.title } : undefined} />
      {fingerRound(source.questions).length === 0 ? <Alert>{tx.none}</Alert>
        : round === 0 ? (
          <Start tx={tx} title={source.title ?? tx.mixed} onStart={() => setRound(1)}>
            {lectures.length > 0 && (
              <section className="space-y-2">
                <h2 className="text-lg font-extrabold tracking-tight">{tx.fromLecture}</h2>
                <ul className="divide-y-[1.5px] divide-line border-t-2 border-fg">
                  {lectures.map((l) => (
                    <li key={l.id}>
                      <Link to={`/play/fingers?lecture=${l.id}`} className="flex min-h-14 items-center gap-3 px-4 py-2.5 font-medium hover:bg-surface-2">
                        <BookOpen className="size-5 shrink-0 text-link" aria-hidden="true" /><span className="min-w-0 flex-1 truncate" dir="auto">{lectureTitle(l, t.lectures.untitled, locale)}</span><ChevronRight className="size-4 shrink-0 text-muted rtl:rotate-180" aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </Start>
        ) : <Round key={`${round}${locale}`} source={source} tx={tx} onAgain={() => setRound(round + 1)} />}
    </div>
  );
}

const Start = ({ tx, title, onStart, children }: { tx: FingerTexts; title: string; onStart: () => void; children?: React.ReactNode }) => (
  <>
    <section className="space-y-4">
      <div>
        <p className="text-lg font-extrabold tracking-tight" dir="auto">{title}</p>
        <p className="text-muted">{tx.intro}</p>
      </div>
      <ol className="space-y-3">
        {tx.steps.map((s, i) => <li key={s} className="flex items-start gap-3"><Fingers n={i + 1} className="size-10 shrink-0" /><span className="min-w-0 pt-1.5">{s}</span></li>)}
      </ol>
      <Button size="lg" className="w-full" onClick={onStart}>{tx.start}</Button>
    </section>
    {children}
  </>
);

/** A raised hand with so many fingers up: the number and what to do in one. */
const Fingers = ({ n, className }: { n: number; className?: string }) => {
  // Index, middle, ring, little finger, and last the thumb: the way most people count on one hand here.
  const up = [n > 0, n > 1, n > 2, n > 3];
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <circle cx="24" cy="24" r="24" fill="#0b2559" />
      <g fill="none" stroke="#febf46" strokeWidth="5.4" strokeLinecap="round">
        {up.map((on, i) => <path key={i} d={`M${16.6 + i * 6.2} 28V${on ? [13.5, 10.5, 12.5, 17][i] : 24.5}`} />)}
        <path d={n > 4 ? 'M15.5 34L8.5 26.5' : 'M15 33.5L19 30.5'} />
      </g>
      <path d="M13.9 26h24.2v6.5a8 8 0 0 1-8 8h-7.4a8.8 8.8 0 0 1-8.8-8.8z" fill="#febf46" />
      {n < 5 && <path d="M15.6 32.4h7.4" stroke="#0b2559" strokeWidth="1.3" strokeLinecap="round" />}
    </svg>
  );
};

type Step = 'think' | 'count' | 'shown' | 'same' | 'talk' | 'over';
const Round = ({ source, tx, onAgain }: { source: Source; tx: FingerTexts; onAgain: () => void }) => {
  const [questions] = useState(() => fingerRound(source.questions));
  const [n, setN] = useState(0);
  const [told, setTold] = useState<{ right: boolean; talked: boolean }[]>([]);
  useKeepAwake(true);
  if (n < questions.length) return <Ask key={n} n={n} all={questions.length} q={questions[n]} tx={tx} onNext={(right, talked) => { setTold([...told, { right, talked }]); setN(n + 1); }} />;
  return <Done tx={tx} source={source} questions={questions} told={told} onAgain={onAgain} />;
};

const Ask = ({ n, all, q, tx, onNext }: { n: number; all: number; q: Question; tx: FingerTexts; onNext: (right: boolean, talked: boolean) => void }) => {
  const [step, setStep] = useState<Step>('think');
  const [count, setCount] = useState(3);
  const [talked, setTalked] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const head = useRef<HTMLHeadingElement>(null), list = useRef<HTMLOListElement>(null), next = useRef<HTMLButtonElement>(null), say = useRef<HTMLParagraphElement>(null);
  useEffect(() => { head.current?.focus({ preventScroll: true }); window.scrollTo({ top: 0 }); }, []);
  useEffect(() => {
    if (step !== 'count') return;
    play(count ? 'turn' : 'right'); touch(count ? 8 : 30);
    const id = setTimeout(() => (count ? setCount(count - 1) : setStep('shown')), count ? 800 : 1100);
    return () => clearTimeout(id);
  }, [step, count]);
  useEffect(() => {
    if (step === 'over') showAfter(list.current, next.current);
    if (step === 'shown' || step === 'same' || step === 'talk') say.current?.focus({ preventScroll: true });
  }, [step]);
  const picking = step === 'same' || step === 'talk', over = step === 'over', right = picked === q.correctIndex;
  const pick = (i: number) => { setPicked(i); setStep('over'); play(i === q.correctIndex ? 'right' : 'wrong'); };
  const why = picked !== null && !right ? q.whyNot?.[picked] : '';
  return (
    <section className="space-y-3">
      <div>
        <p className="text-sm text-muted">{tx.step(n + 1, all)}</p>
        <h2 ref={head} tabIndex={-1} className="text-pretty text-xl font-extrabold tracking-tight leading-snug outline-none sm:text-2xl" dir="auto"><RichInline text={q.prompt} /></h2>
      </div>
      <ol ref={list} className="space-y-2">
        {q.options.map((o, i) => {
          const good = over && i === q.correctIndex, bad = over && i === picked && !right;
          const body = <><Fingers n={i + 1} className="size-10 shrink-0" /><span className="w-4 shrink-0 text-center text-xl font-extrabold tracking-tight tabular-nums">{i + 1}<span className="sr-only">.</span></span><span className="min-w-0 flex-1" dir="auto"><RichInline text={o} /></span>{(good || bad) && <Mark ok={good} />}</>;
          const cls = cn('flex min-h-14 w-full items-center gap-3 rounded-xl border-2 bg-surface px-3 py-2 text-start text-lg font-medium leading-snug transition-colors', good ? 'border-emerald-600' : bad ? 'border-rose-600' : 'border-line');
          return <li key={i}>{picking ? <button type="button" className={cn(cls, 'hover:bg-surface-2')} onClick={() => pick(i)}>{body}</button> : <div className={cls}>{body}</div>}</li>;
        })}
      </ol>
      <div className={cn('space-y-3', step === 'count' && 'rounded-[var(--radius-card)] bg-navy p-5 text-white')}>
        {step === 'think' && (
          <>
            <div><p className="text-lg font-extrabold tracking-tight">{tx.alone}</p><p className="text-muted">{tx.aloneHow}</p></div>
            <Button size="lg" className="w-full" onClick={() => setStep('count')}>{tx.ready}</Button>
          </>
        )}
        {step === 'count' && <p role="status" className="flex h-24 items-center justify-center text-6xl font-extrabold tracking-tight tabular-nums"><span key={count} className="animate-digit">{count || tx.show}</span></p>}
        {step === 'shown' && (
          <>
            <p ref={say} tabIndex={-1} className="text-lg font-extrabold tracking-tight outline-none">{tx.show}</p>
            <div className="grid grid-cols-2 gap-2">
              <Button size="lg" variant="secondary" onClick={() => setStep('same')}>{tx.same}</Button>
              <Button size="lg" variant="secondary" onClick={() => { setTalked(true); setStep('talk'); }}>{tx.differ}</Button>
            </div>
          </>
        )}
        {step === 'same' && <p ref={say} tabIndex={-1} className="text-lg font-extrabold tracking-tight outline-none">{tx.sameWhich}</p>}
        {step === 'talk' && <><p ref={say} tabIndex={-1} className="text-lg font-extrabold tracking-tight outline-none">{tx.talk}</p><p>{tx.tips[n % tx.tips.length]}</p><p className="text-muted">{tx.together}</p></>}
        {over && (
          <>
            <div role="status" className="space-y-1.5">
              <p className="text-lg font-extrabold tracking-tight">{right ? tx.right : tx.wrong}</p>
              {why && <Rich text={why} />}
              <Rich text={q.explanation} />
            </div>
            <Button ref={next} size="lg" className="w-full" onClick={() => onNext(right, talked)}>{n + 1 === all ? tx.result : tx.next}<Onward /></Button>
          </>
        )}
      </div>
    </section>
  );
};

const Done = ({ tx, source, questions, told, onAgain }: { tx: FingerTexts; source: Source; questions: Question[]; told: { right: boolean; talked: boolean }[]; onAgain: () => void }) => {
  const head = useRef<HTMLHeadingElement>(null);
  useEffect(() => { play('done'); track({ quizzes: 1 }); head.current?.focus({ preventScroll: true }); window.scrollTo({ top: 0 }); }, []);
  const agreed = told.filter((x) => x.right && !x.talked).length, found = told.filter((x) => x.right && x.talked).length, missed = questions.filter((_, i) => !told[i].right);
  return (
    <section className="animate-fade-in space-y-4">
      <div className="space-y-5 rounded-[1.25rem] border-2 border-line p-5 sm:p-7">
        <WaveHere />
        <div>
          <h2 ref={head} tabIndex={-1} className="text-[1.6rem] font-extrabold leading-tight tracking-tight outline-none">{tx.title(found)}</h2>
          <p className="mt-1">{tx.agreed(agreed)}</p>
          <p>{tx.found(found)}</p>
        </div>
        <div className="flex max-w-md flex-col gap-2">
          <Button size="lg" icon={<RotateCcw className="size-4" />} onClick={onAgain}>{tx.again}</Button>
          <Link to={source.back} className={cn(linkButton, 'text-link hover:bg-surface-2 ')}><span className="truncate" dir="auto">{source.title ?? tx.back}</span></Link>
        </div>
      </div>
      {missed.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-lg font-extrabold tracking-tight">{tx.missed}</h3>
          {missed.map((q) => (
            <div key={q.prompt} className="space-y-1 border-t-[1.5px] border-line pt-3" dir="auto">
              <p className="font-medium"><RichInline text={q.prompt} /></p>
              <p className="flex items-center gap-2"><Mark ok /><RichInline text={q.options[q.correctIndex]} /></p>
              <Rich text={q.explanation} className="text-muted" />
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
