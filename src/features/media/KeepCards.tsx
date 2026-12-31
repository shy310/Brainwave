import { useId, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { CircleCheck, ChevronDown, Layers } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { Alert } from '@/ui/Alert';
import { Button } from '@/ui/Button';
import { RichInline } from '@/ui/Rich';
import { cn } from '@/lib/cn';
import { lectureRepo } from '@/features/lectures/repo';
import type { Locale } from '@shared/locales';
import type { KeepCard, KeptLecture } from '@shared/keep';

const SECTION = 'keep-cards';
const textLink = 'inline-flex min-h-11 items-center font-semibold text-link underline-offset-4 hover:underline ';

/** At the end of the player: go to the cards and try them from memory. */
export const RememberButton = () => {
  const { t } = useI18n();
  return (
    <Button icon={<Layers className="size-4" />} onClick={() => {
      const go = () => {
        const el = document.getElementById(SECTION);
        el?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
        el?.querySelector<HTMLElement>('button')?.focus({ preventScroll: true });
      };
      // The cards are on the page, not in the full-screen player.
      if (document.fullscreenElement) void document.exitFullscreen().then(go, go); else go();
    }}>{t.keep.atEnd}</Button>
  );
};

interface Props {
  cards: KeepCard[];
  /** The lecture this was made from: its cards get these too, instead of a second copy of the lecture. */
  from?: string;
  /** What to save otherwise. */
  lecture: () => KeptLecture;
  locale: Locale;
  /** Where to go from here. */
  children?: ReactNode;
}

/** The flashcards that come with a video or an episode: try them here, and keep them for Review. */
export const KeepCards = ({ cards, from, lecture, locale, children }: Props) => {
  const { t } = useI18n();
  const base = useId();
  const [open, setOpen] = useState<ReadonlySet<number>>(new Set());
  const [state, setState] = useState<'idle' | 'saving' | 'failed'>('idle');
  const [saved, setSaved] = useState<{ id: string; into?: string } | null>(null);

  const save = async () => {
    setState('saving');
    try {
      const mine = cards.map(({ front, back }) => ({ front, back }));
      const source = from ? await lectureRepo.get(from) : null;
      if (source) {
        const had = source.flashcards?.cards ?? [];
        const fresh = mine.filter((c) => !had.some((h) => h.front === c.front));
        if (fresh.length) await lectureRepo.update(source.id, { flashcards: { cards: [...had, ...fresh] } });
        setSaved({ id: source.id, into: source.title });
      } else {
        const made = lecture();
        // Saving twice, or on another day, finds the first one again.
        const there = (await lectureRepo.list()).find((l) => l.title === made.title && l.source === 'text');
        const again = there && await lectureRepo.get(there.id);
        const same = again?.flashcards?.cards.some((c) => mine.some((m) => m.front === c.front));
        setSaved({ id: same ? there!.id : (await lectureRepo.create({ ...made, source: 'text', language: locale, status: 'ready' }, { counts: false })).id });
      }
      setState('idle');
    } catch {
      setState('failed');
    }
  };

  return (
    <section id={SECTION} className="scroll-mt-20 space-y-4 border-t-[1.5px] border-line pt-5">
      <div>
        <h2 className="text-[1.6rem] font-extrabold leading-tight tracking-tight">{t.keep.title}</h2>
        <p className="text-muted">{t.keep.body}</p>
      </div>
      <ul className="divide-y-[1.5px] divide-line border-y-[1.5px] border-line">
        {cards.map((c, i) => {
          const shown = open.has(i);
          return (
            <li key={i}>
              <button type="button" aria-expanded={shown} aria-controls={`${base}${i}`}
                onClick={() => setOpen((s) => { const next = new Set(s); if (!next.delete(i)) next.add(i); return next; })}
                className="flex min-h-14 w-full items-center justify-between gap-3 py-3 text-start text-[1.0625rem] font-semibold">
                <span className="min-w-0" dir="auto"><RichInline text={c.front} /></span>
                <ChevronDown className={cn('size-5 shrink-0 text-muted transition-transform duration-200', shown && 'rotate-180')} aria-hidden="true" />
              </button>
              <div id={`${base}${i}`} hidden={!shown} className="animate-fade-in pb-4" dir="auto"><RichInline text={c.back} /></div>
            </li>
          );
        })}
      </ul>
      {state === 'failed' && <Alert tone="error">{t.keep.failed}</Alert>}
      {saved ? (
        <div role="status" className="space-y-1">
          <p className="flex items-start gap-2"><CircleCheck className="mt-0.5 size-5 shrink-0 text-emerald-700 dark:text-emerald-300" aria-hidden="true" /><span>{saved.into ? t.keep.savedInto(saved.into) : t.keep.savedNew}</span></p>
          <p className="flex flex-wrap gap-x-5"><Link className={textLink} to="/lectures/review">{t.keep.openReview}</Link><Link className={textLink} to={`/lectures/${saved.id}`}>{t.keep.openNotes}</Link></p>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <Button loading={state === 'saving'} icon={<Layers className="size-4" />} onClick={() => void save()}>{t.keep.save}</Button>
          {children}
        </div>
      )}
    </section>
  );
};
