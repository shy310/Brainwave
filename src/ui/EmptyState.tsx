import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

/** Where something will be once the student has made it: what is missing, and the one thing to do about it. Words on the page, no box and no picture. */
export const EmptyState = ({ title, body, action, className }: { title?: string; body: ReactNode; action?: ReactNode; className?: string }) => (
  <div className={cn('flex max-w-xl flex-col items-start gap-4 border-t-2 border-fg pt-5', className)}>
    <div>
      {title && <p className="text-xl font-extrabold leading-tight">{title}</p>}
      <p className="mt-1 [overflow-wrap:anywhere] text-muted">{body}</p>
    </div>
    {action}
  </div>
);
