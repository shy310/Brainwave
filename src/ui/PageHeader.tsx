import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { Link } from 'react-router';
import { ChevronLeft } from '@/ui/icons';
import { cn } from '@/lib/cn';
import { playArrival } from '@/app/signs';
import { HUES, TOOL_META, type Tool } from './tools';

/** Back to the page this one belongs to. */
export const BackLink = ({ to, label, className }: { to: string; label: string; className?: string }) => (
  <Link to={to} className={cn('-ms-1 inline-flex min-h-9 [&:has(+header)]:mb-1 [&:has(+h1)]:mb-1 max-w-full items-center gap-1 rounded-lg pe-2 text-[0.9375rem] font-semibold text-muted hover:text-link', className)}>
    <ChevronLeft className="size-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
    <span className="line-clamp-2 [overflow-wrap:anywhere]" dir="auto">{label}</span>
  </Link>
);

/** The sign of the tool, before its name. It arrives with the movement of the one that was clicked. */
const ToolSign = ({ tool, className }: { tool: Tool; className: string }) => {
  const { icon: Icon, hue } = TOOL_META[tool], sign = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => playArrival(sign.current), []);
  return <span ref={sign} aria-hidden="true" className={cn('flex size-12 shrink-0 items-center justify-center rounded-xl text-white', HUES[hue].sign, className)}><Icon className="size-6" /></span>;
};

/** The actions beside a page's title: one blue, the others white on the band (pale where the title has no band). */
export const heroAction = (_tool: Tool, kind: 'primary' | 'secondary' | 'pale' = 'primary') => cn(
  'press relative inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl px-4 text-base font-semibold',
  kind === 'primary' ? 'bg-brand-600 text-white hover:bg-brand-700' : kind === 'pale' ? 'bg-surface-2 text-fg hover:bg-line' : 'bg-surface text-fg hover:bg-surface-2',
);

/** The top of a tool's page: its name and what you can do there, on the tool's own colour (the same as on its tile). The places in the menu have no colour of their own: there it is words on the page. */
export const ToolHero = ({ tool, title, subtitle, actions, stats, back, children, className }: {
  tool: Tool; title: ReactNode; subtitle?: ReactNode; actions?: ReactNode;
  /** Real numbers (cards due, exams coming). */
  stats?: ReactNode;
  back?: { to: string; label: string }; children?: ReactNode; className?: string;
}) => {
  const own = Boolean(back);
  return (
    <header className={className}>
      {back && <BackLink to={back.to} label={back.label} className="mb-2" />}
      <div className={cn('flex flex-wrap items-center gap-x-6 gap-y-4', own && 'card short:py-4')}>
        {/* The sign stands in one line with the name; on a phone the words below start at the card's edge, so all of it has one side. */}
        <div className={cn('grid min-w-0 flex-1 basis-72 items-center', own && 'grid-cols-[auto_minmax(0,1fr)] gap-x-3 sm:items-start sm:gap-x-4')}>
          {own && <ToolSign tool={tool} className="sm:row-span-2 sm:size-14" />}
          <h1 className="min-w-0 text-title" dir="auto">{title}</h1>
          {subtitle && <p className={cn('max-w-[58ch]', own ? 'max-sm:col-span-2 max-sm:mt-3 text-fg/80 sm:text-[1.0625rem]' : 'mt-1 text-[1.0625rem] text-muted')}>{subtitle}</p>}
        </div>
        {(actions || stats) && <div className={cn('max-sm:w-full', own ? 'even' : 'flex flex-wrap items-center gap-2')}>{stats}{actions}</div>}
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
  return (
  <header className={cn('space-y-1', compact && 'relative', className)}>
    {back && <BackLink to={back.to} label={back.label} />}
    <div className={cn('flex flex-wrap gap-x-4 gap-y-3', subtitle ? 'items-start' : 'items-center')}>
      {tool && <ToolSign tool={tool} className="max-sm:hidden" />}
      <div className="min-w-0 flex-1 basis-60 space-y-1">
        <h1 className={cn('text-title', titleClassName)} dir="auto">{title}</h1>
        {subtitle && <div className="text-muted">{subtitle}</div>}
      </div>
      {actions && <div className={cn('flex flex-wrap items-center gap-2', compact && 'max-sm:absolute max-sm:end-0 max-sm:-top-1')}>{actions}</div>}
    </div>
  </header>
  );
};
