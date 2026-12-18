import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

/**
 * A flashcard on top of its deck. Tapping it turns it over: the new side turns
 * in from the edge (a quick rotate, a fade under reduced motion). Only the side
 * showing is rendered, so screen readers and tests read just that side.
 * The cards underneath peek out below, so it reads as a deck.
 */
export const FlipCard = ({ flipped, onFlip, children, hint, meta, className }: {
  flipped: boolean; onFlip: () => void; children: ReactNode;
  /** Small line under the content (e.g. "Tap to flip"). */
  hint?: ReactNode;
  /** Where the card is from. */
  meta?: ReactNode;
  className?: string;
}) => (
  <div className={cn('relative pb-3 [perspective:1400px]', className)}>
    {/* The rest of the deck, peeking out under the top card. */}
    {/* The rest of the deck: two coloured cards fanned out underneath, like a real pile. */}
    <span aria-hidden="true" className="absolute inset-x-4 bottom-0 top-4 rotate-[4deg] rounded-[2rem] bg-accent-400 rtl:-rotate-[4deg]" />
    <span aria-hidden="true" className="absolute inset-x-3 bottom-1 top-3 -rotate-[3deg] rounded-[2rem] bg-brand-400 rtl:rotate-[3deg]" />
    <button type="button" onClick={onFlip} aria-pressed={flipped}
      className="group relative block w-full rounded-[var(--radius-card)] text-center focus-visible:outline-offset-4">
      <span key={flipped ? 'back' : 'front'}
        className={cn('flip-in flex min-h-64 w-full flex-col items-center justify-center gap-3 rounded-[2rem] p-6 shadow-[var(--shadow-lift)] transition-colors sm:min-h-72 sm:p-10',
          // Front: a white card. Back: solid blue, so turning it over is a clear reveal.
          flipped ? 'bg-brand-600 text-white [&_.text-muted]:text-white/75' : 'flashcard-face bg-surface')}>
        {children}
        {hint && <span className="rounded-full bg-surface-2 px-3 py-1 text-xs font-bold text-muted">{hint}</span>}
        {meta && <span className="max-w-full truncate text-xs text-muted" dir="auto">{meta}</span>}
      </span>
    </button>
  </div>
);
