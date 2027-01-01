import { useId, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { ChevronDown, ChevronRight, type IconType } from '@/ui/icons';
import { cn } from '@/lib/cn';

/** A group of rows on one pale card, under a heading. */
export const ListSection = ({ title, footer, children, className }: { title?: string; footer?: ReactNode; children: ReactNode; className?: string }) => {
  const id = useId();
  return (
    <section aria-labelledby={title ? id : undefined} className={cn('space-y-3', className)}>
      {title && <h2 id={id} className="text-xl font-extrabold">{title}</h2>}
      <div className="rounded-[var(--radius-card)] bg-surface-2 px-4"><div className="lines [--from:2.25rem] [--surface-2:var(--surface)]">
        {children}
      </div></div>
      {footer && <div className="text-sm text-muted">{footer}</div>}
    </section>
  );
};

interface RowBase {
  icon?: IconType;
  label: ReactNode;
  /** The current value, shown at the end of the row. */
  value?: ReactNode;
  /** Red text for destructive rows. */
  danger?: boolean;
  /** Extra line under the label. */
  hint?: ReactNode;
}

const RowInner = ({ icon: Icon, label, value, danger, hint, trailing }: RowBase & { trailing?: ReactNode }) => (
  <>
    {Icon && (
      <Icon className={cn('size-6 shrink-0', danger ? 'text-rose-600 dark:text-rose-300' : 'text-link')} weight="bold" aria-hidden="true" />
    )}
    {/* Wide enough for a long word (Russian). On the smallest phones the value stands under it, so neither is cut. */}
    <span className="min-w-[6.5rem] flex-1">
      <span className={cn('block font-semibold', danger && 'text-rose-600 dark:text-rose-300')}>{label}</span>
      {hint && <span className="mt-1 block text-sm text-muted">{hint}</span>}
    </span>
    {value != null && <span className="min-w-0 max-w-[45%] line-clamp-2 [overflow-wrap:anywhere] text-end text-sm text-muted max-[21.1875rem]:order-last max-[21.1875rem]:w-full max-[21.1875rem]:max-w-none max-[21.1875rem]:whitespace-normal max-[21.1875rem]:text-start">{value}</span>}
    {trailing}
  </>
);

const rowClass = 'flex max-[21.1875rem]:flex-wrap min-h-14 w-full items-center gap-3 py-2 text-start hover:text-link focus-visible:-outline-offset-2';

/** A row that opens something (a link or an action), with a chevron. */
export const ListRow = (props: RowBase & ({ to: string; onClick?: never } | { onClick: () => void; to?: never }) & { chevron?: boolean }) => {
  const { to, onClick, chevron = true, ...base } = props;
  const trailing = chevron ? <ChevronRight className="size-4 shrink-0 text-muted rtl:rotate-180" aria-hidden="true" /> : null;
  return to
    ? <Link to={to} className={rowClass}><RowInner {...base} trailing={trailing} /></Link>
    : <button type="button" onClick={onClick} className={rowClass}><RowInner {...base} trailing={trailing} /></button>;
};

/** A row with no action: a label and whatever control or value sits at its end. */
export const ListItem = ({ children, ...base }: RowBase & { children?: ReactNode }) => (
  <div className="flex min-h-14 items-center gap-3 py-2 max-[21.1875rem]:flex-wrap"><RowInner {...base} trailing={children} /></div>
);

/** A row that opens in place to show its editor ("the list is the editor"). */
export const ExpandRow = ({ children, defaultOpen = false, ...base }: RowBase & { children: ReactNode; defaultOpen?: boolean }) => {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  return (
    <div>
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)} className={rowClass}>
        <RowInner {...base} trailing={<ChevronDown className={cn('size-4 shrink-0 text-muted transition-transform duration-200', open && 'rotate-180')} aria-hidden="true" />} />
      </button>
      {/* Grid-rows trick: the panel's height animates from 0 to its content. */}
      <div id={id} className={cn('grid transition-[grid-template-rows] duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)]', open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}>
        <div className="overflow-hidden" inert={!open}>
          <div className="pb-4 pt-1 ps-9 max-sm:ps-0">{children}</div>
        </div>
      </div>
    </div>
  );
};
