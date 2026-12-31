import type { ReactNode } from 'react';
import { CircleAlert, CircleCheck, Info } from '@/ui/icons';
import { cn } from '@/lib/cn';

const TONES = {
  info: { box: 'bg-surface-2 text-fg', icon: Info, ink: 'text-link' },
  error: { box: 'bg-rose-50 text-rose-900 dark:bg-rose-950 dark:text-rose-100', icon: CircleAlert, ink: 'text-rose-600 dark:text-rose-300' },
  success: { box: 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-100', icon: CircleCheck, ink: 'text-emerald-600 dark:text-emerald-300' },
};

/** A message in the page. Each tone has its own icon, so it never relies on colour alone. */
export const Alert = ({ tone = 'info', children, className }: { tone?: keyof typeof TONES; children: ReactNode; className?: string }) => {
  const { box, icon: Icon, ink } = TONES[tone];
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={cn('flex gap-3 rounded-xl px-4 py-3 text-[0.9375rem]', box, className)}>
      <Icon className={cn('mt-0.5 size-5 shrink-0', ink)} weight="bold" aria-hidden="true" />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
};
