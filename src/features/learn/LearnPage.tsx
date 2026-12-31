import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router';
import { ChevronRight } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { useAuth } from '@/features/auth/AuthProvider';
import { Meter } from '@/ui/Meter';
import { storage } from '@/lib/storage';
import { cn } from '@/lib/cn';
import { ToolHero } from '@/ui/PageHeader';
import { BANDS, bandForGrade, courseTopics, coursesForBand, findTopic, isBand, type Band } from '@shared/curriculum';
import { SUBJECT_META } from './subjects';
import { useProgress } from './ProgressProvider';
import { topicStatus } from './progress';
import { SubjectArt } from './SubjectArt';

const BAND_KEY = 'bw.learnBand';

export default function LearnPage() {
  const { t, locale } = useI18n();
  const { profile } = useAuth();
  const { progress } = useProgress();
  const [band, setBandState] = useState<Band>(() => {
    const saved = storage.get(BAND_KEY);
    return isBand(saved) ? saved : bandForGrade(profile?.grade ?? '9');
  });
  const setBand = (b: Band) => { setBandState(b); storage.set(BAND_KEY, b); };

  // On a phone the levels scroll sideways: start with the student's own one in view.
  const levels = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const row = levels.current;
    const on = row?.querySelector<HTMLElement>('[aria-checked="true"]');
    if (row && on) row.scrollLeft += on.getBoundingClientRect().left + on.offsetWidth / 2 - (row.getBoundingClientRect().left + row.clientWidth / 2);
  }, [band]);

  const recent = useMemo(() => Object.values(progress)
    .filter((p) => topicStatus(p) === 'learning' && findTopic(p.topic_id))
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
    .slice(0, 3), [progress]);

  return (
    <div className="space-y-8">
      <ToolHero tool="learn" back={{ to: '/explore', label: t.nav.explore }} title={t.learn.title} subtitle={t.learn.subtitle} />

      {recent.length > 0 && (
        <section aria-labelledby="continue">
          <h2 id="continue" className="text-xl font-extrabold">{t.learn.continueTitle}</h2>
          <ul className="mt-2 border-t-[1.5px] border-line">
            {recent.map((p) => {
              const ref = findTopic(p.topic_id)!, Icon = SUBJECT_META[ref.course.subject].icon;
              return (
                <li key={p.topic_id} className="border-b-[1.5px] border-line">
                  <Link to={`/learn/topic/${p.topic_id}`} className="group flex min-h-16 items-center gap-3.5 rounded-md py-2.5">
                    <span aria-hidden="true" className={cn('flex h-11 w-[3.65rem] shrink-0 items-center justify-center rounded-lg text-white', SUBJECT_META[ref.course.subject].field)}><Icon className="size-6" weight="fill" /></span>
                    <span className="min-w-0 flex-1 leading-snug"><span className="block truncate font-semibold group-hover:text-link">{ref.topic.title[locale]}</span><span className="block truncate text-[0.90625rem] text-muted">{t.subjects[ref.course.subject]}</span></span>
                    <ChevronRight className="size-5 shrink-0 text-muted rtl:rotate-180" aria-hidden="true" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section aria-labelledby="subjects" className="space-y-5">
        <h2 id="subjects" className="sr-only">{t.bands[band]}</h2>
        <div ref={levels} role="radiogroup" aria-label={t.learn.level} className="-mx-4 flex min-w-0 gap-6 overflow-x-auto border-b-[1.5px] border-line px-4 sm:mx-0 sm:px-0">
          {BANDS.map((b) => (
            <button key={b} type="button" role="radio" aria-checked={band === b} onClick={() => setBand(b)}
              className={cn('-mb-[1.5px] h-12 shrink-0 border-b-[3px] text-[1.0625rem] font-semibold focus-visible:-outline-offset-2', band === b ? 'border-fg' : 'border-transparent text-muted hover:text-fg')}>
              {t.bands[b]}
            </button>
          ))}
        </div>

        <ul className="grid grid-cols-1 gap-x-6 gap-y-7 min-[21.25rem]:grid-cols-2 max-sm:gap-x-4 xl:grid-cols-3">
          {coursesForBand(band).map((course) => {
            const topics = courseTopics(course);
            const done = topics.filter((tp) => topicStatus(progress[tp.id]) === 'mastered').length;
            return (
              <li key={course.id}>
                <Link to={`/learn/course/${course.id}`} className="group block rounded-[var(--radius-card)] focus-visible:outline-offset-4">
                  <span className={cn('flex h-28 items-center justify-center overflow-hidden rounded-[var(--radius-card)] sm:h-44', SUBJECT_META[course.subject].field)}>
                    <SubjectArt subject={course.subject} band={course.band} className="h-24 w-full max-w-[210px] sm:h-36 sm:max-w-[250px]" />
                  </span>
                  <h3 className="mt-3 text-xl font-extrabold leading-tight group-hover:text-link">{t.subjects[course.subject]}</h3>
                  <span className="mt-0.5 block text-[0.9375rem] text-muted">{done ? t.learn.mastered(done, topics.length) : t.learn.topics(topics.length)}</span>
                  {done > 0 && <Meter value={done / topics.length} className="mt-2" />}
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
