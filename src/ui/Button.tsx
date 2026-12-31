import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Spinner } from './Spinner';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'white' | 'onColor';
type Size = 'sm' | 'md' | 'lg' | 'xl' | 'icon';

// Flat: blue is the next thing to do, pale blue is everything beside it. A press moves the button down (`.press`).
const VARIANTS: Record<Variant, string> = {
  primary: 'bg-brand-600 text-white hover:bg-brand-700',
  secondary: 'bg-surface-2 text-fg ring-1 ring-inset ring-line hover:bg-line',
  ghost: 'text-fg hover:bg-surface-2',
  danger: 'bg-rose-600 text-white hover:bg-rose-700',
  // On navy or blue: white for the main action, an outlined one beside it.
  white: 'bg-white text-brand-950 hover:bg-brand-100',
  onColor: 'text-white ring-2 ring-inset ring-white/60 hover:bg-white/12',
};
const SIZES: Record<Size, string> = {
  sm: 'min-h-10 px-3.5 text-[0.9375rem] gap-1.5',
  md: 'min-h-12 px-5 text-base gap-2',
  lg: 'min-h-12 px-6 text-base gap-2',
  xl: 'min-h-14 px-7 text-lg gap-2.5',
  // Only an icon (needs an aria-label): a full 44 px target for fingers.
  icon: 'size-10 shrink-0 pointer-coarse:size-11',
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  icon?: ReactNode;
  block?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', loading, icon, block, className, children, disabled, type = 'button', ...rest }, ref) => (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        'press relative inline-flex items-center justify-center rounded-xl py-1.5 text-center font-semibold leading-tight select-none',
        'disabled:opacity-50 disabled:pointer-events-none',
        VARIANTS[variant], SIZES[size], block && 'w-full', className,
      )}
      {...rest}
    >
      {loading ? <Spinner className="size-4" /> : icon}
      {children}
    </button>
  ),
);
Button.displayName = 'Button';
