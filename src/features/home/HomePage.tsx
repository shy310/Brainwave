import { Suspense, lazy, useEffect, useState } from 'react';
import { useFailed } from '@/lib/useFailed';
import { NoConnection } from '@/ui/NoConnection';
import { Link } from 'react-router';
import { Dice, Flame, Layers, Timer, type IconType } from '@/ui/icons';
import { cn } from '@/lib/cn';
import { useI18n } from '@/i18n';
import { ExampleLectureButton } from '@/features/lectures/ExampleLecture';
import { useAuth } from '@/features/auth/AuthProvider';
import { WaveScene } from '@/ui/Mascot';
import { LiveWave, type Expression } from '@/ui/LiveWave';
import { useWaveWork } from '@/lib/jobs';
import { WARM_UP, warmUpToday } from './warmUp';
import { TodayCard } from './TodayCard';
import { TodayPath } from './TodayPath';
import { ToolGrid } from './ToolGrid';
import { WeekCard } from '@/features/stats/WeekCard';
import { UpNextBanner } from '@/features/schedule/UpNext';
import { activityRepo } from '@/features/stats/activity';
import { lectureRepo, type LectureSummary } from '@/features/lectures/repo';
import { useDueCount } from '@/features/lectures/reviews';
import { lectureTitle } from '@/features/lectures/title';
import { LectureThumb } from '@/features/lectures/LectureThumb';
import { dateLocale } from '@shared/locales';
import { DAILY_MINUTES, localDay, streaks, type DayActivity } from '@shared/activity';
import type { ReactNode } from 'react';

// Loaded apart: it needs the maths fonts, which the rest of Home doesn't.
const WarmUp = lazy(() => import('./WarmUp'));

/** One of today's numbers: a coloured bubble with a two-tone icon and a short phrase. */
const Stat = ({ icon: Icon, tone, children }: { icon: IconType; tone: string; children: ReactNode }) => (
  <li className={`flex items-center gap-2 rounded-full py-2 ps-2.5 pe-4 ${tone}`}>
    <Icon className="size-5 shrink-0" weight="duotone" aria-hidden="true" />
    <span className="text-sm font-bold">{children}</span>
  </li>
);

/** The moods you can give Wave on Home. */
const MOOD_FACES = ['happy', 'laughing', 'love', 'starry', 'surprised', 'sleepy'] as const satisfies readonly Expression[];

/**
 * Home is for fun first: Wave's stage (hello, a fun fact, Wave in whatever mood
 * you pick), then the playground of things to make and play, and below it the
 * study side (today's numbers, today's plan, your week, your latest lectures).
 */
