import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

/** The white sheet a page outside the app stands on: the pale ground around it is the same as around the app itself. */
export const Paper = ({ children, className }: { children: ReactNode; className?: string }) => (
  <div className={cn('rounded-[1.75rem] bg-surface p-5 sm:p-9', className)}>{children}</div>
);
