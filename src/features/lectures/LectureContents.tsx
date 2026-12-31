import { useEffect, useState } from 'react';
import { Check } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import { RichInline } from '@/ui/Rich';
import type { Notes } from '@shared/lectures';
import { LECTURE_TEXTS } from './lectureTexts';

/** Beside the notes on a wide screen: the parts, how far you have read, and the key terms. */
export const LectureContents = ({ notes }: { notes: Notes }) => {
  const { t, locale } = useI18n(), x = LECTURE_TEXTS[locale];
  const [now, setNow] = useState(-1), [read, setRead] = useState(0);
  const count = notes.sections.length;
  useEffect(() => {
    const look = () => {
      let i = -1;
      for (let k = 0; k < count; k++) { const top = document.querySelector(`[data-read="h${k}"]`)?.getBoundingClientRect().top; if (top !== undefined && top < innerHeight * 0.45) i = k; }
      setNow(i); setRead((r) => Math.max(r, i));
    };
    look();
    addEventListener('scroll', look, { passive: true });
    return () => removeEventListener('scroll', look);
  }, [count]);
  const go = (sel: string) => document.querySelector(sel)?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  if (!count) return null;
  return (
    <nav aria-label={x.contents} className="lec-contents sticky top-0 hidden h-dvh overflow-y-auto pb-8 pe-3 ps-6 pt-10 text-[0.9375rem] leading-snug print:hidden min-[77.5rem]:block">
      <h2 className="mb-2 px-2 text-[0.90625rem] font-bold text-muted">{x.contents}</h2>
      <ol>
        {notes.sections.map((s, i) => (
          <li key={i}>
            <button type="button" aria-current={i === now ? 'true' : undefined} onClick={() => go(`[data-read="h${i}"]`)} dir="auto"
              className={cn('flex w-full gap-2.5 rounded-[9px] px-2 py-2 text-start', i === now ? 'bg-surface-2 font-bold text-fg' : 'text-muted hover:bg-surface-2')}>
              <i aria-hidden="true" className={cn('flex size-[21px] shrink-0 items-center justify-center rounded-full text-[0.75rem] not-italic', i < read ? 'bg-accent-400 text-brand-950' : 'border-[1.5px] border-current')}>{i < read ? <Check className="size-3.5" weight="bold" /> : i + 1}</i>
              <span className="min-w-0 [overflow-wrap:anywhere]"><RichInline text={s.heading} />{i < read && <span className="sr-only"> ({x.read})</span>}</span>
            </button>
          </li>
        ))}
      </ol>
      {notes.keyTerms.length > 0 && <>
        <h2 className="mb-1 mt-7 px-2 text-[0.90625rem] font-bold text-muted">{t.lectures.keyTerms}</h2>
        <ul>{notes.keyTerms.map((k, i) => <li key={i}><button type="button" onClick={() => go(`[data-read="k${i}"]`)} dir="auto" className="w-full rounded-[9px] px-2 py-1.5 text-start hover:bg-surface-2"><RichInline text={k.term} /></button></li>)}</ul>
      </>}
    </nav>
  );
};
