import { useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { ChevronLeft } from '@/ui/icons';
import { cn } from '@/lib/cn';
import { LiveWave, type Expression } from './LiveWave';
import { TOOL_META, type Tool } from './tools';
import { ToolArt } from './ToolArt';

/** Back to the page this one belongs to: a quiet pill whose arrow nudges on hover. */
export const BackLink = ({ to, label, className }: { to: string; label: string; className?: string }) => (
  <Link to={to} className={cn('group -ms-2.5 max-sm:-mt-3 inline-flex h-9 max-w-full items-center gap-1 rounded-full px-2.5 text-sm font-semibold text-muted transition-colors duration-200 hover:bg-surface-2 hover:text-fg', className)}>
    <ChevronLeft className="size-4 shrink-0 transition-transform duration-200 ease-[var(--ease-out)] group-hover:-translate-x-0.5 rtl:rotate-180 rtl:group-hover:translate-x-0.5" aria-hidden="true" />
    <span className="truncate" dir="auto">{label}</span>
  </Link>
);

/**
 * The actions in a tool's masthead: the main one is the raised blue key,
 * others are white keys with a line lip.
 */
export const heroAction = (_tool: Tool, kind: 'primary' | 'secondary' = 'primary') => cn(
  'btn-lip relative inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full px-5 text-sm font-bold transition-[background-color,box-shadow,transform] duration-[var(--dur-press)] ease-out',
  kind === 'primary'
    ? 'bg-brand-600 text-white [--lip:var(--color-brand-800)] hover:bg-brand-700'
    : 'bg-surface-2 text-fg [--lip:var(--line)] hover:bg-brand-100 dark:hover:bg-brand-800',
);

/** The tile settles in only the first time a tool's page is opened in a visit; after that the page just appears. */
const useFirstVisit = (key: string) => useState(() => {
  try {
    const k = `bw.seen.${key}`;
    if (sessionStorage.getItem(k)) return false;
    sessionStorage.setItem(k, '1');
    return true;
  } catch { return false; }
})[0];

/** How Wave looks beside each tool's masthead. */
const TOOL_FACE: Record<Tool, Expression> = {
  home: 'happy', learn: 'happy', lectures: 'happy', tutor: 'wink', videos: 'starry', podcasts: 'love',
  review: 'thinking', practice: 'determined', exams: 'determined', calendar: 'neutral', schedule: 'neutral',
  games: 'laughing', groups: 'happy', grader: 'thinking', search: 'surprised', settings: 'wink',
  conceptMap: 'thinking', cheatSheet: 'starry', words: 'happy',
};

/**
 * A tool's masthead (Lectures, Videos, Exams…): one white bubble with the
 * title in the display face, a line about the tool, the page's actions and any
 * stat stickers; at its end the tool's illustrated icon on a soft disc of its
 * colour, with Wave peeking from behind it (eyes on the pointer; tap for a
 * reaction). Compact, so the page's own content starts high.
 */
export const ToolHero = ({ tool, title, subtitle, actions, stats, back, children, className }: {
  tool: Tool; title: ReactNode; subtitle?: ReactNode; actions?: ReactNode;
  /** Stickers with real numbers (e.g. cards due, exams coming). */
  stats?: ReactNode;
  back?: { to: string; label: string }; children?: ReactNode; className?: string;
}) => {
  const meta = TOOL_META[tool];
  const first = useFirstVisit(tool);
  return (
    <div className="space-y-3">
      {back && <BackLink to={back.to} label={back.label} />}
      <header className={cn('relative min-h-32 overflow-hidden rounded-[var(--radius-field)] bg-surface p-5 shadow-[var(--shadow-soft)] ring-1 ring-line/70 sm:min-h-44 sm:p-7 low:min-h-32 low:py-5', className)}>
        <span className={cn('masthead-tile pointer-events-none absolute -end-6 -top-6 flex size-28 min-[360px]:size-32 items-center justify-center rounded-full sm:-end-4 sm:top-1/2 sm:size-48 sm:-translate-y-1/2', meta.soft, first && 'masthead-first')} aria-hidden="true">
          <ToolArt tool={tool} size={64} className="max-[359px]:size-12! -translate-x-2 translate-y-2 sm:size-24! sm:translate-0 rtl:translate-x-2" />
          <svg viewBox="0 0 20 20" className="masthead-spark absolute start-6 top-8 size-4 sm:start-4 sm:top-6 sm:size-6">
            <path d="M10 0 q1.6 8.4 10 10 q-8.4 1.6 -10 10 q-1.6 -8.4 -10 -10 q8.4 -1.6 10 -10 z" fill={meta.spark} />
          </svg>
        </span>
        <LiveWave expression={TOOL_FACE[tool]} follow interactive size={40}
          className="mascot-live absolute end-3 top-[5.25rem] min-[360px]:end-[5.5rem] min-[360px]:top-[4.25rem] sm:end-40 sm:top-auto sm:bottom-5 sm:size-14" />
        <div className="relative min-w-0 sm:pe-56">
          <div className="space-y-1.5">
            {/* On a phone the words flow around the picture, and have the whole width under it. */}
            <span className="float-right h-[6.25rem] w-[4.5rem] min-[360px]:h-[5.5rem] min-[360px]:w-28 sm:hidden rtl:float-left" aria-hidden="true" />
            <h1 className="text-[1.6rem] font-extrabold leading-[1.02] min-[360px]:text-[2rem] sm:text-5xl" dir="auto">{title}</h1>
            {subtitle && <p className="max-w-[60ch] text-base text-muted sm:text-lg">{subtitle}</p>}
          </div>
        </div>
        {(actions || stats || children) && (
          <div className="relative mt-4 space-y-3 sm:pe-56">
            {(actions || stats) && (
              <div className="flex flex-wrap items-center gap-2">
                {actions}
                {stats && <span className="flex flex-wrap items-center gap-2 sm:ms-2">{stats}</span>}
              </div>
            )}
            {children}
          </div>
        )}
      </header>
    </div>
  );
};

/**
 * The header of an item's page (a lecture, an episode, an exam): back to its
 * tool, the title in the display face, a line of detail, and actions.
 */
export const PageHeader = ({ title, subtitle, back, actions, tool, className, titleClassName, compact }: {
  title: ReactNode; subtitle?: ReactNode; back?: { to: string; label: string }; actions?: ReactNode;
  /** A small badge of the tool the item belongs to, before the title. */
  tool?: Tool; className?: string; titleClassName?: string;
  /** For pages whose content must be in sight at once: on phones the actions stand beside the back link, without the badge. */
  compact?: boolean;
}) => {
  const meta = tool ? TOOL_META[tool] : null;
  return (
    <header className={cn('space-y-3', compact && 'relative', className)}>
      {back && <BackLink to={back.to} label={back.label} />}
      <div className="flex flex-wrap items-start gap-x-4 gap-y-3">
        {meta && (
          <ToolArt tool={tool!} size={48} className={cn('mt-0.5', compact && 'max-sm:hidden')} />
        )}
        <div className="min-w-0 flex-1 basis-60 space-y-1">
          <h1 className={cn('text-3xl font-extrabold leading-tight sm:text-4xl', titleClassName)} dir="auto">{title}</h1>
          {subtitle && <div className="text-muted">{subtitle}</div>}
        </div>
        {actions && <div className={cn('flex flex-wrap items-center gap-2', compact && 'max-sm:absolute max-sm:end-0 max-sm:-top-3.5')}>{actions}</div>}
      </div>
    </header>
  );
};
