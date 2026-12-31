import { type ReactNode } from 'react';
import { Link } from 'react-router';
import { ChevronLeft } from '@/ui/icons';
import { cn } from '@/lib/cn';
import { HUES, TOOL_META, type Tool } from './tools';

/** Back to the page this one belongs to. */
export const BackLink = ({ to, label, className }: { to: string; label: string; className?: string }) => (
  <Link to={to} className={cn('-ms-1 inline-flex h-9 max-w-full items-center gap-1 rounded-lg pe-2 text-[0.9375rem] font-semibold text-muted hover:text-link', className)}>
    <ChevronLeft className="size-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
    <span className="truncate" dir="auto">{label}</span>
  </Link>
);

/** The actions beside a page's title: one blue, the others white on the band (pale where the title has no band). */
export const heroAction = (_tool: Tool, kind: 'primary' | 'secondary' | 'pale' = 'primary') => cn(
  'press relative inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl px-5 text-base font-semibold',
  kind === 'primary' ? 'bg-brand-600 text-white hover:bg-brand-700' : kind === 'pale' ? 'bg-surface-2 text-fg hover:bg-line' : 'bg-surface text-fg hover:bg-surface-2',
);

/** The top of a tool's page: its name and what you can do there, on the tool's own colour (the same as on its tile). The places in the menu have no colour of their own: there it is words on the page. */
export const ToolHero = ({ tool, title, subtitle, actions, stats, back, children, className }: {
  tool: Tool; title: ReactNode; subtitle?: ReactNode; actions?: ReactNode;
  /** Real numbers (cards due, exams coming). */
  stats?: ReactNode;
  back?: { to: string; label: string }; children?: ReactNode; className?: string;
}) => {
  const { icon: Icon, hue } = TOOL_META[tool], own = Boolean(back);
  return (
    <header className={className}>
      {back && <BackLink to={back.to} label={back.label} className="mb-2" />}
      <div className={cn('flex flex-wrap items-center gap-x-6 gap-y-4', own && cn('rounded-[1.6rem] p-4 sm:p-6 short:py-4', HUES[hue].field))}>
        <div className="flex min-w-0 flex-1 basis-72 items-center gap-4 sm:gap-5">
          {own && <span aria-hidden="true" className={cn('flex size-13 shrink-0 items-center justify-center self-start rounded-[1.1rem] text-white sm:size-18 sm:self-center sm:rounded-[1.4rem] short:size-14', HUES[hue].sign)}><Icon className="size-7 sm:size-9 short:size-7" weight="fill" /></span>}
          <div className="min-w-0 flex-1">
            <h1 className={cn('leading-[1.08]', own ? 'text-[1.7rem] sm:text-[2.3rem]' : 'text-[2rem] sm:text-[2.6rem]')} dir="auto">{title}</h1>
            {subtitle && <p className={cn('mt-1.5 max-w-[58ch]', own ? 'text-fg/80 sm:text-[1.0625rem]' : 'text-[1.0625rem] text-muted')}>{subtitle}</p>}
          </div>
        </div>
        {(actions || stats) && <div className="flex flex-wrap items-center gap-2">{stats}{actions}</div>}
      </div>
      {children}
    </header>
  );
};

/** The top of one thing's page (a lecture's map, an exam, an episode): the way back, its name, a line of detail, and actions. */
export const PageHeader = ({ tool, title, subtitle, back, actions, className, titleClassName, compact }: {
  title: ReactNode; subtitle?: ReactNode; back?: { to: string; label: string }; actions?: ReactNode;
  /** The tool it was made with: its sign stands before the name. */
  tool?: Tool; className?: string; titleClassName?: string;
  /** For pages whose content must be in sight at once: on phones the actions stand beside the back link. */
  compact?: boolean;
}) => {
  const meta = tool && TOOL_META[tool], Icon = meta?.icon;
  return (
  <header className={cn('space-y-1', compact && 'relative', className)}>
    {back && <BackLink to={back.to} label={back.label} />}
    <div className="flex flex-wrap items-start gap-x-4 gap-y-3">
      {Icon && <span aria-hidden="true" className={cn('flex size-12 shrink-0 items-center justify-center rounded-[1rem] text-white max-sm:hidden', HUES[meta.hue].sign)}><Icon className="size-6" weight="fill" /></span>}
      <div className="min-w-0 flex-1 basis-60 space-y-1">
        <h1 className={cn('text-3xl leading-tight sm:text-4xl', titleClassName)} dir="auto">{title}</h1>
        {subtitle && <div className="text-muted">{subtitle}</div>}
      </div>
      {actions && <div className={cn('flex flex-wrap items-center gap-2', compact && 'max-sm:absolute max-sm:end-0 max-sm:-top-1')}>{actions}</div>}
    </div>
  </header>
  );
};
