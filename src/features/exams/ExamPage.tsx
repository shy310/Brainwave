import { NotThere } from '@/ui/NotThere';
import { sayDay } from '@/lib/day';
import { Fragment, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { ChevronDown, ClipboardList, Layers, Pencil, RotateCcw, Trash2 } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import { Alert } from '@/ui/Alert';
import { Button } from '@/ui/Button';
import { DrawCheck } from '@/ui/Feedback';
import { askConfirm } from '@/ui/Confirm';
import { heroAction } from '@/ui/PageHeader';
import { Loading } from '@/ui/WaveLoader';
import { BackLink } from '@/features/learn/CoursePage';
import { InLectureById } from '@/features/lectures/InLecture';
import { QuizRunner } from '@/features/learn/QuizRunner';
import { localDay } from '@shared/activity';
import { FULL_DAY, type Exam, type Learned, type PlanTask } from '@shared/exam';
import type { Question } from '@shared/learn';
import { useFailed } from '@/lib/useFailed';
import { NoConnection } from '@/ui/NoConnection';
import { examRepo } from './examRepo';
import { ExamSheet } from './ExamSheet';
import { ReadinessRing } from './ReadinessRing';
import { askedStore, practiceExam, practicePool, standings, type Asked } from './practice';
import { NotSaved } from '@/features/lectures/unsaved';
import { StandingList } from './StandingList';
import { planFor, useExamStatus } from './useExamData';
import { recordQuizAnswer } from '@/features/weak/mistakeRepo';
import { ExamPredictor } from './ExamPredictor';
import { mockMinutes, type Prediction } from '@shared/examPredict';

const SHOWN_DAYS = 7;

/** One exam: the countdown, how ready you are, today's tasks, the plan, and practice exams. */
export default function ExamPage() {
  const { id = '' } = useParams();
  const { t, locale } = useI18n();
  const te = t.exams;
  const navigate = useNavigate();
  const [exam, setExam] = useState<Exam | null | undefined>(undefined);
  const { failed, failOr, attempt, retry } = useFailed();
  const [editing, setEditing] = useState(false);
  const [practice, setPractice] = useState<Question[] | null>(null);
  /** Which lecture each question under way comes from. */
  const [lectureOf, setLectureOf] = useState<Map<Question, string>>(new Map());
  const [asked, setAsked] = useState<Asked[]>(() => askedStore.of(id));
  /** The practice under way is the predicted mock exam (timed). */
  const [mock, setMock] = useState(false);
  /** The mock exam's clock runs until its last question is answered. */
  const [timing, setTiming] = useState(false);
  const [round, setRound] = useState(0);
  const [allDays, setAllDays] = useState(false);
  const [showBefore, setShowBefore] = useState(false);
  /** Changes the server refused: they stay on the page, and the next one takes them along. */
  const [unsaved, setUnsaved] = useState<Partial<Omit<Exam, 'id'>> | null>(null);
  useEffect(() => { examRepo.get(id).then(setExam).catch(failOr(() => setExam(null))); }, [id, attempt, failOr]);
  const status = useExamStatus(exam);

  const today = localDay();
  // With a prediction, the lectures behind the likely topics come first in the plan.
  const { ids, learned, days: plan } = useMemo(() => (exam && status ? planFor(exam, status.lectures, status.states, status.title, today, asked) : { ids: [], learned: {} as Learned, days: [] }), [exam, status, today, asked]);
  const byId = useMemo(() => new Map(status?.lectures.map((l) => [l.id, l]) ?? []), [status]);

  if (failed) return <NoConnection onRetry={retry} />;
  if (exam === undefined || (exam && !status)) return <Loading label={t.common.loading} />;
  if (!exam || !status) return <NotThere message={t.exams.notFound} to="/exams" label={t.exams.title} />;

  const fmt = (d: string) => sayDay(d, locale);
  const startPractice = () => {
    setMock(false);
    const next = practiceExam(practicePool(status.lectures, status.title, t.game.from), asked);
    setLectureOf(new Map(next.map((p) => [p.question, p.lectureId])));
    setPractice(next.map((p) => p.question));
    setRound((r) => r + 1);
  };
  const startMock = (p: Prediction) => {
    setMock(true);
    setTiming(true);
    setLectureOf(new Map());
    setPractice(p.questions);
    setRound((r) => r + 1);
  };
  /** Kept on this device until the server has it (outbox). */
  const save = (patch: Partial<Omit<Exam, 'id'>>) => {
    const all = { ...unsaved, ...patch };
    examRepo.update(exam.id, all).then(() => setUnsaved(null), (err) => { console.warn('The server refused this change', err); setUnsaved(all); });
  };
  const notSaved = unsaved && <NotSaved onAgain={() => save({})} />;
  const savePrediction = (prediction: Prediction) => {
    setExam({ ...exam, prediction });
    save({ prediction });
  };
  const tick = (lectureId: string) => {
    const next = { ...exam.learned, [lectureId]: learned[lectureId] ? '' : today };
    setExam({ ...exam, learned: next });
    save({ learned: next });
  };
  const finished = (score: number) => {
    setTiming(false); // a second try isn't part of the exam
    const next = { bestScore: Math.max(score, exam.bestScore ?? 0), attempts: exam.attempts + 1 };
    setExam({ ...exam, ...next });
    save(next);
  };
  const remove = async () => {
    if (!(await askConfirm({ message: te.confirmDelete, action: 'delete' }))) return;
    await examRepo.remove(exam.id);
    askedStore.forget(exam.id);
    navigate('/exams', { replace: true });
  };
  const canPractice = practicePool(status.lectures, status.title, t.game.from).length > 0;
  const answered = (q: Question, ok: boolean, given: string) => {
    const lectureId = lectureOf.get(q);
    // The predicted exam's questions belong to no single lecture.
    if (lectureId) setAsked(askedStore.add(exam.id, { question: q, lectureId }, ok));
    void recordQuizAnswer(q, lectureId ?? null, ok, given);
  };
  const rows = standings(status.lectures.map((l) => l.id), asked);
  /** Says something only when there are lectures to choose between. */
  const standing = rows.length > 1 && rows[0].asked > 0 && <StandingList rows={rows} title={(lid) => status.title(byId.get(lid)!)} />;

  const taskRow = (task: PlanTask) => {
    const row = 'press flex min-h-14 items-center gap-3 py-2 text-start hover:bg-surface-2';
    const icon = 'flex w-10 shrink-0 text-link';
    if (task.kind === 'learn') {
      return (
        <>{task.lectureIds.map((lid) => byId.get(lid) && (
          <LectureTick key={lid} id={lid} title={status.title(byId.get(lid)!)} done={Boolean(learned[lid])} byCards={Boolean(learned[lid]) && exam.learned?.[lid] === undefined} onTick={() => tick(lid)} />
        ))}</>
      );
    }
    if (task.kind === 'again') {
      return (
        <>{task.lectureIds.map((lid) => byId.get(lid) && (
          <Link key={lid} to={`/lectures/${lid}`} className={row}>
            <span className={icon}><RotateCcw className="size-6" aria-hidden="true" /></span>
            <span className="min-w-0 flex-1 font-semibold [overflow-wrap:anywhere]" dir="auto">{te.onceMore(status.title(byId.get(lid)!))}</span>
          </Link>
        ))}</>
      );
    }
    if (task.kind === 'review') {
      return (
        <Link to="/lectures/review" className={row}>
          <span className={icon}><Layers className="size-6" aria-hidden="true" /></span>
          <span className="flex-1 font-semibold">{te.review}</span>
        </Link>
      );
    }
    return (
      <button type="button" onClick={startPractice} disabled={!canPractice} className={cn(row, 'w-full disabled:opacity-50')}>
        <span className={icon}><ClipboardList className="size-6" aria-hidden="true" /></span>
        <span className="flex-1 font-semibold">{te.practice}</span>
      </button>
    );
  };

  if (practice) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <button type="button" onClick={() => setPractice(null)} className="press -ms-2 inline-flex min-h-11 items-center rounded-xl px-2 font-medium text-muted hover:text-fg"><span aria-hidden="true" className="me-2">‹</span>{te.back}</button>
        <h1 className="text-title font-extrabold tracking-tight">{mock ? te.predict.mockTitle : te.practiceTitle} · <span dir="auto">{exam.title}</span></h1>
        {notSaved}
        {mock && timing && <MockTimer key={round} minutes={mockMinutes(practice)} />}
        <QuizRunner key={round} inPage doneTitle={te.practiceDone} onLeave={() => setPractice(null)} questions={practice} onFinish={finished} alone={mock}
          source={(q) => { const from = lectureOf.get(practice.find((p) => p.prompt === q.prompt) ?? q); return from ? <InLectureById question={q} id={from} /> : null; }}
          onQuestion={answered} summary={mock ? undefined : standing}
          resultActions={(_, left) => <>
            <Button variant={left ? 'secondary' : 'primary'} onClick={mock && exam.prediction ? () => startMock(exam.prediction!) : startPractice}>{te.again}</Button>
            <Button variant="secondary" onClick={() => setPractice(null)}>{te.back}</Button>
          </>} />
      </div>
    );
  }

  const before = ids.filter((lid) => learned[lid] && learned[lid] !== today);
  const count = ids.filter((lid) => learned[lid]).length;
  const share = plan[0]?.tasks.find((x) => x.kind === 'learn');
  const shown = allDays ? plan : plan.slice(0, SHOWN_DAYS);
  return (
    <div className="stagger mx-auto max-w-3xl space-y-8">
      {/* What can be done with it stands across from the way back, so the name has the whole line. */}
      <header>
        <div className="flex items-center justify-between gap-2">
          <BackLink to="/exams" label={te.title} />
          <div className="-me-2 flex shrink-0 items-center">
            <Button variant="ghost" size="icon" aria-label={te.edit} title={te.edit} onClick={() => setEditing(true)}><Pencil className="size-5" aria-hidden="true" /></Button>
            <Button variant="ghost" size="icon" aria-label={te.delete} title={te.delete} onClick={() => void remove()}><Trash2 className="size-5" aria-hidden="true" /></Button>
          </div>
        </div>
        <h1 className="mt-1 text-title font-extrabold tracking-tight" dir="auto">{exam.title}</h1>
        <p className="mt-1 text-muted">{fmt(exam.date)} · {te.lectures(status.lectures.length)}</p>
      </header>
      {notSaved}

      {/* How long is left, how ready you are, and the one thing to do about it. */}
      <section aria-label={te.readiness} className="rounded-[var(--radius-card)] bg-navy p-4 text-white short:p-4 sm:p-6">
        {/* On a phone: how ready beside how long is left, then the words, then the button, each on a whole line. */}
        <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 short:gap-3 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:gap-x-6 sm:gap-y-1">
          <span className="rounded-full sm:row-span-2 bg-white p-2 text-brand-950 dark:bg-brand-900 dark:text-white"><ReadinessRing value={status.ready} size={96} label={te.ready(status.ready)} /></span>
          <p className="text-[2rem] font-extrabold leading-none tracking-tight text-accent-400 sm:self-end sm:text-[2.6rem]">{status.days < 0 ? te.done : te.inDays(status.days)}</p>
          <div className="space-y-1 max-sm:col-span-2 sm:col-start-2 sm:self-start">
            <p className="text-on-navy"><span className="font-semibold text-white">{te.readiness}<span className="short:hidden">:</span></span> <span className="short:hidden">{te.readinessHint}</span></p>
            {exam.attempts > 0 && <p className="font-semibold">{te.best(exam.bestScore ?? 0)} · {te.attempts(exam.attempts)}</p>}
          </div>
          {status.days >= 0 && (
            <button type="button" onClick={startPractice} disabled={!canPractice} className={cn(heroAction('exams'), 'px-6 disabled:opacity-50 max-sm:col-span-2 sm:col-start-3 sm:row-span-2 sm:row-start-1')}>{te.start}</button>
          )}
        </div>
      </section>

      {!canPractice && <Alert>{te.noQuestions}</Alert>}

      {standing}

      {status.days >= 0 && (
        <ExamPredictor examTitle={exam.title} prediction={exam.prediction} lectures={status.lectures} title={status.title}
          onSave={savePrediction} onStart={startMock} />
      )}
      {status.days === 0 && <Alert tone="success">{te.goodLuck}</Alert>}
      {status.days < 0 && <Alert>{te.over}</Alert>}

      {plan.length > 0 && (
        <section aria-labelledby="exam-plan" className="space-y-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-x-4">
              <h2 id="exam-plan" className="text-xl font-extrabold leading-tight tracking-tight">{te.plan}</h2>
              {before.length ? (
                <button type="button" aria-expanded={showBefore} onClick={() => setShowBefore((x) => !x)}
                  className="-my-2 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-link hover:underline ">
                  {te.progress(count, ids.length)}<ChevronDown className={cn('size-4 transition-transform duration-200 motion-reduce:transition-none', showBefore && 'rotate-180')} aria-hidden="true" />
                </button>
              ) : ids.length > 0 && <span className="text-sm text-muted">{te.progress(count, ids.length)}</span>}
            </div>
            <p className="text-muted">{(share?.lectureIds.length ?? 0) >= FULL_DAY ? te.tight : te.moves}</p>
          </div>
          {showBefore && before.length > 0 && (
            <div className="animate-fade-in">
              {before.map((lid) => <LectureTick key={lid} id={lid} title={status.title(byId.get(lid)!)} done byCards={exam.learned?.[lid] === undefined} onTick={() => tick(lid)} />)}
            </div>
          )}
          <ol className="space-y-6">
            {shown.map((d, i) => (
              <li key={d.date}>
                <p className={cn(' pb-1 text-lg font-extrabold', i !== 0 && 'text-muted')}>
                  {fmt(d.date)}
                </p>
                {/* Called, not mounted: a tick must not lose the keyboard's place when the plan changes. */}
                <div className="space-y-1">{d.tasks.map((task, k) => <Fragment key={`${task.kind}${k}`}>{taskRow(task)}</Fragment>)}</div>
                {i === 0 && share?.done && share.done.length === share.lectureIds.length && <p role="status" className="pt-2 font-semibold text-emerald-700 dark:text-emerald-300">{te.todayDone}</p>}
              </li>
            ))}
          </ol>
          {plan.length > SHOWN_DAYS && !allDays && (
            <Button variant="ghost" block onClick={() => setAllDays(true)}>{te.plan} · {plan.length}</Button>
          )}
        </section>
      )}

      <ExamSheet key={editing ? 'open' : 'closed'} open={editing} onClose={() => setEditing(false)} exam={exam} pool={status.pool} title={status.title}
        onSave={async (n) => { await examRepo.update(exam.id, n); setExam({ ...exam, ...n }); }} />
    </div>
  );
}

