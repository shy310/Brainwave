import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useI18n } from '@/i18n';
import { Check, ChevronDown, Layers } from '@/ui/icons';
import { RichInline } from '@/ui/Rich';
import { lectureRepo, type StudyLecture } from '@/features/lectures/repo';
import { lectureTitle } from '@/features/lectures/title';
import { reviewCards, reviewRepo, type ReviewCard } from '@/features/lectures/reviews';
import { loadMistakes } from '@/features/weak/mistakeRepo';
import { whatStuck, type Stuck } from '@shared/stuck';

/** Is it working? What this student still knows days later, the oldest card by name, and what to look at again. */
export default function StuckNote() {
  const { t, locale } = useI18n();
  const ts = t.week.stuck;
  const [data, setData] = useState<{ stuck: Stuck<ReviewCard>; look: string } | null>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const title = (l: StudyLecture) => lectureTitle(l, t.lectures.untitled, locale);
    Promise.all([lectureRepo.studyMaterial('all'), reviewRepo.list(), loadMistakes()]).then(([lectures, states, mistakes]) => {
      const stuck = whatStuck(reviewCards(lectures, title), states, mistakes, Date.now());
      const l = lectures.find((x) => x.id === stuck.look);
      setData({ stuck, look: l ? title(l) : '' });
    }).catch((err) => console.warn('What stuck is not known now', err)); // Home itself says when there's no connection
  }, [t, locale]);

  if (!data) return null;
  const { kept, oldest, fresh, fixed, look } = data.stuck;
  if (!kept && !fresh && !fixed) return null;
  const line = 'flex items-start gap-2.5';
  const mark = 'mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-300';
  return (
    <section aria-labelledby="stuck-title" className="space-y-3 animate-fade-up">
      <h3 id="stuck-title" className="text-lg font-semibold">{ts.title}</h3>
      <ul className="space-y-2">
        {kept > 0 && <li className={line}><Check className={mark} weight="bold" aria-hidden="true" />{ts.kept(kept)}</li>}
        {fixed > 0 && <li className={line}><Check className={mark} weight="bold" aria-hidden="true" /><Link to="/practice" className="font-semibold text-brand-700 hover:underline dark:text-brand-300">{ts.fixed(fixed)}</Link></li>}
        {!kept && fresh > 0 && <li className={line}><Layers className="mt-0.5 size-4 shrink-0 text-brand-700 dark:text-brand-300" aria-hidden="true" />{ts.fresh(fresh)}</li>}
      </ul>
      {oldest && (
        <div className="space-y-1.5">
          <p className="text-sm text-muted">{ts.oldest(oldest.days)}</p>
          {/* The card itself: tap to check that you still know it. */}
          <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)}
            className="pressable w-full rounded-2xl rounded-es-md border border-line bg-surface-2 px-4 py-3 text-start">
            <span className="block font-semibold" dir="auto"><RichInline text={oldest.card.front} /></span>
            {open
              ? <span className="mt-2 block border-t border-line pt-2 animate-fade-up" dir="auto"><RichInline text={oldest.card.back} /></span>
              : <span className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold text-brand-700 dark:text-brand-300"><ChevronDown className="size-4" aria-hidden="true" />{t.lectures.showAnswer}</span>}
          </button>
        </div>
      )}
      {look && data.look && (
        <Link to={`/lectures/${look}`} className="flex min-h-11 items-center text-sm font-semibold [overflow-wrap:anywhere] text-brand-700 hover:underline dark:text-brand-300" dir="auto">{ts.look(data.look)}</Link>
      )}
    </section>
  );
}
