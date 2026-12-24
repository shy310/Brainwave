import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { Link } from 'react-router';
import { ArrowRight, BookOpen, CalendarClock, Check, Layers, Mic, NotebookText, Target, Timer } from '@/ui/icons';
import { SET_SIZE, inSets } from '@shared/srs';
import { isYoung } from '@shared/grades';
import { useAuth } from '@/features/auth/AuthProvider';
import { cn } from '@/lib/cn';
import { Mascot } from '@/ui/Mascot';
import { useI18n } from '@/i18n';
import type { PathStep } from '@/ui/StudyPath';
import { TOOL_META } from '@/ui/tools';
import { DAILY_MINUTES, dailyGoals, localDay, type DayActivity } from '@shared/activity';
import { nextExam, type Exam } from '@shared/exam';
import type { LectureSummary } from '@/features/lectures/repo';
import { lectureTitle } from '@/features/lectures/title';
import { went } from '@/features/media/place';
import { GO_ON_TEXTS, minutesLeft } from '@/features/media/goOnTexts';
import { useWeakSpots } from '@/features/weak/useWeakSpots';
import { examRepo } from '@/features/exams/examRepo';
import { planFor, useExamStatus } from '@/features/exams/useExamData';
import { useProgress } from '@/features/learn/ProgressProvider';
import { topicStatus } from '@/features/learn/progress';
import type { Text } from '@shared/curriculum';

/**
 * Today's path: the day's real study steps in order, from what you have.
 * Review the cards that are due, pick up your latest lecture, practise weak
 * spots, follow your exam plan, study for 10 minutes and add a lecture. Steps
 * you've finished today come first (they're behind you); the first one left is
 * "now". Nothing here is invented: a step only appears when its data exists.
 */
