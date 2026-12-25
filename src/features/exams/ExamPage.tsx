import { NotThere } from '@/ui/NotThere';
import { Fragment, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { Check, ChevronDown, ClipboardList, Layers, Pencil, Trash2 } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import { Alert } from '@/ui/Alert';
import { Button } from '@/ui/Button';
import { askConfirm } from '@/ui/Confirm';
import { heroAction } from '@/ui/PageHeader';
import { WaveLine, Loading } from '@/ui/Wave';
import { BackLink } from '@/features/learn/CoursePage';
import { InLectureById } from '@/features/lectures/InLecture';
import { QuizRunner } from '@/features/learn/QuizRunner';
import { localDay } from '@shared/activity';
import { dateLocale } from '@shared/locales';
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
  const { ids, learned, days: plan } = useMemo(() => (exam && status ? planFor(exam, status.lectures, status.states, status.title, today) : { ids: [], learned: {} as Learned, days: [] }), [exam, status, today]);
  const byId = useMemo(() => new Map(status?.lectures.map((l) => [l.id, l]) ?? []), [status]);

  if (failed) return <NoConnection onRetry={retry} />;
  if (exam === undefined || (exam && !status)) return <Loading label={t.common.loading} />;
  if (!exam || !status) return <NotThere message={t.exams.notFound} to="/exams" label={t.exams.title} />;

  const fmt = (d: string, long = false) => new Date(`${d}T12:00:00`).toLocaleDateString(dateLocale(locale),
    long ? { weekday: 'long', day: 'numeric', month: 'long' } : { weekday: 'short', day: 'numeric', month: 'short' });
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
    const row = 'pressable flex min-h-12 items-center gap-3 rounded-xl px-3 py-2 text-start hover:bg-surface-2';
    const icon = 'flex size-8 shrink-0 items-center justify-center rounded-[10px]';
    if (task.kind === 'learn') {
      return (
        <>{task.lectureIds.map((lid) => byId.get(lid) && (
          <LectureTick key={lid} id={lid} title={status.title(byId.get(lid)!)} done={Boolean(learned[lid])} onTick={() => tick(lid)} />
        ))}</>
      );
    }
    if (task.kind === 'review') {
      return (
        <Link to="/lectures/review" className={row}>
          <span className={cn(icon, 'bg-sky-500/12 text-sky-700 dark:text-sky-300')}><Layers className="size-4" aria-hidden="true" /></span>
          <span className="flex-1 text-sm font-medium">{te.review}</span>
        </Link>
      );
    }
    return (
      <button type="button" onClick={startPractice} disabled={!canPractice} className={cn(row, 'w-full disabled:opacity-50')}>
        <span className={cn(icon, 'bg-accent-400/20 text-accent-600 dark:text-accent-300')}><ClipboardList className="size-4" aria-hidden="true" /></span>
        <span className="flex-1 text-sm font-medium">{te.practice}</span>
      </button>
    );
  };

  if (practice) {
    return (
      <div className="mx-auto max-w-2xl space-y-5">
        <button type="button" onClick={() => setPractice(null)} className="text-sm font-medium text-muted hover:text-fg">‹ {te.back}</button>
        <h1 className="text-2xl font-bold">{mock ? te.predict.mockTitle : te.practiceTitle} · <span dir="auto">{exam.title}</span></h1>
        {notSaved}
        {mock && timing && <MockTimer key={round} minutes={mockMinutes(practice)} />}
        <QuizRunner key={round} questions={practice} onFinish={finished} alone={mock}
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
    <div className="stagger mx-auto max-w-2xl space-y-6 short:space-y-4">
      <BackLink to="/exams" label={te.title} />
      {notSaved}
      <header className="flex flex-wrap items-start gap-3">
        <div className="min-w-0 flex-1 basis-40">
          <h1 className="text-3xl font-bold" dir="auto">{exam.title}</h1>
          <p className="mt-1 text-muted">{fmt(exam.date, true)} · {te.lectures(status.lectures.length)}</p>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="secondary" size="sm" icon={<Pencil className="size-4" />} onClick={() => setEditing(true)}>{te.edit}</Button>
          <Button variant="ghost" size="icon" aria-label={te.delete} onClick={() => void remove()}><Trash2 className="size-4" aria-hidden="true" /></Button>
        </div>
      </header>

      {/* The countdown on the exam's sunshine field: how long is left, how ready you are, and practice. */}
      <section aria-label={te.readiness} className="relative overflow-hidden rounded-[var(--radius-card)] bg-[linear-gradient(135deg,#febf46,#f9aa1e)] p-5 text-brand-950 shadow-[var(--shadow-lift)] short:p-4 sm:p-6">
        <div className="pointer-events-none absolute -end-6 top-3 w-56 text-brand-600 opacity-25" aria-hidden="true"><WaveLine width={224} waves={3} amp={8} stroke={4} /></div>
        <div className="relative flex flex-col items-center gap-5 text-center short:grid short:grid-cols-[auto_1fr] short:gap-3 short:text-start sm:flex-row sm:text-start">
          <span className="rounded-full bg-white p-1.5 shadow-[var(--shadow-soft)]"><ReadinessRing value={status.ready} size={96} label={te.ready(status.ready)} /></span>
          <div className="min-w-0 flex-1 space-y-1">
            <p className="font-display text-4xl font-extrabold leading-none tracking-tight short:text-3xl">{status.days < 0 ? te.done : te.inDays(status.days)}</p>
            <p className="text-sm"><span className="font-semibold">{te.readiness}<span className="short:hidden">:</span></span> <span className="short:hidden">{te.readinessHint}</span></p>
            {exam.attempts > 0 && <p className="text-sm font-medium">{te.best(exam.bestScore ?? 0)} · {te.attempts(exam.attempts)}</p>}
          </div>
          {status.days >= 0 && (
            <button type="button" onClick={startPractice} disabled={!canPractice} className={cn(heroAction('exams'), 'h-12 px-6 text-base disabled:opacity-50 short:col-span-2')}>{te.start}</button>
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
          <div className="space-y-1 px-1">
            <div className="flex flex-wrap items-center justify-between gap-x-4">
              <h2 id="exam-plan" className="text-sm font-semibold text-muted">{te.plan}</h2>
              {before.length ? (
                <button type="button" aria-expanded={showBefore} onClick={() => setShowBefore((x) => !x)}
                  className="-my-2 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-brand-700 hover:underline dark:text-brand-300">
                  {te.progress(count, ids.length)}<ChevronDown className={cn('size-4 transition-transform duration-200 motion-reduce:transition-none', showBefore && 'rotate-180')} aria-hidden="true" />
                </button>
              ) : ids.length > 0 && <span className="text-sm text-muted">{te.progress(count, ids.length)}</span>}
            </div>
            <p className="text-sm text-muted">{(share?.lectureIds.length ?? 0) >= FULL_DAY ? te.tight : te.moves}</p>
          </div>
          {showBefore && before.length > 0 && (
            <div className="space-y-0.5 rounded-[var(--radius-card)] border border-line bg-surface p-2 animate-tab-in">
              {before.map((lid) => <LectureTick key={lid} id={lid} title={status.title(byId.get(lid)!)} done onTick={() => tick(lid)} />)}
            </div>
          )}
          <ol className="space-y-3">
            {shown.map((d, i) => (
              <li key={d.date} className={cn('rounded-[var(--radius-card)] border bg-surface p-2 shadow-[var(--shadow-soft)]',
                i === 0 ? 'border-brand-300 ring-2 ring-brand-500/15 dark:border-brand-700' : 'border-line')}>
                <p className={cn('px-3 pb-1 pt-2 text-sm font-semibold', i === 0 ? 'text-brand-700 dark:text-brand-300' : 'text-muted')}>
                  {i === 0 ? te.today : fmt(d.date)}
                </p>
                {/* Called, not mounted: a tick must not lose the keyboard's place when the plan changes. */}
                <div className="space-y-0.5">{d.tasks.map((task, k) => <Fragment key={`${task.kind}${k}`}>{taskRow(task)}</Fragment>)}</div>
                {i === 0 && share?.done && share.done.length === share.lectureIds.length && <p role="status" className="px-3 pb-2 pt-1 text-sm font-semibold text-emerald-700 dark:text-emerald-300">{te.todayDone}</p>}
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
const LectureTick = ({ id, title, done, onTick }: { id: string; title: string; done: boolean; onTick: () => void }) => {
  const te = useI18n().t.exams;
  return (
    <div className="flex min-h-12 items-center rounded-xl hover:bg-surface-2">
      <button type="button" role="checkbox" aria-checked={done} aria-label={te.tick(title)} onClick={onTick} className="pressable flex h-12 w-14 shrink-0 items-center justify-center rounded-xl">
        <span className={cn('flex size-6 items-center justify-center rounded-full border-2 transition-colors duration-150', done ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-brand-400 dark:border-brand-300')} aria-hidden="true">
          {done && <Check className="size-3.5" weight="bold" />}
        </span>
      </button>
      <Link to={`/lectures/${id}`} className={cn('flex min-h-12 min-w-0 flex-1 items-center py-2 pe-3 text-sm font-medium [overflow-wrap:anywhere]', done && 'text-muted')} dir="auto">{te.learn(title)}</Link>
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
    <div role="timer" aria-label={t.exams.predict.timeLeft} className="sticky top-16 z-10 space-y-1.5 rounded-xl border border-line bg-surface px-3 py-2">
      <p className={cn('flex items-center justify-between text-sm font-medium tabular-nums', low ? 'text-amber-700 dark:text-amber-300' : 'text-muted')}>
        <span>{left ? t.exams.predict.timeLeft : t.exams.predict.timeUp}</span>
        <span aria-live={low ? 'polite' : 'off'}>{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</span>
      </p>
      <div className="h-1.5 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
        <div className={cn('h-full rounded-full transition-[width] duration-1000 ease-linear', low ? 'bg-amber-500' : 'bg-brand-500')} style={{ width: `${(left / total) * 100}%` }} />
      </div>
    </div>
  );
};
