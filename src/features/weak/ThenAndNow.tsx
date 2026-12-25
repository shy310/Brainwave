import { useEffect, useRef, useState } from 'react';
import { useI18n } from '@/i18n';
import { Button } from '@/ui/Button';
import { Check, X } from '@/ui/icons';
import { RichInline } from '@/ui/Rich';
import { dateLocale } from '@shared/locales';
import { rightAnswer, type Mistake } from '@shared/mistakes';
import { WEAK_TEXTS } from './weakTexts';

const FIRST = 3;

/** What the student once said, with the day, beside what they know now: progress they can check for themselves. */
export const ThenAndNow = ({ fixed }: { fixed: Mistake[] }) => {
  const { locale } = useI18n();
  const tx = WEAK_TEXTS[locale];
  const [all, setAll] = useState(false);
  const title = useRef<HTMLHeadingElement>(null);
  // The button that opened the rest is gone.
  useEffect(() => { if (all) title.current?.focus({ preventScroll: true }); }, [all]);
  if (!fixed.length) return null;
  const now = new Date().getFullYear();
  const day = (at: number) => { const d = new Date(at); return d.toLocaleDateString(dateLocale(locale), { day: 'numeric', month: 'long', ...(d.getFullYear() !== now && { year: 'numeric' }) }); };
  return (
    <section aria-labelledby="then-now" className="space-y-3">
      <div>
        <h2 id="then-now" ref={title} tabIndex={-1} className="scroll-mt-24 text-xl font-extrabold tracking-tight outline-none">{tx.then}</h2>
        <p className="text-muted">{tx.fixed(fixed.length)}</p>
      </div>
      <ul className="border-t-2 border-fg">
        {(all ? fixed : fixed.slice(0, FIRST)).map((m) => (
          <li key={m.key} data-testid="then-now" className="space-y-2.5 border-b-[1.5px] border-line py-4 [overflow-wrap:anywhere]">
            <p className="text-lg font-bold leading-snug" dir="auto"><RichInline text={m.question.prompt} /></p>
            <div className="flex items-start gap-3 text-muted">
              <X className="mt-1 size-4 shrink-0 text-rose-700 dark:text-rose-300" weight="bold" aria-hidden="true" />
              <p className="min-w-0"><span className="block text-sm">{m.picked ? tx.said(day(m.lastWrong)) : tx.away(day(m.lastWrong))}</span>{m.picked && <bdi><RichInline text={m.picked} /></bdi>}</p>
            </div>
            <div className="flex items-start gap-3">
              <Check className="mt-1 size-4 shrink-0 text-emerald-700 dark:text-emerald-300" weight="bold" aria-hidden="true" />
              <p className="min-w-0"><span className="block text-sm text-muted">{tx.now}</span><bdi className="font-semibold"><RichInline text={rightAnswer(m.question)} /></bdi></p>
            </div>
          </li>
        ))}
      </ul>
      {!all && fixed.length > FIRST && <Button variant="secondary" block onClick={() => setAll(true)}>{tx.all(fixed.length)}</Button>}
    </section>
  );
};
