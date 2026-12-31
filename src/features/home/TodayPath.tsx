import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { BookOpen, CalendarClock, Check, Layers, Mic, NotebookText, Target, Timer, type IconType } from '@/ui/icons';
import { SET_SIZE, inSets } from '@shared/srs';
import { isYoung } from '@shared/grades';
import { useAuth } from '@/features/auth/AuthProvider';
import { cn } from '@/lib/cn';
import { useI18n } from '@/i18n';
import { Meter } from '@/ui/Meter';
import { TOOL_META } from '@/ui/tools';
import { DAILY_MINUTES, dailyGoals, localDay, type DayActivity } from '@shared/activity';
import type { LectureSummary } from '@/features/lectures/repo';
import { lectureTitle } from '@/features/lectures/title';
import { GO_ON_TEXTS, minutesLeft } from '@/features/media/goOnTexts';
import { useWeakSpots } from '@/features/weak/useWeakSpots';
import { planFor, useExamStatus } from '@/features/exams/useExamData';
import { useNextExam, useOpenMedia } from './goOn';
import { useProgress } from '@/features/learn/ProgressProvider';
import { topicStatus } from '@/features/learn/progress';
import type { Text } from '@shared/curriculum';

interface PathStep { key: string; to: string; icon: IconType; title: string; sub?: ReactNode; state: 'done' | 'now' | 'todo'; status: string }

/**
 * Today's path: the day's real study steps in order, from what you have.
 * Review the cards that are due, pick up your latest lecture, practise weak
 * spots, follow your exam plan, study for 10 minutes and add a lecture. Steps
 * you've finished today come first (they're behind you); the first one left is
 * "now". Nothing here is invented: a step only appears when its data exists.
 */
export const TodayPath = ({ days, due, latest }: { days: DayActivity[]; due: number | null; latest: LectureSummary | undefined }) => {
  const { t, locale } = useI18n();
  const td = t.home.daily;
  const { profile } = useAuth();
  const young = isYoung(profile?.grade);
  const today = days.find((d) => d.day === localDay());
  const { goals } = dailyGoals(today, due, !young);
  const done = (id: string) => goals.find((g) => g.id === id)?.done ?? false;

  const { data: weak } = useWeakSpots();
  const weakTotal = weak ? weak.mistakes.length + weak.cards.length : 0;
  const exam = useNextExam(31) ?? null;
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

  const open = useOpenMedia();

  type Draft = Omit<PathStep, 'state' | 'status'> & { done: boolean };
  const steps: Draft[] = [];
  const add = (s: Omit<Draft, 'done'>, isDone: boolean) => { steps.push({ ...s, done: isDone }); };

  // Not known: say nothing, rather than "all caught up".
  if (due !== null && (due > 0 || (today?.cards ?? 0) > 0)) {
    add({ key: 'review', to: '/lectures/review', icon: Layers,
      title: due > 0 ? t.home.hero.review(due) : td.review, sub: inSets(due) ? t.home.hero.reviewSets(Math.ceil(SET_SIZE / 4)) : due > 0 ? t.home.hero.reviewBody(Math.max(1, Math.ceil(due / 4))) : td.caughtUp }, due === 0);
  }
  if (latest) {
    add({ key: 'lecture-open', to: `/lectures/${latest.id}`, icon: NotebookText,
      title: lectureTitle(latest, t.lectures.untitled, locale), sub: t.home.hero.continueTitle }, false);
  }
  if (open) {
    const tool = open.kind === 'video' ? 'videos' : 'podcasts', tx = GO_ON_TEXTS[locale];
    add({ key: 'go-on', to: `/${tool}/${open.id}`, icon: TOOL_META[tool].icon,
      title: open.kind === 'video' ? tx.watch : tx.listen, sub: `${tx.left(minutesLeft(open.leftMs))} · ${open.title}` }, false);
  }
  if (weakTotal > 0) {
    add({ key: 'weak', to: '/practice', icon: Target, title: t.weak.home, sub: t.weak.count(weakTotal) }, false);
  }
  if (exam && status && status.days >= 0) {
    add({ key: 'exam', to: `/exams/${exam.id}`, icon: CalendarClock,
      title: t.exams.banner(exam.title, t.exams.inDays(status.days)), sub: goOver ? t.exams.learn(status.title(goOver)) : t.exams.plan }, false);
  }
  const minutes = Math.min(DAILY_MINUTES, today?.minutes ?? 0);
  add({ key: 'minutes', to: topic ? `/learn/topic/${topic.id}` : '/learn', icon: topic ? BookOpen : Timer,
    title: td.minutes(DAILY_MINUTES), sub: topic ? `${td.minutesSoFar(minutes, DAILY_MINUTES)} · ${topic.title[locale]}` : td.minutesSoFar(minutes, DAILY_MINUTES) }, done('minutes'));
  if (!young) add({ key: 'add-lecture', to: '/lectures/new', icon: Mic, title: td.lecture, sub: td.lectureHint }, done('lecture'));

  // Finished steps first, then the rest in order; the first one left is "now".
  const ordered = [...steps.filter((s) => s.done), ...steps.filter((s) => !s.done)];
  const firstLeft = ordered.findIndex((s) => !s.done);
  const path: PathStep[] = ordered.map(({ done: d, ...s }, i) => ({
    ...s, state: d ? 'done' : i === firstLeft ? 'now' : 'todo',
    status: d ? t.home.goalDone : i === firstLeft ? t.home.nextUp : t.home.goalTodo,
  }));

  const doneCount = path.filter((s) => s.state === 'done').length;

  return (
    <section aria-labelledby="path-title">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h2 id="path-title" className="text-[1.6rem] font-extrabold leading-tight tracking-tight">{t.home.plan}</h2>
        <p className="font-semibold text-muted tabular-nums">{firstLeft < 0 ? td.caughtUp : t.home.doneOf(doneCount, path.length)}</p>
      </div>
      <Meter value={doneCount / Math.max(1, path.length)} className="mt-3" />
      <ol className="mt-2">
        {path.map((s) => {
          const Icon = s.icon, finished = s.state === 'done';
          return (
            <li key={s.key} className="border-b-[1.5px] border-line">
              <Link to={s.to} className="group flex min-h-16 items-center gap-3.5 rounded-md py-2.5">
                <span aria-hidden="true" className={cn('flex size-9 shrink-0 items-center justify-center rounded-full',
                  finished ? 'bg-accent-400 text-brand-950' : s.state === 'now' ? 'bg-brand-600 text-white' : 'bg-surface-2 text-fg')}>
                  {finished ? <Check className="size-5" weight="bold" /> : <Icon className="size-5" weight={s.state === 'now' ? 'fill' : 'bold'} />}
                </span>
                <span className="min-w-0 flex-1 leading-snug">
                  <span className={cn('line-clamp-2 big:line-clamp-none [overflow-wrap:anywhere] font-semibold group-hover:text-link', finished && 'text-muted line-through')} dir="auto">{s.title}</span>
                  {s.sub && <span className="block truncate big:whitespace-normal text-[0.90625rem] text-muted" dir="auto">{s.sub}</span>}
                </span>
                {s.state === 'now' ? <span className="shrink-0 text-sm font-bold text-link big:sr-only">{s.status}</span> : <span className="sr-only">{s.status}</span>}
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
};
