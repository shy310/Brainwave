import { type ReactNode } from 'react';
import { Link } from 'react-router';
import { cn } from '@/lib/cn';
import { HUES, TOOL_META, type Tool } from '@/ui/tools';

/**
 * A tool as something to pick up: its colour, its sign, its name, and what is waiting there right now.
 * `wide`: it has a whole line to itself, so the words stand beside the sign; `phone`: only there it has one.
 */
export const Tile = ({ to, tool, title, body, now, wide }: { to: string; tool: Tool; title: string; body?: ReactNode; /** Something real is waiting: it is written strong. */ now?: boolean; wide?: boolean | 'phone' }) => {
  const { icon: Icon, hue } = TOOL_META[tool], c = HUES[hue];
  return (
    <Link to={to} className={cn('press group flex h-full min-w-0 gap-3 rounded-[var(--radius-card)] bg-surface-2 p-4 focus-visible:outline-offset-4',
      wide === 'phone' ? 'items-center gap-x-4 md:flex-col md:items-stretch big:flex-col big:items-stretch' : wide ? 'items-center gap-x-4 big:flex-col big:items-stretch' : 'flex-col')}>
      <span aria-hidden="true" className={cn('flex size-12 shrink-0 items-center justify-center rounded-xl text-white', c.sign)}><Icon className="size-6" /></span>
      {/* The names start at one height, however long the words below them are. */}
      <span className="min-w-0 leading-snug">
        <span className="block text-[1.15rem] font-extrabold leading-tight tracking-tight [overflow-wrap:anywhere] group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4">{title}</span>
        {body && <span className={cn('mt-1 line-clamp-2 text-[0.9375rem]', now ? 'font-bold' : 'text-fg/80')} dir="auto">{body}</span>}
      </span>
    </Link>
  );
};
