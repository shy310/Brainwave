import { useEffect, useRef, type ReactNode } from 'react';
import { Check, RotateCcw } from '@/ui/icons';
import { cn } from '@/lib/cn';
import { play } from '@/lib/sound';
import { useSwipe, type Side } from './useSwipe';

/**
 * A flashcard on top of its deck. Tapping it turns it over: the new side turns
 * in from the edge (a quick rotate, a fade under reduced motion). Only the side
 * showing is rendered, so screen readers and tests read just that side.
 * The cards underneath peek out below, so it reads as a deck.
 *
 * With `swipe`, the turned card can be swiped towards an answer, on the same
 * side as its key below. Swiping before the answer shows only turns the card:
 * you see whether you were right before you say so.
 */
export const FlipCard = ({ flipped, onFlip, children, hint, meta, className, swipe, cardId }: {
  flipped: boolean; onFlip: () => void; children: ReactNode;
  /** Small line under the content (e.g. "Tap to flip"). */
  hint?: ReactNode;
  /** Where the card is from. */
  meta?: ReactNode;
  className?: string;
  /** Answers by swiping: "again" towards the start, "knew it" towards the end. */
  swipe?: { again: string; knew: string; onSwipe: (knew: boolean) => void };
  /** Changes with each card; the new card then takes the focus, so the keyboard and screen readers follow. */
  cardId?: string | number;
}) => {
  const button = useRef<HTMLButtonElement>(null);
  const flip = () => { play('turn'); onFlip(); };
  const drag = useSwipe((side: Side) => { if (flipped && swipe) swipe.onSwipe(side === 'end'); else flip(); });
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    button.current?.focus({ preventScroll: true });
  }, [cardId]);

  return (
    <div className={cn('relative pb-3 [perspective:1400px]', className)}>
      {/* The rest of the deck: two coloured cards fanned out underneath, like a real pile. */}
      <span aria-hidden="true" className="absolute inset-x-4 bottom-0 top-4 rotate-[4deg] rounded-[var(--radius-card)] bg-accent-400 rtl:-rotate-[4deg]" />
      <span aria-hidden="true" className="absolute inset-x-3 bottom-1 top-3 -rotate-[3deg] rounded-[var(--radius-card)] bg-brand-400 rtl:rotate-[3deg]" />
      <button ref={button} type="button" onClick={flip} aria-pressed={flipped} {...(swipe ? drag : {})}
        className={cn('group relative block w-full rounded-[var(--radius-card)] text-center focus-visible:outline-offset-4', swipe && 'touch-pan-y select-none')}>
        <span key={`${cardId ?? ''}${flipped ? 'back' : 'front'}`}
          className={cn('flip-in flex min-h-64 w-full flex-col items-center justify-center gap-3 rounded-[var(--radius-card)] p-6 shadow-[var(--shadow-lift)] transition-colors sm:min-h-72 sm:p-10',
            // Front: a white card. Back: solid blue, so turning it over is a clear reveal.
            flipped ? 'bg-brand-600 text-white [&_.text-muted]:text-white/75' : 'flashcard-face bg-surface')}>
          {children}
          {hint && <span className="rounded-xl bg-surface-2 px-3 py-1 text-xs font-bold text-muted">{hint}</span>}
          {meta && <span className="max-w-full truncate text-xs text-muted" dir="auto">{meta}</span>}
        </span>
        {swipe && flipped && (
          <>
            <SwipeStamp className="start-4 bg-accent-400 text-brand-950 opacity-(--swipe-end,0)"><Check className="size-5" weight="bold" />{swipe.knew}</SwipeStamp>
            <SwipeStamp className="end-4 bg-white text-brand-950 opacity-(--swipe-start,0)"><RotateCcw className="size-5" weight="bold" />{swipe.again}</SwipeStamp>
          </>
        )}
      </button>
    </div>
  );
};

/** The answer the card is heading for, on the edge that stays in view longest. */
const SwipeStamp = ({ className, children }: { className: string; children: ReactNode }) => (
  <span aria-hidden="true" className={cn('pointer-events-none absolute top-4 flex items-center gap-1.5 rounded-xl px-3.5 py-2 font-bold', className)}>{children}</span>
);