export const TodayPath = ({ days, due, latest, showWave = true }: { days: DayActivity[]; due: number | null; latest: LectureSummary | undefined; showWave?: boolean }) => {
  const { t, locale } = useI18n();
  const td = t.home.daily;
  const { profile } = useAuth();
  const young = isYoung(profile?.grade);
  const today = days.find((d) => d.day === localDay());
  const { goals } = dailyGoals(today, due, !young);
  const done = (id: string) => goals.find((g) => g.id === id)?.done ?? false;

  const { data: weak } = useWeakSpots();
  const weakTotal = weak ? weak.mistakes.length + weak.cards.length : 0;
  const [exam, setExam] = useState<Exam | null>(null);
  useEffect(() => {
    examRepo.list().then((all) => {
      const e = nextExam(all, localDay());
      setExam(e && Date.parse(e.date) - Date.parse(localDay()) <= 31 * 86_400_000 ? e : null);
    }).catch(() => setExam(null));
  }, []);
  const status = useExamStatus(exam);
  // Today's first lecture in the exam's plan that isn't ticked off yet.
  const goOver = useMemo(() => {
    if (!exam || !status || status.days <= 0) return undefined;
    const task = planFor(exam, status.lectures, status.states, status.title).days[0]?.tasks.find((x) => x.kind === 'learn');
    const next = task?.lectureIds.find((id) => !task.done?.includes(id));
    return status.lectures.find((l) => l.id === next);
  }, [exam, status]);
  const { progress } = useProgress();
  // The curriculum is heavy, so it's only fetched when there is a topic in progress to name.
  const [topic, setTopic] = useState<{ id: string; title: Text } | null>(null);
  useEffect(() => {
    const learning = Object.values(progress).filter((p) => topicStatus(p) === 'learning')
      .sort((a, b) => b.updated_at.localeCompare(a.updated_at));
    if (!learning.length) { setTopic(null); return; }
    let on = true;
    import('@shared/curriculum').then(({ findTopic }) => {
      if (on) setTopic(learning.map((p) => findTopic(p.topic_id)?.topic).find((x) => !!x) ?? null);
    }).catch(() => { /* the step still works without the topic's name */ });
    return () => { on = false; };
  }, [progress]);

  // A video or podcast that was stopped halfway in the last days.
  const [open, setOpen] = useState<{ kind: 'video' | 'podcast'; id: string; title: string; leftMs: number } | null>(null);
  useEffect(() => {
    const found = went.open()[0];
    if (!found || Date.now() - found.went.when > 5 * 86_400_000) return;
    let on = true;
    import('@/features/media/repo').then(({ mediaRepo }) => mediaRepo.list(found.went.kind)).then((all) => {
      const m = all.find((x) => x.id === found.id);
      if (on && m) setOpen({ kind: m.kind, id: m.id, title: m.title, leftMs: found.went.leftMs });
    }).catch(() => { /* one step less */ });
    return () => { on = false; };
  }, []);

  type Draft = Omit<PathStep, 'state' | 'status'> & { done: boolean };
  const steps: Draft[] = [];
  const add = (s: Omit<Draft, 'done'>, isDone: boolean) => { steps.push({ ...s, done: isDone }); };

  // Not known: say nothing, rather than "all caught up".
  if (due !== null && (due > 0 || (today?.cards ?? 0) > 0)) {
    add({ key: 'review', to: '/lectures/review', icon: Layers, tint: TOOL_META.review.tile,
      title: due > 0 ? t.home.hero.review(due) : td.review, sub: inSets(due) ? t.home.hero.reviewSets(Math.ceil(SET_SIZE / 4)) : due > 0 ? t.home.hero.reviewBody(Math.max(1, Math.ceil(due / 4))) : td.caughtUp }, due === 0);
  }
  if (latest) {
    add({ key: 'lecture-open', to: `/lectures/${latest.id}`, icon: NotebookText, tint: TOOL_META.lectures.tile,
      title: lectureTitle(latest, t.lectures.untitled, locale), sub: t.home.hero.continueTitle }, false);
  }
  if (open) {
    const tool = open.kind === 'video' ? 'videos' : 'podcasts', tx = GO_ON_TEXTS[locale];
    add({ key: 'go-on', to: `/${tool}/${open.id}`, icon: TOOL_META[tool].icon, tint: TOOL_META[tool].tile,
      title: open.kind === 'video' ? tx.watch : tx.listen, sub: `${tx.left(minutesLeft(open.leftMs))} · ${open.title}` }, false);
  }
  if (weakTotal > 0) {
    add({ key: 'weak', to: '/practice', icon: Target, tint: TOOL_META.practice.tile, title: t.weak.home, sub: t.weak.count(weakTotal) }, false);
  }
  if (exam && status && status.days >= 0) {
    add({ key: 'exam', to: `/exams/${exam.id}`, icon: CalendarClock, tint: TOOL_META.exams.tile,
      title: t.exams.banner(exam.title, t.exams.inDays(status.days)), sub: goOver ? t.exams.learn(status.title(goOver)) : t.exams.plan }, false);
  }
  const minutes = Math.min(DAILY_MINUTES, today?.minutes ?? 0);
  add({ key: 'minutes', to: topic ? `/learn/topic/${topic.id}` : '/learn', icon: topic ? BookOpen : Timer, tint: TOOL_META.learn.tile,
    title: td.minutes(DAILY_MINUTES), sub: topic ? `${td.minutesSoFar(minutes, DAILY_MINUTES)} · ${topic.title[locale]}` : td.minutesSoFar(minutes, DAILY_MINUTES) }, done('minutes'));
  if (!young) add({ key: 'add-lecture', to: '/lectures/new', icon: Mic, tint: TOOL_META.lectures.tile, title: td.lecture, sub: td.lectureHint }, done('lecture'));

  // Finished steps first, then the rest in order; the first one left is "now".
  const ordered = [...steps.filter((s) => s.done), ...steps.filter((s) => !s.done)];
  const firstLeft = ordered.findIndex((s) => !s.done);
  const path: PathStep[] = ordered.map(({ done: d, ...s }, i) => ({
    ...s, state: d ? 'done' : i === firstLeft ? 'now' : 'todo',
    status: d ? t.home.goalDone : i === firstLeft ? t.home.nextUp : t.home.goalTodo,
  }));

  const doneCount = path.filter((s) => s.state === 'done').length;
  const now = path[firstLeft];

  return (
    // The day's plan as one bold card: the steps as a checklist, how far along you are, and Start.
    <section aria-labelledby="path-title" className="relative overflow-hidden rounded-[2rem] bg-brand-900 p-5 text-white shadow-[var(--shadow-lift)] sm:p-7 dark:bg-brand-800">
      {showWave && (
        // A soft light halo behind Wave so the blue drop stands off the blue card.
        <span aria-hidden="true" className="pointer-events-none absolute -end-4 -top-4 size-28 rounded-full bg-white/20 sm:end-4 sm:top-1/2 sm:size-52 sm:-translate-y-1/2 lg:size-60" />
      )}
      {showWave && (
        <Mascot mood={firstLeft < 0 ? 'celebrating' : 'happy'} follow interactive size="100%"
          className="absolute -end-2 -top-2 !size-24 sm:end-6 sm:top-1/2 sm:!size-44 sm:-translate-y-1/2 lg:!size-52" />
      )}
      <div className={cn('relative space-y-4', showWave && 'sm:pe-52 lg:pe-60')}>
        <div className={cn(showWave && 'pe-20 sm:pe-0')}>
          <h2 id="path-title" className="font-display text-2xl font-extrabold leading-tight sm:text-3xl">{t.home.plan}</h2>
          <p className="mt-1 font-medium text-white/80">{firstLeft < 0 ? td.caughtUp : t.home.doneOf(doneCount, path.length)}</p>
        </div>
        <ol className="stagger -mx-2 space-y-0.5">
          {path.map((s) => {
            const Icon = s.icon;
            return (
              <li key={s.key}>
                <Link to={s.to} className="flex items-center gap-3 rounded-2xl px-2 py-2 transition-colors hover:bg-white/10 focus-visible:outline-white">
                  <span aria-hidden="true" className={cn('flex size-8 shrink-0 items-center justify-center rounded-full border-2',
                    s.state === 'done' ? 'border-accent-400 bg-accent-400 text-brand-950' : s.state === 'now' ? 'border-white bg-white text-brand-700' : 'border-white/40 text-white/80')}>
                    {s.state === 'done' ? <Check className="size-4" weight="bold" /> : <Icon className="size-4" weight="fill" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={cn('block truncate font-semibold', s.state === 'done' && 'text-white/70 line-through decoration-white/40')} dir="auto">{s.title}</span>
                    {s.sub && <span className="block truncate text-sm text-white/70" dir="auto">{s.sub}</span>}
                  </span>
                  {s.state === 'now'
                    ? <span className="shrink-0 rounded-full bg-accent-400 px-2.5 py-1 text-xs font-bold text-brand-950">{s.status}</span>
                    : <span className="sr-only">{s.status}</span>}
                </Link>
              </li>
            );
          })}
        </ol>
        <div className="flex flex-wrap items-center gap-4">
          <div className="h-2.5 min-w-32 flex-1 overflow-hidden rounded-full bg-white/20" aria-hidden="true">
            {/* Fills from empty on arrival. It scales, not widens, so it stays on the compositor; the ratio
                rides in a variable because an inline `scale` would beat the starting style. */}
            <div className="h-full origin-left rounded-full bg-accent-400 transition-[scale] duration-500 ease-[var(--ease-out)] [scale:var(--fill)_1] starting:scale-x-0 motion-reduce:transition-none rtl:origin-right"
              style={{ '--fill': doneCount / Math.max(1, path.length) } as CSSProperties} />
          </div>
          {now && (
            <Link to={now.to} className="btn-lip inline-flex items-center gap-2 rounded-full bg-accent-400 px-6 py-3 font-display text-lg font-bold text-brand-950 [--lip:var(--color-accent-600)] hover:bg-accent-300">
              {t.home.start}<ArrowRight className="size-5 rtl:-scale-x-100" weight="bold" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
};
