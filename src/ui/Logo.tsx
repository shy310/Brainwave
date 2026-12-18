import { cn } from '@/lib/cn';

/** The app mark: the app icon (Wave's face filling a rounded tile), as in the header. */
export const LogoMark = ({ className }: { className?: string }) => (
  <img src="/icons/icon-192.png" alt="" aria-hidden="true" draggable={false}
    className={cn('size-8 shrink-0 select-none rounded-[28%] shadow-[0_2px_6px_rgb(11_37_89/0.18)]', className)} />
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
