import { Suspense, lazy } from 'react';
import { Flame } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { useAuth } from '@/features/auth/AuthProvider';
import { cn } from '@/lib/cn';
import { isYoung } from '@shared/grades';
import { dailyGoals, lastWeek, localDay, streaks, type DayActivity } from '@shared/activity';
import { dateLocale } from '@shared/locales';

// Loaded apart: cards can hold formulas, and Home doesn't wait for the maths fonts.
const StuckNote = lazy(() => import('./StuckNote'));

/** The week: which days had studying and how long, the streak, today's goals, and what stayed in the student's head. */
export const WeekCard = ({ days, due }: { days: DayActivity[]; due: number | null }) => {
  const { t, locale } = useI18n(), { profile } = useAuth(), tw = t.week;
  const today = localDay();
  const { current, best } = streaks(days, today);
  const { week, total } = lastWeek(days, today);
  const { goals, done } = dailyGoals(days.find((d) => d.day === today), due, !isYoung(profile?.grade));
  const max = Math.max(30, ...week.map((d) => d.minutes));
  /** Arabic has no short names: whole words don't fit under a bar. */
  const name = (day: string, how: 'short' | 'long' | 'narrow') => new Date(`${day}T12:00:00`).toLocaleDateString(dateLocale(locale), { weekday: how });
  const studied = (d: DayActivity) => d.minutes >= 5 || d.cards > 0 || d.quizzes > 0 || d.lectures > 0;
  // Nothing studied this week yet: only the seven days, without an empty chart and four zeros.
  const empty = !current && !total.minutes && !total.cards && !total.quizzes && !total.lectures;

  return (
    <section aria-labelledby="week-title" className="space-y-5">
      <div>
        <h2 id="week-title" className="text-[1.6rem] font-extrabold leading-tight tracking-tight">{tw.title}</h2>
        <p className="mt-1 text-muted"><b className="font-semibold text-fg">{current ? tw.streak(current) : tw.noStreak}</b>{best > 1 && best > current && ` · ${tw.best(best)}`}</p>
      </div>
      <figure>
        {!empty && <figcaption className="mb-2 text-sm text-muted">{tw.chart}</figcaption>}
        {!empty && (
          <div className="flex h-28 items-end gap-2 border-b-[1.5px] border-line" aria-hidden="true">
            {week.map((d) => (
              <div key={d.day} className="group flex h-full flex-1 flex-col items-center justify-end">
                <span className={cn('mb-1 whitespace-nowrap text-xs font-semibold text-muted opacity-0 group-hover:opacity-100', d.day === today && d.minutes > 0 && 'text-fg opacity-100')}>{tw.min(d.minutes)}</span>
                <div className={cn('w-full max-w-9 rounded-t-md', d.minutes > 0 && (d.day === today ? 'bg-brand-600 dark:bg-brand-400' : 'bg-brand-300 dark:bg-brand-600'))} style={{ height: d.minutes ? `${Math.max(4, (d.minutes / max) * 78)}%` : 0 }} />
              </div>
            ))}
          </div>
        )}
        {/* A flame for each day with some studying. */}
        <ol className="mt-2 flex gap-2" aria-label={tw.title}>
          {week.map((d) => (
            <li key={d.day} className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
              <span className={cn('text-xs', d.day === today ? 'font-bold' : 'text-muted')} aria-hidden="true">{name(d.day, locale === 'ar' ? 'narrow' : 'short')}</span>
              <span className={cn('flex size-8 items-center justify-center rounded-full', studied(d) ? 'bg-accent-400 text-brand-950' : 'border-2 border-line')}>{studied(d) && <Flame className="size-[18px]" weight="fill" aria-hidden="true" />}</span>
              <span className="sr-only">{`${name(d.day, 'long')}: ${studied(d) ? t.home.goalDone : t.home.goalTodo}`}</span>
            </li>
          ))}
        </ol>
        {!empty && (
          <table className="sr-only">
            <caption>{tw.chart}</caption>
            <thead><tr><th scope="col">{tw.day}</th><th scope="col">{tw.minutes}</th></tr></thead>
            <tbody>{week.map((d) => <tr key={d.day}><td>{name(d.day, 'long')}</td><td>{d.minutes}</td></tr>)}</tbody>
          </table>
        )}
      </figure>
      <div className="border-t-[1.5px] border-line pt-4">
        <p className="flex items-center justify-between"><span className="font-semibold">{t.home.dailyTitle}</span><span className="font-semibold text-muted tabular-nums">{t.home.doneOf(done, goals.length)}</span></p>
        <div className="mt-2 flex gap-1.5" aria-hidden="true">{goals.map((g) => <span key={g.id} className={cn('h-2 flex-1 rounded-[3px]', g.done ? 'bg-accent-400' : 'bg-line')} />)}</div>
      </div>
      {!empty && (
        <dl className="flex flex-wrap gap-x-5 gap-y-1 text-muted">
          {(['minutes', 'cards', 'quizzes', 'lectures'] as const).filter((k) => total[k]).map((k) => (
            <div key={k} className="flex flex-row-reverse items-baseline gap-1.5"><dt>{tw.totals[k]}</dt><dd className="font-bold text-fg tabular-nums">{total[k]}</dd></div>
          ))}
        </dl>
      )}
      {!empty && <Suspense fallback={null}><StuckNote /></Suspense>}
    </section>
  );
};
