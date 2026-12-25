import { useState } from 'react';
import { Link } from 'react-router';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import { Button } from '@/ui/Button';
import { ChevronRight } from '@/ui/icons';
import type { Standing } from './practice';
import { STANDING_TEXTS } from './standingTexts';

const SHORT = 4;

/** Lecture by lecture, how the practice exams went: the weakest first, each a way into that lecture. */
export const StandingList = ({ rows, title, className }: { rows: Standing[]; title: (id: string) => string; className?: string }) => {
  const { locale } = useI18n();
  const ts = STANDING_TEXTS[locale];
  const [all, setAll] = useState(false);
  const shown = all ? rows : rows.slice(0, SHORT);
  return (
    <section aria-label={ts.title} className={cn('space-y-2 text-start', className)}>
      <div className="space-y-1 px-1">
        <h2 className="text-xl font-extrabold tracking-tight">{ts.title}</h2>
        <p className="text-sm text-muted">{ts.hint}</p>
      </div>
      <ul className="divide-y divide-line/70 overflow-hidden rounded-2xl border border-line bg-surface">
        {shown.map((r) => (
          <li key={r.lectureId}>
            <Link to={`/lectures/${r.lectureId}`} className="press flex min-h-14 items-center gap-3 px-4 py-2.5 hover:bg-surface-2 focus-visible:-outline-offset-2">
              <span className="min-w-0 flex-1 space-y-1.5">
                <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <bdi className="min-w-0 text-sm font-medium [overflow-wrap:anywhere]">{title(r.lectureId)}</bdi>
                  <span className="text-sm tabular-nums text-muted">{r.asked ? ts.right(r.right, r.asked) : ts.notYet}</span>
                </span>
                <span className="flex h-2 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
                  {r.asked > 0 && <><span className="bg-emerald-500" style={{ width: `${(r.right / r.asked) * 100}%` }} /><span className="flex-1 bg-rose-400" /></>}
                </span>
              </span>
              <ChevronRight className="size-4 shrink-0 text-muted rtl:rotate-180" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
      {rows.length > SHORT && !all && <Button variant="ghost" block onClick={() => setAll(true)}>{ts.all(rows.length)}</Button>}
    </section>
  );
};
