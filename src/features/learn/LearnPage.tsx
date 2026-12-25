import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { useAuth } from '@/features/auth/AuthProvider';
import { Card } from '@/ui/Card';
import { storage } from '@/lib/storage';
import { cn } from '@/lib/cn';
import { ToolHero } from '@/ui/PageHeader';
import { IconTile } from '@/ui/IconTile';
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
      <ToolHero tool="learn" title={t.learn.title} subtitle={t.learn.subtitle} />

      {recent.length > 0 && (
        <section aria-labelledby="continue" className="space-y-3">
          <h2 id="continue" className="text-lg font-semibold">{t.learn.continueTitle}</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {recent.map((p) => {
              const ref = findTopic(p.topic_id)!;
              return (
                <Link key={p.topic_id} to={`/learn/topic/${p.topic_id}`} className="group rounded-[var(--radius-card)]">
                  <Card className="lift flex items-center gap-3 p-4">
                    <IconTile icon={SUBJECT_META[ref.course.subject].icon} tint={SUBJECT_META[ref.course.subject].tint} size="sm" className="tool-tile-hover" />
                    <div className="min-w-0">
                      <p className="truncate font-medium">{ref.topic.title[locale]}</p>
                      <p className="truncate text-sm text-muted">{t.subjects[ref.course.subject]}</p>
                    </div>
                  </Card>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <section aria-labelledby="subjects" className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 id="subjects" className="shrink-0 text-lg font-semibold">{t.bands[band]}</h2>
          <div ref={levels} role="radiogroup" aria-label={t.learn.level} className="-mx-4 flex min-w-0 gap-1 overflow-x-auto px-4 pb-1 sm:mx-0 sm:rounded-full sm:bg-surface-2 sm:p-1">
            {BANDS.map((b) => (
              <button key={b} type="button" role="radio" aria-checked={band === b} onClick={() => setBand(b)}
                className={cn('h-9 shrink-0 rounded-full px-4 text-sm font-semibold transition-[background-color,color,box-shadow] duration-200',
                  band === b ? 'bg-brand-600 text-white shadow-[var(--shadow-soft)]' : 'bg-surface-2 text-muted hover:text-fg sm:bg-transparent')}>
                {t.bands[b]}
              </button>
            ))}
          </div>
        </div>

        {/* Each subject is a sticker in its own blue field with its scene popping out of the top; they sit a little
            tilted, like cards on a table, and straighten up when you point at one. */}
        <div className="grid grid-cols-1 gap-5 pt-2 sm:grid-cols-2 2xl:grid-cols-3">
          {coursesForBand(band).map((course, i) => {
            const topics = courseTopics(course);
            const done = topics.filter((tp) => topicStatus(progress[tp.id]) === 'mastered').length;
            const share = topics.length ? done / topics.length : 0;
            return (
              <Link key={course.id} to={`/learn/course/${course.id}`}
                className={cn('subject-card group relative flex min-h-[17rem] flex-col justify-end overflow-hidden rounded-[2rem] p-5 text-white shadow-[var(--shadow-lift)] active:scale-[0.97]',
                  SUBJECT_META[course.subject].field, i % 2 ? 'sm:rotate-[1.5deg]' : 'sm:-rotate-[1.5deg]')}>
                <span aria-hidden="true" className="pointer-events-none absolute -end-10 -top-10 size-44 rounded-full bg-white/12" />
                <SubjectArt subject={course.subject} band={course.band} className="pointer-events-none absolute inset-x-0 top-2 mx-auto h-32 w-full max-w-[230px] transition-transform duration-300 ease-[var(--ease-spring)] group-hover:-translate-y-1 group-hover:scale-105" />
                <div className="relative flex flex-col gap-2">
                  <div className="flex items-end justify-between gap-3">
                    {/* "Программирование" is one long word: a size smaller, so it isn't cut in two. */}
                    <h3 className={cn('font-display text-xl font-extrabold leading-none', /\S{14}/.test(t.subjects[course.subject]) ? 'min-[420px]:text-2xl' : 'min-[360px]:text-3xl')}>{t.subjects[course.subject]}</h3>
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white text-brand-950 transition-transform duration-200 max-[359px]:hidden group-hover:translate-x-1 rtl:group-hover:-translate-x-1" aria-hidden="true">
                      <ArrowRight className="size-5 rtl:rotate-180" weight="bold" />
                    </span>
                  </div>
                  <span className="-order-1 self-start inline-flex h-7 items-center rounded-full bg-black/15 px-3 text-xs font-bold">{t.learn.topics(topics.length)}</span>
                  <p className="flex items-center gap-2 text-sm font-semibold text-white/90">
                    {/* How much is mastered, as a little ring. */}
                    <svg viewBox="0 0 36 36" className="size-6 -rotate-90" aria-hidden="true">
                      <circle cx="18" cy="18" r="14" fill="none" stroke="currentColor" strokeOpacity="0.3" strokeWidth="5" />
                      <circle cx="18" cy="18" r="14" fill="none" stroke="#febf46" strokeWidth="5" strokeLinecap="round"
                        strokeDasharray={`${Math.max(0.001, share) * 88} 88`} />
                    </svg>
                    {t.learn.mastered(done, topics.length)}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
