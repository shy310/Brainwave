import { NotThere } from '@/ui/NotThere';
import { Link, useParams } from 'react-router';
import { useI18n } from '@/i18n';
import { courseTopics, findCourse } from '@shared/curriculum';
import { SUBJECT_META } from './subjects';
import { useProgress } from './ProgressProvider';
import { topicStatus } from './progress';
import { SubjectArt } from './SubjectArt';
import { cn } from '@/lib/cn';
import { BackLink } from '@/ui/PageHeader';
import { Meter } from '@/ui/Meter';
import { Check } from '@/ui/icons';

// The back link lives in the shared UI now; re-exported for the pages that import it from here.
export { BackLink };

export default function CoursePage() {
  const { courseId = '' } = useParams();
  const { t, locale } = useI18n();
  const { progress } = useProgress();
  const course = findCourse(courseId);
  if (!course) return <NotThere message={t.learn.courseNotFound} to="/learn" label={t.learn.backToLearn} />;
  const meta = SUBJECT_META[course.subject];
  // The one topic to do next: the first in the course that isn't mastered yet.
  const nowId = course.units.flatMap((u) => u.topics).find((tp) => topicStatus(progress[tp.id]) !== 'mastered')?.id;

  const topics = courseTopics(course), mastered = topics.filter((tp) => topicStatus(progress[tp.id]) === 'mastered').length;

  return (
    <div className="space-y-9">
      <BackLink to="/learn" label={t.learn.backToLearn} />
      <header className="flex flex-wrap items-center gap-x-7 gap-y-4">
        <span className={cn('flex h-28 w-44 shrink-0 items-center justify-center overflow-hidden rounded-[var(--radius-card)] sm:h-36 sm:w-60', meta.field)}><SubjectArt subject={course.subject} band={course.band} className="h-24 w-40 sm:h-32 sm:w-52" /></span>
        <div className="min-w-min flex-1 basis-52">
          <h1 className="text-[2rem] leading-[1.08] [overflow-wrap:break-word] sm:text-[2.6rem]">{t.subjects[course.subject]}</h1>
          <p className="mt-1 text-[1.0625rem] text-muted">{t.bands[course.band]} · {t.learn.mastered(mastered, topics.length)}</p>
          <Meter value={mastered / Math.max(1, topics.length)} className="mt-3 max-w-xs" />
        </div>
      </header>

      {course.units.map((unit, ui) => (
        <section key={unit.id} aria-labelledby={unit.id} className="max-w-3xl">
          <h2 id={unit.id} className="text-xl font-extrabold"><span className="sr-only">{t.learn.unit(ui + 1)} · </span>{unit.title[locale]}</h2>
          {/* The unit as one line to walk along: what is mastered is behind you, the first one left in the course is where you are. */}
          <ol aria-label={unit.title[locale]} className="mt-3">
            {unit.topics.map((topic, i) => {
              const status = topicStatus(progress[topic.id]), p = progress[topic.id];
              const done = status === 'mastered', now = topic.id === nowId, last = i === unit.topics.length - 1;
              return (
                <li key={topic.id} className="relative">
                  {!last && <span aria-hidden="true" className={cn('absolute bottom-0 start-[17px] top-10 w-[3px]', done ? 'bg-accent-400' : 'bg-line')} />}
                  <Link to={`/learn/topic/${topic.id}`} className="group flex gap-4 rounded-md pb-6 focus-visible:outline-offset-4">
                    <span aria-hidden="true" className={cn('relative flex size-9 shrink-0 items-center justify-center rounded-full font-bold', done ? 'bg-accent-400 text-brand-950' : now ? 'bg-brand-600 text-white' : status === 'learning' ? 'border-[3px] border-brand-600 bg-bg dark:border-brand-400' : 'border-[3px] border-line bg-bg text-muted')}>{done ? <Check className="size-5" weight="bold" /> : i + 1}</span>
                    <span className="min-w-0 flex-1 pt-1">
                      <span className="flex flex-wrap items-baseline justify-between gap-x-4"><span className="text-[1.0625rem] font-bold leading-snug group-hover:text-link">{topic.title[locale]}</span>
                        <span className={cn('text-sm font-semibold', now ? 'text-link' : 'text-muted', status === 'new' && !now && 'sr-only')}><span className="sr-only">, </span>{t.learn.status[status]}{p?.quiz_attempts ? ` · ${p.best_score}%` : ''}</span></span>
                      <span className="mt-0.5 block text-[0.9375rem] text-muted">{topic.description[locale]}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </div>
  );
}