export default function HomePage() {
  const { t, locale } = useI18n();
  const { profile } = useAuth();
  const due = useDueCount();
  const lateNight = new Date().getHours() < 5;
  const [recent, setRecent] = useState<LectureSummary[] | null>(null);
  const [days, setDays] = useState<DayActivity[] | null>(null);
  const { failed, fail, attempt, retry } = useFailed();
  useEffect(() => { lectureRepo.list().then((l) => setRecent(l.slice(0, 6))).catch(fail); }, [attempt, fail]);
  useEffect(() => { activityRepo.list().then(setDays).catch(fail); }, [attempt, fail]);
  const minutes = Math.min(DAILY_MINUTES, days?.find((d) => d.day === localDay())?.minutes ?? 0);
  const streak = days ? streaks(days, localDay()).current : 0;

  const fun = t.home.fun;
  // A fact to start the day (the same one all day), then a new one on each tap.
  const [fact, setFact] = useState(() => new Date().getDate() % fun.facts.length);
  const [face, setFace] = useState<Expression>(lateNight ? 'sleepy' : 'happy');
  /** Wave asks three questions first, once a day; then come the facts. */
  const [warm, setWarm] = useState(() => warmUpToday(localDay()).answered < WARM_UP);
  /** How many were right, just after the warm-up. */
  const [score, setScore] = useState<number | null>(null);
  const work = useWaveWork();
  /** A student without lectures: Wave offers one to try, which shows what BrainWave does. Facts come after that. */
  const first = recent?.length === 0;

  return (
    <div className="stagger space-y-10">
      {/* Wave's stage: hello, a fun fact in a speech bubble, and Wave, whose mood you can pick. */}
      <section aria-labelledby="hello" className="relative overflow-hidden rounded-[2.5rem] bg-surface p-5 text-fg shadow-[var(--shadow-lift)] sm:p-8">
        <span aria-hidden="true" className="pointer-events-none absolute -start-16 -top-20 size-64 rounded-full bg-brand-500/8" />
        <span aria-hidden="true" className="pointer-events-none absolute -bottom-24 end-10 size-72 rounded-full bg-brand-500/12" />
        <span aria-hidden="true" className="pointer-events-none absolute end-[42%] top-8 size-4 rounded-full bg-accent-400 max-sm:hidden" />
        <span aria-hidden="true" className="pointer-events-none absolute end-8 top-10 size-2.5 rounded-full bg-brand-600" />
        <div className="relative grid items-center gap-5 sm:grid-cols-[minmax(0,1fr)_auto]">
          <div className="min-w-0 space-y-4">
            <h1 id="hello" className="text-4xl font-extrabold leading-[1.02] sm:text-6xl" dir="auto">{t.home.greeting(profile?.display_name ?? '')}</h1>
            <div className="relative max-w-md rounded-[1.75rem] rounded-ee-md bg-surface-2 p-4 text-fg sm:p-5 rtl:rounded-ee-[1.75rem] rtl:rounded-es-md">
              {first ? (
                <section aria-labelledby="first-title" className="animate-fade-up">
                  <h2 id="first-title" className="font-display text-lg font-bold leading-snug sm:text-xl">{t.lectures.example.title}</h2>
                  <p className="mb-3 mt-1 text-sm text-muted">{t.lectures.example.body}</p>
                  <ExampleLectureButton variant="primary" />
                </section>
              ) : warm && !failed ? (
                <Suspense fallback={<div className="h-56" />}>
                  {recent ? <WarmUp onFace={setFace} onDone={(right) => { setWarm(false); setScore(right); if (right !== null) setFace(right === WARM_UP ? 'love' : 'happy'); }} /> : <div className="h-56" />}
                </Suspense>
              ) : <>
              {score !== null && (
                <div role="status" className="mb-3 border-b border-line pb-3 animate-fade-up">
                  <p className="font-display text-lg font-bold leading-snug sm:text-xl">{t.home.warm.score(score, WARM_UP)}</p>
                  {due > 0 && <Link to="/lectures/review" className="mt-1 inline-flex min-h-8 items-center text-sm font-semibold text-brand-700 hover:underline dark:text-brand-300">{t.home.warm.more}</Link>}
                </div>
              )}
              <p className="text-sm font-bold text-brand-600 dark:text-brand-300">{score !== null ? t.home.warm.fact : fun.title}</p>
              <p key={fact} aria-live="polite" className="mt-1 font-display text-lg font-bold leading-snug animate-fade-up sm:text-xl" dir="auto">{fun.facts[fact]}</p>
              <button type="button" onClick={() => { setFact((f) => (f + 1) % fun.facts.length); setFace('surprised'); }}
                className="mt-3 inline-flex h-10 items-center gap-1.5 rounded-full bg-brand-600 px-4 text-sm font-bold text-white shadow-[0_3px_0_var(--color-brand-800)] transition-transform duration-150 active:translate-y-0.5 active:shadow-none">
                <Dice className="size-5" weight="fill" aria-hidden="true" />{fun.another}
              </button>
              </>}
            </div>
          </div>
          <div className="relative mx-auto flex flex-col items-center max-sm:-order-1 max-sm:-mb-2">
            <LiveWave expression={face} doing={work} follow interactive size={132} className="mascot-live relative z-10 sm:size-56" />
            {/* The spot Wave stands on. */}
            <span aria-hidden="true" className="-mt-4 h-5 w-24 rounded-[50%] bg-brand-500/15 sm:-mt-6 sm:h-7 sm:w-40" />
          </div>
        </div>
        <div role="group" aria-label={fun.mood} className="relative mt-5 flex flex-wrap items-center gap-1 sm:gap-2">
          <span className="me-1 text-sm font-bold max-sm:w-full">{fun.mood}</span>
          {MOOD_FACES.map((m) => (
            <button key={m} type="button" aria-pressed={face === m} aria-label={fun.moods[m]} title={fun.moods[m]} onClick={() => setFace(m)}
              className={cn('flex size-11 items-center justify-center rounded-full transition-[transform,background-color] duration-200 ease-[var(--ease-spring)] active:scale-90',
                face === m ? 'scale-110 bg-surface ring-4 ring-brand-600' : 'bg-surface-2 hover:bg-brand-500/15')}>
              <LiveWave expression={m} size={30} animate={false} />
            </button>
          ))}
        </div>
      </section>
      <UpNextBanner />

      <ToolGrid />

      {/* The study side, for when you want it: today's numbers, the plan, your week and your latest lectures. */}
      <div className="space-y-5">
        {failed && !(days && recent) && <NoConnection onRetry={retry} />}
        {days && <ul className="flex flex-wrap gap-2">
          <Stat icon={Flame} tone="bg-accent-400 text-brand-950">{streak ? t.week.streak(streak) : t.week.noStreak}</Stat>
          <Stat icon={Timer} tone="bg-brand-600 text-white">{t.home.daily.minutesSoFar(minutes, DAILY_MINUTES)}</Stat>
          <Stat icon={Layers} tone="bg-surface text-fg ring-1 ring-line shadow-[var(--shadow-soft)]">{due > 0 ? t.home.daily.reviewDue(due) : t.home.daily.caughtUp}</Stat>
        </ul>}
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] xl:items-start">
          <div className="min-w-0">
            {days && recent && <TodayPath days={days} due={due} latest={recent[0]} showWave={false} />}
          </div>
        {/* The side column: your streak and goals, your week, your latest lectures. */}
        <aside className="min-w-0 space-y-6">
          {days && <TodayCard days={days} due={due} />}
          <section aria-labelledby="recent-title" className="space-y-3">
            <div className="flex items-baseline justify-between gap-3">
              <h2 id="recent-title" className="font-display text-xl font-bold">{t.home.recent}</h2>
              {!!recent?.length && <Link to="/lectures" className="text-sm font-semibold text-brand-700 hover:underline dark:text-brand-300">{t.home.seeAll}</Link>}
            </div>
            {recent && !recent.length && (
              <div className="flex items-center gap-4 rounded-[var(--radius-card)] bg-surface p-4 ring-1 ring-line/70">
                <WaveScene scene="read" size={84} className="-my-2" />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{t.home.noRecent}</p>
                  <p className="text-sm text-muted">{t.home.noRecentBody}</p>
                </div>
              </div>
            )}
            {!!recent?.length && (
              <ul className="space-y-2">
                {recent.slice(0, 5).map((l) => (
                  <li key={l.id}>
                    <Link to={`/lectures/${l.id}`} className="group flex items-center gap-3 rounded-[1.25rem] bg-surface px-3 py-2.5 ring-1 ring-line/70 transition-[transform,box-shadow] duration-200 ease-[var(--ease-out)] hover:shadow-[var(--shadow-soft)] active:scale-[0.98]">
                      <LectureThumb source={l.source} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold" dir="auto">{lectureTitle(l, t.lectures.untitled, locale)}</span>
                        <span className="block text-xs text-muted">
                          {new Date(l.created_at).toLocaleDateString(dateLocale(locale), { day: 'numeric', month: 'short' })}
                          {l.duration_sec > 0 && ` · ${t.lectures.minutes(Math.max(1, Math.round(l.duration_sec / 60)))}`}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <WeekCard bare />
        </aside>
        </div>
      </div>
    </div>
  );
}
