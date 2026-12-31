import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

/** Where something will be once the student has made it: what is missing, and the one thing to do about it. Words on the page, on one pale card, no picture. */
export const EmptyState = ({ title, body, action, className }: { title?: string; body: ReactNode; action?: ReactNode; className?: string }) => (
  <div className={cn('flex max-w-xl flex-col items-start gap-4 rounded-[1.5rem] bg-surface-2 p-5 sm:p-6 [&>*]:[--surface-2:var(--surface)]', className)}>
    <div>
      {title && <p className="text-xl font-extrabold leading-tight">{title}</p>}
      <p className="mt-1 [overflow-wrap:anywhere] text-muted">{body}</p>
    </div>
    {action}
  </div>
);
