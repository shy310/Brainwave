import type { HTMLAttributes, Ref } from 'react';
import { cn } from '@/lib/cn';

/** Something you can pick up, press or answer: a question, a card, an episode. Never around a page's own text or form, and never inside another one. */
export const Card = ({ className, ref, ...rest }: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> }) => (
  <div ref={ref} className={cn('rounded-[var(--radius-card)] border-[1.5px] border-line bg-surface shadow-[var(--shadow-soft)]', className)} {...rest} />
);
