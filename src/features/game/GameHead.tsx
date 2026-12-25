import { useEffect, type ReactNode } from 'react';
import { useLocation } from 'react-router';
import { useT } from '@/i18n';
import { cn } from '@/lib/cn';
import { BackLink } from '@/ui/PageHeader';
import { played } from './shelf';

/** The way back, the name of the game and what can be chosen beside it. On a low laptop screen it is all one row, so the board and the answers fit under it. */
export const GameHead = ({ name, back, children, className }: { name: string; back?: { to: string; label: string }; children?: ReactNode; className?: string }) => {
  const t = useT();
  const { pathname } = useLocation();
  useEffect(() => played.add(pathname), [pathname]);
  return (
    <div className="space-y-4 short:space-y-2 low:flex low:items-center low:gap-4 low:space-y-0">
      <BackLink to={back?.to ?? '/play'} label={back?.label ?? t.game.title} className="low:shrink-0" />
      <div className="flex flex-wrap items-center justify-between gap-3 low:min-w-0 low:flex-1">
        <h1 className={cn('text-2xl font-extrabold tracking-tight sm:text-3xl low:text-2xl', className)}>{name}</h1>
        {children}
      </div>
    </div>
  );
};
