import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { SET_SIZE, inSets } from '@shared/srs';
import { dateLocale } from '@shared/locales';
import { ChevronRight } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { storage } from '@/lib/storage';
import { Meter } from '@/ui/Meter';
import type { LectureSummary } from '@/features/lectures/repo';
import { lectureTitle } from '@/features/lectures/title';
import { LectureThumb, Thumb } from '@/features/lectures/LectureThumb';
import { useExamStatus } from '@/features/exams/useExamData';
import { GO_ON_TEXTS, minutesLeft } from '@/features/media/goOnTexts';
import { daysTo, useNextExam, useOpenMedia } from './goOn';

interface Go { key: string; to: string; sign: ReactNode; title: string; sub: ReactNode; end?: ReactNode }

/** How many rows there were last time: their place is kept while they load, so nothing below jumps down. */
const ROWS = 'bw.goOnRows';

/** A pile of cards with how many are waiting. */
const Pile = ({ n }: { n: number }) => (
  <svg className="h-11 w-[3.65rem] shrink-0" viewBox="0 0 64 48" aria-hidden="true">
    <rect x="16" y="3" width="44" height="32" rx="7" className="fill-brand-300 dark:fill-brand-600" />
    <rect x="10" y="8" width="44" height="32" rx="7" className="fill-brand-500" />
    <rect x="4" y="13" width="44" height="32" rx="7" className="fill-brand-950 dark:fill-white" />
    <text x="26" y="35.500" textAnchor="middle" fontSize="19" fontWeight="800" className="fill-white dark:fill-brand-950">{n > 99 ? '99+' : n}</text>
  </svg>
);
/** The exam's page in the calendar. */
const Day = ({ date }: { date: string }) => {
  const { locale } = useI18n(), d = new Date(`${date}T12:00:00`);
  return (
    <span aria-hidden="true" className="flex h-11 w-[3.65rem] shrink-0 flex-col overflow-hidden rounded-lg border-2 border-fg text-center leading-none">
      <span className="bg-fg py-[2px] text-[11px] font-bold text-bg">{d.toLocaleDateString(dateLocale(locale), { month: 'short' })}</span>
      <span className="flex flex-1 items-center justify-center text-lg font-extrabold">{d.getDate()}</span>
    </span>
  );
};

/**
 * Today, for a student who comes back: the cards that are due, the next exam and how ready they are, and what they
 * left open (a video or podcast stopped halfway, else the last lecture).
 * `last`: undefined while the lectures aren't known, null without any.
 */
export const GoOn = ({ last, due }: { last: LectureSummary | null | undefined; due: number | null }) => {
  const { t, locale } = useI18n();
  const tx = GO_ON_TEXTS[locale];
  const open = useOpenMedia(), exam = useNextExam(60), status = useExamStatus(exam);
  // A part that never arrives (no connection) doesn't hold its place for ever.
  const [late, setLate] = useState(false);
  useEffect(() => { const id = setTimeout(() => setLate(true), 4000); return () => clearTimeout(id); }, []);
  const waiting = !late && last !== null && (!last || exam === undefined || due === null);
  const [kept] = useState(() => Math.min(3, Number(storage.get(ROWS)) || 0));
  const items: Go[] = [];
  if (last && due) items.push({ key: 'review', to: '/lectures/review', sign: <Pile n={due} />, title: t.home.hero.review(due), sub: inSets(due) ? t.home.hero.reviewSets(Math.ceil(SET_SIZE / 4)) : t.home.hero.reviewBody(Math.max(1, Math.ceil(due / 4))) });
  if (last && exam) items.push({ key: 'exam', to: `/exams/${exam.id}`, sign: <Day date={exam.date} />, title: exam.title, sub: t.exams.inDays(daysTo(exam)),
    end: status && status.cards > 0 && <span className="w-24 shrink-0 max-[359px]:w-14 space-y-1.5 text-sm font-semibold tabular-nums"><span aria-hidden="true" className="block text-end min-[360px]:hidden">{status.ready}%</span><span className="block text-end max-[359px]:sr-only">{t.exams.ready(status.ready)}</span><Meter value={status.ready / 100} /></span> });
  if (open) items.push({ key: 'media', to: `/${open.kind === 'video' ? 'videos' : 'podcasts'}/${open.id}`, sign: <Thumb kind={open.kind === 'video' ? 'video' : 'recording'} />, title: open.title, sub: tx.left(minutesLeft(open.leftMs)) });
  else if (last) items.push({ key: 'lecture', to: `/lectures/${last.id}`, sign: <LectureThumb source={last.source} />, title: lectureTitle(last, t.lectures.untitled, locale), sub: t.home.hero.continueTitle });
  const rows = items.length;
  useEffect(() => { if (!waiting && !late) storage.set(ROWS, String(rows)); }, [waiting, late, rows]);
  const places = waiting ? Math.max(0, kept - rows) : 0;
  if (!rows && !places) return null;
  return (
    <nav aria-label={tx.title}>
      <ul className="border-t-[1.5px] border-line">
        {items.map((g) => (
          <li key={g.key} className="border-b-[1.5px] border-line">
            <Link to={g.to} className="group flex min-h-16 items-center gap-3.5 rounded-md py-2">
              {g.sign}
              <span className="min-w-0 flex-1 leading-snug">
                <span className="line-clamp-2 [overflow-wrap:anywhere] text-[17px] font-bold leading-snug group-hover:text-link" dir="auto">{g.title}</span>
                <span className="block truncate text-[14.5px] text-muted">{g.sub}</span>
              </span>
              {g.end}
              <ChevronRight className="size-5 shrink-0 text-muted max-[359px]:hidden rtl:rotate-180" aria-hidden="true" />
            </Link>
          </li>
        ))}
        {Array.from({ length: places }, (_, i) => <li key={`place${i}`} aria-hidden="true" className="h-[4.1rem] border-b-[1.5px] border-line" />)}
      </ul>
    </nav>
  );
};
