import { Suspense, lazy, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useFailed } from '@/lib/useFailed';
import { NoConnection } from '@/ui/NoConnection';
import { RefreshCw } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { useFullPage } from '@/app/chrome';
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
import { AddBand } from './AddBand';
import { Break } from './Break';
import { GoOn } from './GoOn';
import { MyMaterial } from './MyMaterial';
import { TodayPath } from './TodayPath';

// Loaded apart: it needs the maths fonts, which the rest of Home doesn't.
const WarmUp = lazy(() => import('./WarmUp'));

/**
 * Home, in the order a student needs it: put something in, what matters today, and everything they have.
 * Below that the whole plan of the day, the week, and games as a break.
 */
export default function HomePage() {
  const { t } = useI18n(), { profile } = useAuth(), fun = t.home.fun;
  useFullPage();
  const due = useDueCount();
  const [all, setAll] = useState<LectureSummary[] | null>(null);
  /** The lecture opened last; null when there is none. */
  const [last, setLast] = useState<LectureSummary | null>();
  const [days, setDays] = useState<DayActivity[] | null>(null);
  const { failed, fail, attempt, retry } = useFailed();
  useEffect(() => { lectureRepo.list().then((l) => { setAll(l); setLast(lastOpened.of(l) ?? null); }).catch(fail); }, [attempt, fail]);
  useEffect(() => { activityRepo.list().then(setDays).catch(fail); }, [attempt, fail]);

  // A fact for the day (the same one all day), then a new one on each tap.
  const [fact, setFact] = useState(() => new Date().getDate() % fun.facts.length);
  /** Three questions first, once a day; then come the facts. */
  const [warm, setWarm] = useState(() => warmUpToday(localDay()).answered < WARM_UP);
  /** How many were right, just after the warm-up. */
  const [score, setScore] = useState<number | null>(null);
  const first = all?.length === 0, young = isYoung(profile?.grade);

  return (
    <>
      <AddBand name={profile?.display_name ?? ''} young={young} first={!!first} />
      <div className="mx-auto max-w-[78rem] space-y-12 px-4 pt-6 sm:px-8 lg:px-11 lg:pt-8">
        <UpNextBanner />
        {failed && !(days && all) && <NoConnection onRetry={retry} />}
        <div className="grid gap-x-14 gap-y-10 lg:grid-cols-2">
          <section aria-labelledby="today-title" className="min-w-0 space-y-4">
            <h2 id="today-title" className="text-[1.6rem] font-extrabold leading-tight tracking-tight">{t.home.today}</h2>
            {last !== null && <GoOn last={last} due={due} />}
            {first && !young && (
              // Nothing to study yet: a ready-made lecture shows what comes out.
              <section aria-labelledby="first-title" className="border-t-[1.5px] border-line pt-4">
                <h3 id="first-title" className="text-xl font-extrabold leading-tight">{t.lectures.example.title}</h3>
                <p className="mb-4 mt-1 text-muted">{t.lectures.example.body}</p>
                <ExampleLectureButton />
              </section>
            )}
            {!first && warm && !failed && (
              <Suspense fallback={<div className="h-56" />}>
                {all ? <WarmUp onDone={(right) => { setWarm(false); setScore(right); }} /> : <div className="h-56" />}
              </Suspense>
            )}
            {!(warm && !first) && !(first && !young) && (
              <div>
                {score !== null && (
                  <div role="status" className="mb-4">
                    <p className="text-xl font-extrabold leading-tight">{t.home.warm.score(score, WARM_UP)}</p>
                    {(due ?? 0) > 0 && <Link to="/lectures/review" className="inline-flex min-h-10 items-center font-semibold text-link hover:underline">{t.home.warm.more}</Link>}
                  </div>
                )}
                <p className="text-[15px] text-muted">{score !== null ? t.home.warm.fact : fun.title}</p>
                <p key={fact} aria-live="polite" className="text-[17px] font-semibold leading-snug animate-fade-in" dir="auto">{fun.facts[fact]}</p>
                <button type="button" onClick={() => setFact((f) => (f + 1) % fun.facts.length)} className="inline-flex min-h-10 items-center gap-1.5 text-[15px] font-semibold text-link hover:underline"><RefreshCw className="size-4" aria-hidden="true" />{fun.another}</button>
              </div>
            )}
          </section>
          {/* A young child without lectures isn't told that they are missing. */}
          {all && !(young && first) && <MyMaterial lectures={all} />}
        </div>
        {days && all && (
          <div className="grid gap-x-14 gap-y-10 border-t-[1.5px] border-line pt-8 lg:grid-cols-2">
            <TodayPath days={days} due={due} latest={last ?? undefined} />
            <WeekCard days={days} due={due} />
          </div>
        )}
        <Break />
      </div>
    </>
  );
}
