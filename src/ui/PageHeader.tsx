import { type ReactNode } from 'react';
import { Link } from 'react-router';
import { ChevronLeft } from '@/ui/icons';
import { cn } from '@/lib/cn';
import type { Tool } from './tools';

/** Back to the page this one belongs to. */
export const BackLink = ({ to, label, className }: { to: string; label: string; className?: string }) => (
  <Link to={to} className={cn('-ms-1 inline-flex h-9 max-w-full items-center gap-1 rounded-lg pe-2 text-[15px] font-semibold text-muted hover:text-link', className)}>
    <ChevronLeft className="size-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
    <span className="truncate" dir="auto">{label}</span>
  </Link>
);

/** The actions beside a page's title: one blue, the others pale. */
export const heroAction = (_tool: Tool, kind: 'primary' | 'secondary' = 'primary') => cn(
  'press relative inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl px-5 text-base font-semibold',
  kind === 'primary' ? 'bg-brand-600 text-white hover:bg-brand-700' : 'bg-surface-2 text-fg hover:bg-line',
);

/** The top of a tool's page: its name, and what you can do there. No box and no picture: the page's own content is what you came for. */
export const ToolHero = ({ title, subtitle, actions, stats, back, children, className }: {
  tool?: Tool; title: ReactNode; subtitle?: ReactNode; actions?: ReactNode;
  /** Real numbers (cards due, exams coming). */
  stats?: ReactNode;
  back?: { to: string; label: string }; children?: ReactNode; className?: string;
}) => (
  <header className={className}>
    {back && <BackLink to={back.to} label={back.label} className="mb-1" />}
    <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
      <div className="min-w-0 flex-1 basis-72">
        <h1 className="text-[2rem] leading-[1.08] sm:text-[2.6rem]" dir="auto">{title}</h1>
        {subtitle && <p className="mt-1.5 max-w-[58ch] text-[17px] text-muted">{subtitle}</p>}
      </div>
      {(actions || stats) && <div className="flex flex-wrap items-center gap-2">{stats}{actions}</div>}
    </div>
    {children}
  </header>
);

/** The top of one thing's page (a lecture's map, an exam, an episode): the way back, its name, a line of detail, and actions. */
export const PageHeader = ({ title, subtitle, back, actions, className, titleClassName, compact }: {
  title: ReactNode; subtitle?: ReactNode; back?: { to: string; label: string }; actions?: ReactNode;
  tool?: Tool; className?: string; titleClassName?: string;
  /** For pages whose content must be in sight at once: on phones the actions stand beside the back link. */
  compact?: boolean;
}) => (
  <header className={cn('space-y-1', compact && 'relative', className)}>
    {back && <BackLink to={back.to} label={back.label} />}
    <div className="flex flex-wrap items-start gap-x-4 gap-y-3">
      <div className="min-w-0 flex-1 basis-60 space-y-1">
        <h1 className={cn('text-3xl leading-tight sm:text-4xl', titleClassName)} dir="auto">{title}</h1>
        {subtitle && <div className="text-muted">{subtitle}</div>}
      </div>
      {actions && <div className={cn('flex flex-wrap items-center gap-2', compact && 'max-sm:absolute max-sm:end-0 max-sm:-top-1')}>{actions}</div>}
    </div>
  </header>
);