/** A lecture in the plan: open it, or tick it off. */
/** `byCards`: it ticked itself, because half of its flashcards were seen. Said, so it is no surprise. */
const LectureTick = ({ id, title, done, byCards, onTick }: { id: string; title: string; done: boolean; byCards: boolean; onTick: () => void }) => {
  const te = useI18n().t.exams;
  return (
    <div className="flex min-h-14 items-center">
      <button type="button" role="checkbox" aria-checked={done} aria-label={te.tick(title)} onClick={onTick} className="press flex h-12 w-[3.25rem] shrink-0 items-center rounded-xl">
        <span className={cn('flex size-6 items-center justify-center rounded-lg border-2', done ? 'border-accent-400 bg-accent-400 text-brand-950' : 'border-muted')} aria-hidden="true">
          {done && <DrawCheck className="size-4" />}
        </span>
      </button>
      <Link to={`/lectures/${id}`} className={cn('flex min-h-12 min-w-0 flex-1 flex-col justify-center py-2 pe-3 font-semibold [overflow-wrap:anywhere]', done && 'text-muted')}><span dir="auto">{te.learn(title)}</span>{byCards && <span className="text-sm font-normal text-muted">{te.byCards}</span>}</Link>
    </div>
  );
};

/** Time left in the mock exam; it turns amber near the end and says when time is up (you can still finish). */
const MockTimer = ({ minutes }: { minutes: number }) => {
  const { t } = useI18n();
  const [left, setLeft] = useState(minutes * 60);
  useEffect(() => {
    const id = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, []);
  const total = minutes * 60;
  const low = left <= total * 0.2;
  return (
    <div data-stay role="timer" aria-label={t.exams.predict.timeLeft} className="sticky top-2 z-10 space-y-1 rounded-xl border-2 border-line bg-surface px-4 py-2">
      <p className={cn('flex items-center justify-between text-sm font-medium tabular-nums', low ? 'text-amber-700 dark:text-amber-300' : 'text-muted')}>
        <span>{left ? t.exams.predict.timeLeft : t.exams.predict.timeUp}</span>
        <span aria-live={low ? 'polite' : 'off'}>{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</span>
      </p>
      <div className="h-2.5 overflow-hidden rounded bg-line" aria-hidden="true">
        <div className={cn('h-full rounded-full transition-[width] duration-1000 ease-linear', low ? 'bg-amber-500' : 'bg-brand-500')} style={{ width: `${(left / total) * 100}%` }} />
      </div>
    </div>
  );
};
