import { cn } from '@/lib/cn';

/** How far something is, from 0 to 1. Blue while it goes on, yellow when it is finished. Say the number next to it, or give a `label`. */
export const Meter = ({ value, label, className }: { value: number; label?: string; className?: string }) => {
  const v = Math.min(1, Math.max(0, value));
  return (
    <span role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} className={cn('block h-1.5 overflow-hidden rounded-[3px] bg-line', className)}>
      <span className={cn('grows block h-full rounded-[3px] transition-[width] duration-500 ease-[var(--ease-out)] motion-reduce:transition-none', v >= 1 ? 'bg-accent-400' : 'bg-brand-600 dark:bg-brand-400')} style={{ width: `${v * 100}%` }} />
    </span>
  );
};
