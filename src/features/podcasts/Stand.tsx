import { useEffect, useRef, useState } from 'react';
import type { Locale } from '@shared/locales';
import type { Stand } from '@shared/podcast';
import { Button } from '@/ui/Button';
import { cn } from '@/lib/cn';
import { ltr } from '@/ui/ltr';
import { STAND_TEXTS } from './standTexts';

/** 0 or 1: the side of that host. 2: not sure. */
export type Side = 0 | 1 | 2;

/** Before a debate the listener takes a side: whoever has one listens for reasons. Choosing starts the episode; so does Play. */
export const TakeASide = ({ stand, locale, onPick }: { stand: Stand; locale: Locale; onPick: (side: Side) => void }) => {
  const tx = STAND_TEXTS[locale];
  return (
    <div className="animate-fade-in space-y-3 rounded-2xl bg-accent-400 p-4 text-brand-950 short:space-y-2 short:px-3 short:py-2.5 sm:p-5">
      <div className="space-y-1">
        <h2 className="font-semibold short:text-sm">{tx.before}</h2>
        <p className="font-display text-xl font-bold leading-snug short:text-lg short:leading-tight sm:text-2xl" dir="auto">{ltr(stand.question)}</p>
        <p className="text-sm">{tx.beforeBody}</p>
      </div>
      <div className="grid grid-cols-1 gap-2 short:gap-1.5 sm:grid-cols-2" role="group" aria-label={tx.before}>
        {stand.sides.map((s, i) => (
          <button key={i} type="button" onClick={() => onPick(i as Side)} className="pressable min-h-12 rounded-2xl bg-white px-4 py-2.5 text-start text-base font-semibold text-brand-950 hover:bg-brand-50 short:min-h-11 short:py-1.5 sm:text-lg">
            <span dir="auto">{ltr(s)}</span>
          </button>
        ))}
        <button type="button" onClick={() => onPick(2)} className="min-h-11 rounded-2xl px-4 text-sm font-semibold underline underline-offset-4 sm:col-span-2">{tx.unsure}</button>
      </div>
    </div>
  );
};

/** After the debate: the same question, and the strongest point of the side the listener is not on. */
export const StandNow = ({ stand, locale, before }: { stand: Stand; locale: Locale; before?: Side }) => {
  const tx = STAND_TEXTS[locale];
  const [now, setNow] = useState<Side | null>(null);
  const said = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (now !== null) said.current?.focus({ preventScroll: true }); }, [now]);
  const point = (side: 0 | 1, title: string) => (
    <div className="rounded-2xl bg-surface-2 p-4">
      <p className="text-sm font-semibold text-muted">{title}: <bdi>{ltr(stand.sides[side])}</bdi></p>
      <p className="mt-1 leading-snug" dir="auto">{ltr(stand.best[side])}</p>
    </div>
  );
  return (
    <section data-testid="stand-now" className="animate-fade-in space-y-3 rounded-[var(--radius-card)] bg-surface p-4 shadow-[var(--shadow-soft)] sm:p-5">
      <h2 className="font-display text-lg font-bold">{tx.now}</h2>
      {now === null ? (
        <>
          <p className="leading-snug" dir="auto">{ltr(stand.question)}</p>
          {before !== undefined && <p className="text-sm text-muted">{tx.began} <bdi className="font-semibold text-fg">{before === 2 ? tx.unsure : ltr(stand.sides[before])}</bdi></p>}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3" role="group" aria-label={tx.now}>
            {([0, 1, 2] as const).map((s) => <Button key={s} variant="secondary" className="h-auto min-h-12 py-2 leading-snug" onClick={() => setNow(s)}><span dir="auto">{s === 2 ? tx.unsure : ltr(stand.sides[s])}</span></Button>)}
          </div>
        </>
      ) : (
        <>
          <p ref={said} tabIndex={-1} className="leading-snug outline-none">{now === 2 ? tx.open : before === undefined || before === now ? tx.same : before === 2 ? tx.decided : tx.changed}</p>
          <div className={cn('grid grid-cols-1 gap-2', now === 2 && 'sm:grid-cols-2')}>
            {now === 2 ? <>{point(0, tx.speaks)}{point(1, tx.speaks)}</> : <>
              {before !== undefined && before !== now && point(now, tx.speaks)}
              {point(now === 0 ? 1 : 0, tx.against)}
            </>}
          </div>
        </>
      )}
    </section>
  );
};
