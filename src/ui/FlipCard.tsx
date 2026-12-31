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
    <div className={cn('relative grid min-w-0 pb-4 [perspective:1400px]', className)}>
      {/* The rest of the deck lies straight under it: two more edges below. */}
      <span aria-hidden="true" className="absolute inset-x-5 bottom-0 top-8 rounded-[var(--radius-card)] bg-brand-300 dark:bg-brand-800" />
      <span aria-hidden="true" className="absolute inset-x-2.5 bottom-2 top-4 rounded-[var(--radius-card)] bg-brand-500" />
      <button ref={button} type="button" onClick={flip} aria-pressed={flipped} {...(swipe ? drag : {})}
        className={cn('group relative grid w-full min-w-0 rounded-[var(--radius-card)] text-center focus-visible:outline-offset-4', swipe && 'touch-pan-y select-none')}>
        <span key={`${cardId ?? ''}${flipped ? 'back' : 'front'}`}
          className={cn('flip-in flex min-h-68 w-full min-w-0 flex-col items-center justify-center gap-4 rounded-[var(--radius-card)] p-6 sm:min-h-80 sm:p-10',
            // Front: a white card. Back: solid blue, so turning it over is a clear reveal.
            flipped ? 'bg-brand-600 text-white [&_.text-muted]:text-white/75' : 'border-2 border-line bg-surface')}>
          {children}
          {hint && <span className="text-[0.9375rem] font-semibold text-link">{hint}</span>}
          {meta && <span className="max-w-full truncate text-[0.90625rem] text-muted" dir="auto">{meta}</span>}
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
