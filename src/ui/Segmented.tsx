import { useLayoutEffect, useRef, useState } from 'react';
import type { IconType } from '@/ui/icons';
import { cn } from '@/lib/cn';

interface Option<T extends string> { value: T; label: string; icon?: IconType; /** A sign made of lines (plus, minus): two tones would turn it into a block. */ sign?: boolean }

/** Accessible single-choice toggle group (radio semantics). The highlight slides to the chosen option. */
export const Segmented = <T extends string>({ value, options, onChange, label, scroll, fill, even = true, pairs }: {
  value: T; options: Option<T>[]; onChange: (v: T) => void; label: string;
  /** Stay on one line (inside a container that scrolls sideways) instead of wrapping. */
  scroll?: boolean;
  /** Fill the width on a computer too (on a phone it always does) with equal segments (for a few short labels). */
  fill?: boolean;
  /** `false`: segments as wide as their words need, so a long one doesn't break. */
  even?: boolean;
  /** Two in a row on a phone, so the last of four doesn't stand alone. */
  pairs?: boolean;
}) => {
  /** With icons on a phone, each word stands under its icon: next to it there is no room for it. */
  const stacked = Boolean(fill && options.every((o) => o.icon));
  const group = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState<{ left: number; top: number; width: number; height: number } | null>(null);

  // Measure the chosen option so the highlight can move to it (works in both directions and when wrapping).
  useLayoutEffect(() => {
    const measure = () => {
      const el = group.current?.querySelector<HTMLElement>('[aria-checked="true"]');
      if (el) setPill({ left: el.offsetLeft, top: el.offsetTop, width: el.offsetWidth, height: el.offsetHeight });
    };
    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    if (group.current) ro?.observe(group.current);
    return () => ro?.disconnect();
  }, [value, options.length]);

  return (
    <div ref={group} role="radiogroup" aria-label={label} className={cn('relative gap-1 rounded-xl bg-surface-2 p-1', fill ? cn('grid w-full grid-flow-col big:grid-flow-row', even ? 'auto-cols-fr' : 'auto-cols-[minmax(max-content,1fr)]') : pairs ? 'grid grid-cols-2 sm:inline-flex' : scroll ? 'inline-flex' : 'flex sm:inline-flex', stacked && 'max-sm:auto-cols-[minmax(max-content,1fr)] max-sm:gap-0', !fill && (scroll ? 'flex-nowrap whitespace-nowrap' : 'flex-wrap'))}>
      {pill && (
        <span aria-hidden="true" className={cn('pointer-events-none absolute rounded-lg bg-fg transition-[left,top,width,height] duration-[260ms] ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none')}
          style={{ left: pill.left, top: pill.top, width: pill.width, height: pill.height }} />
      )}
      {options.map(o => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            'relative inline-flex min-h-10 items-center gap-2 rounded-lg text-[0.9375rem] font-semibold transition-colors duration-200',
            fill ? 'min-w-0 justify-center px-2' : 'px-3', !fill && !scroll && 'justify-center max-sm:flex-auto',
            stacked && 'max-sm:min-h-12 max-sm:flex-col max-sm:gap-1 max-sm:px-1 max-sm:text-xs',
            value === o.value ? 'text-bg' : 'text-muted hover:text-fg',
            !pill && value === o.value && 'bg-fg',
          )}
        >
          {o.icon && <o.icon className="size-[18px] shrink-0" weight={value === o.value && !o.sign ? 'bold' : 'bold'} aria-hidden="true" />}
          <span className={cn(fill && 'min-w-0 text-center leading-tight [overflow-wrap:anywhere]')}>{o.label}</span>
        </button>
      ))}
    </div>
  );
};
