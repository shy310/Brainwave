import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useI18n } from '@/i18n';
import { Meter } from '@/ui/Meter';
import { StarBurst } from '@/ui/Feedback';
import { cn } from '@/lib/cn';
import { dateLocale, type Locale } from '@shared/locales';
import { cardKey } from '@shared/srs';
import { lectureRepo, type LectureSummary } from './repo';
import { reviewRepo } from './reviews';
import { lectureTitle } from './title';
import { Cover } from './Cover';
import { LectureThumb, type Tone } from './LectureThumb';

export const KNOWN: Record<Locale, (n: number, of: number) => string> = {
  en: (n, of) => `${n} of ${of} cards known`, he: (n, of) => `${n} מתוך ${of} כרטיסיות בראש`,
  ar: (n, of) => `${n} من ${of} بطاقة محفوظة`, ru: (n, of) => `${n} из ${of} ${of % 10 === 1 && of % 100 !== 11 ? 'карточки' : 'карточек'}`,
};
export interface Known { n: number; of: number }

/** Of each lecture's cards, how many are in the student's head already. Empty while it isn't known. */
export const useKnown = () => {
  const [known, setKnown] = useState<Map<string, Known>>(new Map());
  useEffect(() => {
    Promise.all([lectureRepo.studyMaterial('all'), reviewRepo.list()]).then(([pool, states]) => setKnown(new Map(pool.map((l) => {
      const cards = l.flashcards?.cards ?? [];
      return [l.id, { of: cards.length, n: cards.filter((c) => (states.get(cardKey(l.id, c.front))?.box ?? 0) >= 2).length }];
    })))).catch(() => { /* the list is there without it */ });
  }, []);
  return known;
};

/** One thing the student has: what it is, its name, and how far they are with it. */
export const LectureRow = ({ lecture: l, tone, known, folder, className }: { lecture: LectureSummary; tone: Tone; known?: Known; folder?: string; className?: string }) => {
  const { t, locale } = useI18n();
  return (
    <Link to={`/lectures/${l.id}`} className={cn('group flex min-w-0 items-center gap-3.5 rounded-md py-2.5', className)}>
      <LectureThumb source={l.source} tone={tone} />
      <span className="min-w-0 flex-1 leading-snug">
        <span className="flex min-w-0 items-center gap-1.5 font-semibold group-hover:text-link"><span className="line-clamp-2 [overflow-wrap:anywhere]" dir="auto">{lectureTitle(l, t.lectures.untitled, locale)}</span>{l.favorite && <StarBurst label={t.lectures.library.starred} />}</span>
        <span className="block truncate text-[0.90625rem] text-muted">
          {t.lectures.sources[l.source]}{l.duration_sec > 0 && ` · ${t.lectures.minutes(Math.max(1, Math.round(l.duration_sec / 60)))}`}{' · '}
          {new Date(l.created_at).toLocaleDateString(dateLocale(locale), { day: 'numeric', month: 'short' })}{folder && <> · <span dir="auto">{folder}</span></>}
        </span>
      </span>
      {l.status !== 'ready' ? <span className={cn('shrink-0 text-sm font-semibold', l.status === 'error' ? 'text-rose-600 dark:text-rose-300' : 'text-muted')}>{t.lectures.status[l.status]}</span>
        : !!known?.of && <span className="min-w-36 shrink-0 space-y-1.5 text-sm text-muted max-sm:w-12 max-sm:min-w-0"><span className="block whitespace-nowrap max-sm:sr-only">{KNOWN[locale](known.n, known.of)}</span><Meter value={known.n / known.of} /></span>}
    </Link>
  );
};

/** The same thing as a cover to pick up: its picture, its name under it, and how much of it is in the student's head. */
export const LectureCard = ({ lecture: l, tone, known, folder }: { lecture: LectureSummary; tone: Tone; known?: Known; folder?: string }) => {
  const { t, locale } = useI18n();
  return (
    <Link to={`/lectures/${l.id}`} className="press group block min-w-0 rounded-[1.1rem] leading-snug focus-visible:outline-offset-4">
      <Cover id={l.id} source={l.source} tone={tone} />
      <span className="mt-2.5 flex min-w-0 items-start gap-1.5 text-[1.05rem] font-bold group-hover:text-link"><span className="line-clamp-2 [overflow-wrap:anywhere]" dir="auto">{lectureTitle(l, t.lectures.untitled, locale)}</span>{l.favorite && <span className="mt-0.5 shrink-0"><StarBurst label={t.lectures.library.starred} /></span>}</span>
      <span className="mt-0.5 block truncate text-[0.90625rem] text-muted">
        {folder ? <span dir="auto">{folder}</span> : t.lectures.sources[l.source]}{' · '}{new Date(l.created_at).toLocaleDateString(dateLocale(locale), { day: 'numeric', month: 'short' })}
      </span>
      {l.status !== 'ready' ? <span className={cn('block text-sm font-semibold', l.status === 'error' ? 'text-rose-600 dark:text-rose-300' : 'text-muted')}>{t.lectures.status[l.status]}</span>
        : !!known?.of && <><Meter value={known.n / known.of} className="mt-2" /><span className="mt-1 block text-sm text-muted">{KNOWN[locale](known.n, known.of)}</span></>}
    </Link>
  );
};
