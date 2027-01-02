import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { SET_SIZE, inSets } from '@shared/srs';
import { dateLocale } from '@shared/locales';
import { ArrowRight } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { storage } from '@/lib/storage';
import { Meter } from '@/ui/Meter';
import type { LectureSummary } from '@/features/lectures/repo';
import { lectureTitle } from '@/features/lectures/title';
import { Cover } from '@/features/lectures/Cover';
import { useExamStatus } from '@/features/exams/useExamData';
import { GO_ON_TEXTS, minutesLeft } from '@/features/media/goOnTexts';
import { cn } from '@/lib/cn';
import { HOME_TEXTS } from './homeTexts';
import { daysTo, useNextExam, useOpenMedia } from './goOn';

interface Go { key: string; to: string; sign: ReactNode; art: ReactNode; title: string; sub: ReactNode; go: string; ready?: number }

/** How many there were last time: their place is kept while they load, so nothing below jumps down. */
const ROWS = 'bw.goOnRows';

/** A pile of cards with how many are waiting, thrown a little apart. */
const Pile = ({ n, className }: { n: number; className?: string }) => (
  <svg className={cn('overflow-visible', className)} viewBox="0 0 120 120" aria-hidden="true">
    <g className="dealt [--back:-23deg]"><rect x="30" y="18" width="62" height="84" rx="12" className="fill-brand-300" transform="rotate(16 60 100)" /></g>
    <g className="dealt [--back:-12deg]"><rect x="29" y="18" width="62" height="84" rx="12" className="fill-brand-100" transform="rotate(5 60 100)" /></g>
    <rect x="28" y="18" width="62" height="84" rx="12" className="fill-white" transform="rotate(-7 60 100)" />
    <text x="56" y="72" textAnchor="middle" fontSize="36" fontWeight="800" className="fill-brand-950" transform="rotate(-7 60 100)">{n > 99 ? '99+' : n}</text>
  </svg>
);
/** The exam's page in the calendar. */
const Day = ({ date, big }: { date: string; big?: boolean }) => {
  const { locale } = useI18n(), d = new Date(`${date}T12:00:00`);
  return (
    <span aria-hidden="true" className={cn('flex shrink-0 flex-col overflow-hidden bg-white text-center leading-none text-brand-950', big ? 'h-28 w-24 -rotate-3 rounded-xl' : 'size-12 rounded-xl')}>
      <span className={cn('bg-brand-950 font-bold text-white', big ? 'py-2 text-base' : 'py-[3px] text-[0.6875rem]')}>{d.toLocaleDateString(dateLocale(locale), { month: 'short' })}</span>
      <span className={cn('flex flex-1 items-center justify-center font-extrabold', big ? 'text-5xl' : 'text-xl')}>{d.getDate()}</span>
    </span>
  );
};

