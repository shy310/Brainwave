import { type ReactNode } from 'react';
import { Link } from 'react-router';
import { cn } from '@/lib/cn';
import { HUES, TOOL_META, type Tool } from '@/ui/tools';

/** A tool as something to pick up: its colour, its sign, its name, and what is waiting there right now. */
export const Tile = ({ to, tool, title, body, now, wide }: { to: string; tool: Tool; title: string; body?: ReactNode; /** Something real is waiting: it is written strong. */ now?: boolean; wide?: boolean }) => {
  const { icon: Icon, hue } = TOOL_META[tool], c = HUES[hue];
  return (
    <Link to={to} className={cn('press group flex h-full min-w-0 gap-3 rounded-[1.25rem] p-4 focus-visible:outline-offset-4', wide ? 'items-center' : 'flex-col sm:p-5', c.field)}>
      <span aria-hidden="true" className={cn('flex size-12 shrink-0 items-center justify-center rounded-2xl text-white', c.sign)}><Icon className="size-6" weight="fill" /></span>
      <span className={cn('min-w-0 leading-snug', !wide && 'mt-auto pt-2')}>
        <span className="block text-[1.15rem] font-extrabold leading-tight tracking-tight [overflow-wrap:anywhere] group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4">{title}</span>
        {body && <span className={cn('mt-1 line-clamp-2 block text-[0.9375rem]', now ? 'font-bold' : 'text-fg/80')} dir="auto">{body}</span>}
      </span>
    </Link>
  );
};
