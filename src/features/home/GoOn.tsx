import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { SET_SIZE, inSets } from '@shared/srs';
import { CalendarClock, ChevronRight, Layers, NotebookText, type IconType } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import { storage } from '@/lib/storage';
import { IconTile } from '@/ui/IconTile';
import { TOOL_META } from '@/ui/tools';
import type { LectureSummary } from '@/features/lectures/repo';
import { lectureTitle } from '@/features/lectures/title';
import { GO_ON_TEXTS, minutesLeft } from '@/features/media/goOnTexts';
import { daysTo, useNextExam, useOpenMedia } from './goOn';

interface Go { key: string; to: string; icon: IconType; tint: string; title: string; sub: string }

/** How many rows there were last time: their place is kept while they load, so Wave doesn't jump down. */
const ROWS = 'bw.goOnRows';

/**
 * On top of Home, for a student who comes back: at most two ways to go on.
 * First what was left open (a video or podcast stopped halfway, else the last
 * lecture), then what can't wait (an exam within a week, else cards that are due).
 * The rest is in today's plan further down. `last`: undefined while the lectures aren't known, null without any.
 */
export const GoOn = ({ last, due }: { last: LectureSummary | null | undefined; due: number | null }) => {
  const { t, locale } = useI18n();
  const tx = GO_ON_TEXTS[locale];
  const open = useOpenMedia(), exam = useNextExam(7);
  // A part that never arrives (no connection) doesn't hold its place for ever.
  const [late, setLate] = useState(false);
  useEffect(() => { const id = setTimeout(() => setLate(true), 4000); return () => clearTimeout(id); }, []);
  const waiting = !late && last !== null && (!last || exam === undefined || (!exam && due === null));
  const [kept] = useState(() => Math.min(2, Number(storage.get(ROWS)) || 0));
  const items: Go[] = [];
  if (open) {
    const tool = open.kind === 'video' ? 'videos' : 'podcasts';
    items.push({ key: 'media', to: `/${tool}/${open.id}`, icon: TOOL_META[tool].icon, tint: TOOL_META[tool].tile, title: open.title, sub: tx.left(minutesLeft(open.leftMs)) });
  } else if (last) items.push({ key: 'lecture', to: `/lectures/${last.id}`, icon: NotebookText, tint: TOOL_META.lectures.tile, title: lectureTitle(last, t.lectures.untitled, locale), sub: t.home.hero.continueTitle });
  if (last && exam) items.push({ key: 'exam', to: `/exams/${exam.id}`, icon: CalendarClock, tint: TOOL_META.exams.tile, title: exam.title, sub: t.exams.inDays(daysTo(exam)) });
  else if (last && exam === null && due) items.push({ key: 'review', to: '/lectures/review', icon: Layers, tint: TOOL_META.review.tile, title: t.home.hero.review(due), sub: inSets(due) ? t.home.hero.reviewSets(Math.ceil(SET_SIZE / 4)) : t.home.hero.reviewBody(Math.max(1, Math.ceil(due / 4))) });
  const rows = items.length;
  useEffect(() => { if (!waiting && !late) storage.set(ROWS, String(rows)); }, [waiting, late, rows]);
  const places = waiting ? Math.max(0, kept - rows) : 0;
  if (!rows && !places) return null;
  return (
    <nav aria-label={tx.title}>
      <ul className={cn('grid grid-cols-1 gap-2.5 sm:gap-3', rows + places > 1 && 'sm:grid-cols-2')}>
        {items.map((g) => (
          <li key={g.key} className="min-w-0">
            <Link to={g.to} className="group flex h-[4.25rem] items-center gap-3 rounded-[1.5rem] bg-surface px-3.5 py-2.5 shadow-[var(--shadow-soft)] ring-1 ring-line/70 transition-transform duration-200 ease-[var(--ease-out)] active:scale-[0.98]">
              <IconTile icon={g.icon} tint={g.tint} />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-display text-lg font-bold leading-snug" dir="auto">{g.title}</span>
                <span className="block truncate text-sm text-muted">{g.sub}</span>
              </span>
              <ChevronRight className="size-5 shrink-0 text-muted rtl:rotate-180" aria-hidden="true" />
            </Link>
          </li>
        ))}
        {Array.from({ length: places }, (_, i) => <li key={`place${i}`} aria-hidden="true" className="h-[4.25rem] rounded-[1.5rem] bg-surface/60" />)}
      </ul>
    </nav>
  );
};