const art = (id: string, source: LectureSummary['source']) => ({ sign: <Cover id={id} source={source} className="h-12 w-[4.8rem] rounded-xl max-sm:w-12" />, art: <Cover id={id} source={source} className="rotate-2 rounded-xl ring-4 ring-white" /> });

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
  const waiting = !late && last !== null && (!last || exam === undefined || due === null || open === undefined);
  const [kept] = useState(() => Math.min(3, Number(storage.get(ROWS)) || 0));
  const items: Go[] = [], th = t.home.hero, tn = HOME_TEXTS[locale].next;
  if (last && due) items.push({ key: 'review', to: '/lectures/review', sign: <Pile n={due} className="size-12 shrink-0" />, art: <Pile n={due} className="size-full" />, title: th.review(due), go: th.reviewCta,
    sub: inSets(due) ? th.reviewSets(Math.ceil(SET_SIZE / 4)) : th.reviewBody(Math.max(1, Math.ceil(due / 4))) });
  if (last && exam) items.push({ key: 'exam', to: `/exams/${exam.id}`, sign: <Day date={exam.date} />, art: <Day date={exam.date} big />, title: exam.title, sub: t.exams.inDays(daysTo(exam)), go: tn.exam, ready: status && status.cards > 0 ? status.ready : undefined });
  if (open) items.push({ key: 'media', to: `/${open.kind === 'video' ? 'videos' : 'podcasts'}/${open.id}`, title: open.title, sub: tx.left(minutesLeft(open.leftMs)), go: tn.media,
    ...art(open.id, open.kind === 'video' ? 'youtube' : 'record') });
  else if (last) items.push({ key: 'lecture', to: `/lectures/${last.id}`, title: lectureTitle(last, t.lectures.untitled, locale), sub: th.continueTitle, go: tn.go, ...art(last.id, last.source) });
  // Nothing is shown before it is known what comes first, and what is shown keeps its place: a card that changed under
  // the finger would open something else than what was pressed. What comes later stands behind it.
  const order = useRef<string[]>([]), at = (g: Go) => { const i = order.current.indexOf(g.key); return i < 0 ? 9 : i; };
  if (waiting) items.length = 0; else items.sort((a, b) => at(a) - at(b));
  const keys = items.map((g) => g.key).join();
  useEffect(() => { order.current = keys ? keys.split(',') : []; }, [keys]);
  const rows = items.length;
  useEffect(() => { if (!waiting && !late) storage.set(ROWS, String(rows)); }, [waiting, late, rows]);
  const places = waiting ? Math.max(last ? 1 : 0, kept) : 0;
  if (!rows && !places) return null;
  const [now, ...rest] = items;
  return (
    <nav aria-label={tx.title} className="min-w-0">
      <ul className="grid grid-cols-2 gap-3 sm:gap-4">
        {/* One thing is next, and it is one big button. Wave stands on its edge. */}
        {now ? (
          <li key="now" data-wave="ledge" className="col-span-2">
            <Link to={now.to} className="press group relative flex min-h-44 overflow-hidden rounded-[var(--radius-card)] bg-brand-600 p-4 text-white focus-visible:outline-offset-4 sm:min-h-56 sm:p-6">
              <svg aria-hidden="true" viewBox="0 0 400 200" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-3/5 w-full text-brand-700 rtl:-scale-x-100"><path fill="currentColor" d="M0 150c60-46 118-46 176-8s112 26 150-34 60-66 74-70v162H0z" /></svg>
              <span className="relative flex min-w-0 flex-1 flex-col items-start leading-snug">
                <span className="line-clamp-3 [overflow-wrap:anywhere] text-[min(1.75rem,12vw)] font-extrabold leading-[1.15] tracking-tight" dir="auto">{now.title}</span>
                <span className="mt-1 text-[0.96875rem] font-medium sm:text-[1.0625rem]">{now.sub}{now.ready !== undefined && <> · {t.exams.ready(now.ready)}</>}</span>
                <span className="mt-auto pt-4"><span className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-white px-4 text-[1.0625rem] font-bold text-brand-950 group-hover:bg-brand-100">{now.go}<ArrowRight className="size-5 rtl:-scale-x-100" weight="bold" aria-hidden="true" /></span></span>
              </span>
              <span className="relative ms-3 flex w-24 shrink-0 items-center justify-center self-end pb-1 max-[22.4375rem]:hidden sm:w-44 sm:self-center">{now.art}</span>
            </Link>
          </li>
        ) : <li aria-hidden="true" className="col-span-2 min-h-44 rounded-[var(--radius-card)] bg-surface-2 sm:min-h-56" />}
        {rest.map((g) => (
          <li key={g.key} className={cn('min-w-0 max-[22.4375rem]:col-span-2', rest.length === 1 && !places && 'col-span-2')}>
            <Link to={g.to} className="press group flex h-full min-h-20 items-start gap-3 sm:items-center rounded-[var(--radius-card)] bg-surface-2 p-3 focus-visible:outline-offset-4 hover:bg-line sm:p-4">
              <span className={cn('flex shrink-0', rest.length > 1 && 'max-sm:hidden')}>{g.sign}</span>
              <span className="min-w-0 flex-1 leading-snug">
                <span className="line-clamp-2 [overflow-wrap:anywhere] text-[0.96875rem] font-bold leading-snug sm:text-[1.0625rem]" dir="auto">{g.title}</span>
                <span className="line-clamp-2 text-sm text-fg/80 sm:text-[0.90625rem]">{g.sub}</span>
                {g.ready !== undefined && <span className="mt-1 block text-sm font-semibold tabular-nums"><span className="max-sm:hidden">{t.exams.ready(g.ready)}</span><Meter value={g.ready / 100} className="mt-1 bg-ground" /></span>}
              </span>
            </Link>
          </li>
        ))}
        {Array.from({ length: Math.min(2, Math.max(0, places - (now ? 0 : 1))) }, (_, i) => <li key={`place${i}`} aria-hidden="true" className="h-20 rounded-[var(--radius-card)] bg-surface-2" />)}
      </ul>
    </nav>
  );
};
