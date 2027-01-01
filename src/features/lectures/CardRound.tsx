import { useLayoutEffect, type ReactNode } from 'react';
import { X } from '@/ui/icons';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import { SoundToggle } from '@/ui/SoundToggle';
import { DOCK_TEXTS } from '@/features/learn/dockTexts';

/**
 * One card at a time. Started, it has the whole screen: the way out and how far on top, the card as big as it fits, and
 * the answer keys at the bottom, always in the same place. The same frame as a quiz (QuizRunner).
 */
export const CardRound = ({ full, onLeave, done, count, tools, children, keys, under }: {
  /** The round has begun: it takes the screen. */
  full: boolean; onLeave: () => void;
  /** How much of the round is behind you, 0 to 1. */
  done: number; count: ReactNode; tools?: ReactNode; children: ReactNode;
  /** The answer keys, or what can be done before the card turns. */
  keys: ReactNode; under?: ReactNode;
}) => {
  const { locale } = useI18n(), tx = DOCK_TEXTS[locale];
  // What stood above the card is gone now.
  useLayoutEffect(() => { if (full) window.scrollTo(0, 0); }, [full]);
  return (
    <section data-round={full || undefined} className={cn('mx-auto flex max-w-2xl flex-col', full && 'min-h-[calc(100dvh-1.5rem-env(safe-area-inset-bottom))] sm:min-h-[calc(100dvh-2rem)]')}>
      <div className="flex min-h-11 items-center gap-2">
        {full && <button type="button" onClick={onLeave} aria-label={tx.leave} title={tx.leave} className="press -ms-2 flex size-11 shrink-0 items-center justify-center rounded-xl hover:bg-fg/8"><X className="size-6" weight="bold" aria-hidden="true" /></button>}
        <span aria-hidden="true" className="h-3 min-w-0 flex-1 overflow-hidden rounded-full bg-line"><span className="block h-full rounded-full bg-accent-400 transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${Math.min(1, Math.max(0, done)) * 100}%` }} /></span>
        <SoundToggle />
      </div>
      <div className="mb-2 flex min-h-10 items-center justify-between gap-2 text-muted">{count}<span className="flex items-center gap-1">{tools}</span></div>
      <div className={cn('grid', full && 'max-h-[36rem] flex-1')}>{children}</div>
      <div className={cn('mt-3 flex min-h-15 flex-col justify-center', full && 'sticky bottom-0 z-10 bg-ground py-1 [--surface-2:var(--surface)] sm:mt-4')}>{keys}</div>
      <div className="min-h-6 pt-1">{under}</div>
    </section>
  );
};
