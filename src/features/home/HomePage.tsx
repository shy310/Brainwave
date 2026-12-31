import { Suspense, lazy, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useFailed } from '@/lib/useFailed';
import { NoConnection } from '@/ui/NoConnection';
import { RefreshCw } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { useFullPage } from '@/app/chrome';
import { storage } from '@/lib/storage';
import { cn } from '@/lib/cn';
import { useAuth } from '@/features/auth/AuthProvider';
import { WeekCard } from '@/features/stats/WeekCard';
import { UpNextBanner } from '@/features/schedule/UpNext';
import { activityRepo } from '@/features/stats/activity';
import { ExampleLectureButton } from '@/features/lectures/ExampleLecture';
import { lectureRepo, type LectureSummary } from '@/features/lectures/repo';
import { useDueCount } from '@/features/lectures/reviews';
import { lastOpened } from '@/features/lectures/lastOpened';
import { isYoung } from '@shared/grades';
import { localDay, type DayActivity } from '@shared/activity';
import { WARM_UP, warmUpToday } from './warmUp';
import { AddBox, Greeting } from './AddBand';
import { Break } from './Break';
import { GoOn } from './GoOn';
import { MyMaterial } from './MyMaterial';
import { TodayPath } from './TodayPath';

// Loaded apart: it needs the maths fonts, which the rest of Home doesn't.
const WarmUp = lazy(() => import('./WarmUp'));

/**
 * Home answers one question: what now? One big thing that is next, with a start button, and the box where new material
 * goes in beside it. Then everything the student has, three questions to warm up, the plan of the day, the week, and
 * games as a break.
 */
export default function HomePage() {
  const { t } = useI18n(), { profile } = useAuth(), fun = t.home.fun;
  useFullPage();
  const due = useDueCount();
  const [all, setAll] = useState<LectureSummary[] | null>(null);
  /** The lecture opened last; null when there is none. */
  const [last, setLast] = useState<LectureSummary | null>();
  const [days, setDays] = useState<DayActivity[] | null>(null);
  const { failed, fail, attempt, retry } = useFailed({ fresh: true });
  useEffect(() => { lectureRepo.list().then((l) => { setAll(l); setLast(lastOpened.of(l) ?? null); }).catch(fail); }, [attempt, fail]);
  useEffect(() => { activityRepo.list().then(setDays).catch(fail); }, [attempt, fail]);

  // A fact for the day (the same one all day), then a new one on each tap.
  const [fact, setFact] = useState(() => new Date().getDate() % fun.facts.length);
  /** Three questions first, once a day; then come the facts. */
  const [warm, setWarm] = useState(() => warmUpToday(localDay()).answered < WARM_UP);
  /** How many were right, just after the warm-up. */
  const [score, setScore] = useState<number | null>(null);
  const young = isYoung(profile?.grade);
  /** Nothing yet. While that isn't known, somebody who had nothing to go on with last time is taken for new. */
  const [none] = useState(() => !Number(storage.get('bw.goOnRows')));
  const first = all ? all.length === 0 : none && !failed;

  return (
    <div className="mx-auto max-w-[74rem] space-y-10 px-4 pb-16 pt-6 sm:space-y-12 sm:px-8 sm:pt-9 lg:px-11 low:pt-6">
      <div>
        <Greeting name={profile?.display_name ?? ''} />
        <div className="mt-5 space-y-4 empty:hidden sm:mt-7"><UpNextBanner />{failed && !(days && all) && <NoConnection onRetry={retry} />}</div>
        <section aria-labelledby="today-title" className={cn('mt-4 grid items-stretch gap-3 sm:gap-4', !(first && young) && 'lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]')}>
          <h2 id="today-title" className="sr-only">{t.home.today}</h2>
          {!first && last !== null && <GoOn last={last} due={due} />}
          <AddBox young={young} first={first} />
          {first && !young && (
            // Nothing to study yet: a ready-made lecture shows what comes out.
            <section aria-labelledby="first-title" className="flex flex-col items-start gap-1.5 rounded-[1.5rem] bg-tint-grape p-5 sm:p-7">
              <h3 id="first-title" className="text-xl font-extrabold leading-tight">{t.lectures.example.title}</h3>
              <p className="mb-4 text-fg/80">{t.lectures.example.body}</p>
              <div className="mt-auto"><ExampleLectureButton /></div>
            </section>
          )}
        </section>
      </div>
      {/* A young child without lectures isn't told that they are missing. */}
      {all && !(young && first) && <MyMaterial lectures={all} />}
      <div className="grid grid-cols-1 items-start gap-x-14 gap-y-10 lg:grid-cols-2">
        <div className="min-w-0 empty:hidden">
          {!first && warm && !(failed && !all) && (
            <Suspense fallback={<div className="h-56" />}>
              {all ? <WarmUp onDone={(right) => { setWarm(false); setScore(right); }} /> : <div className="h-56" />}
            </Suspense>
          )}
          {!(warm && !first) && !(first && !young) && (
            <div className="rounded-[1.25rem] bg-tint-mint p-5 sm:p-6">
              {score !== null && (
                <div role="status" className="mb-4">
                  <p className="text-xl font-extrabold leading-tight">{t.home.warm.score(score, WARM_UP)}</p>
                  {(due ?? 0) > 0 && <Link to="/lectures/review" className="inline-flex min-h-10 items-center font-semibold text-link hover:underline">{t.home.warm.more}</Link>}
                </div>
              )}
              <p className="text-[0.9375rem] text-fg/80">{score !== null ? t.home.warm.fact : fun.title}</p>
              <p key={fact} aria-live="polite" className="mt-0.5 text-[1.2rem] font-bold leading-snug animate-fade-in" dir="auto">{fun.facts[fact]}</p>
              <button type="button" onClick={() => setFact((f) => (f + 1) % fun.facts.length)} className="mt-1 inline-flex min-h-10 items-center gap-1.5 text-[0.9375rem] font-semibold text-link hover:underline"><RefreshCw className="size-4" aria-hidden="true" />{fun.another}</button>
            </div>
          )}
        </div>
        {days && all && <TodayPath days={days} due={due} latest={last ?? undefined} />}
      </div>
      {days && all && <WeekCard days={days} due={due} />}
      <Break />
    </div>
  );
}
