import type { HTMLAttributes, Ref } from 'react';
import { cn } from '@/lib/cn';

export const Card = ({ className, ref, ...rest }: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> }) => (
  <div ref={ref} className={cn('rounded-[var(--radius-card)] bg-surface shadow-[var(--shadow-soft)] ring-1 ring-line/70', className)} {...rest} />
);
