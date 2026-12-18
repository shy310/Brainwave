import { cn } from '@/lib/cn';

/**
 * The app mark: Wave, the blue drop with the yellow sparkle (public/brand/mascot/front.svg).
 * Used where only a square fits: the compact header, the collapsed sidebar.
 */
export const LogoMark = ({ className }: { className?: string }) => (
  <img src="/brand/mascot/front.svg" alt="" aria-hidden="true" draggable={false}
    className={cn('size-8 shrink-0 select-none object-contain', className)} />
);

/**
 * The wordmark: the drop whose tail becomes the wave over "Brainwave" (public/brand/logo*.svg).
 * `tone="auto"` follows the theme (navy letters in light mode, white in dark mode);
 * `tone="onDark"` always uses white letters, for dark or coloured fields.
 */
export const Logo = ({ className, tone = 'auto' }: { className?: string; tone?: 'auto' | 'onDark' }) => (
  <span className={cn('inline-flex shrink-0 items-center', className)} dir="ltr">
    {tone === 'onDark' ? (
      <img src="/brand/logo-dark.svg" alt="BrainWave" draggable={false} className="h-8 w-auto select-none" />
    ) : (
      <>
        <img src="/brand/logo.svg" alt="BrainWave" draggable={false} className="h-8 w-auto select-none dark:hidden" />
        <img src="/brand/logo-dark.svg" alt="BrainWave" draggable={false} className="hidden h-8 w-auto select-none dark:block" />
      </>
    )}
  </span>
);
