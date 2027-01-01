import { useId, useRef, useState, type ButtonHTMLAttributes, type ReactNode, type RefObject } from 'react';
import { cn } from '@/lib/cn';
import { Pop, menuKeys } from './Pop';

export interface MenuItem { label: string; icon?: ReactNode; onSelect: () => void; danger?: boolean }

/** Draws the button that opens it; it must forward `ref` and spread `props`. */
export type MenuTrigger = (p: { ref: RefObject<HTMLButtonElement | null>; props: ButtonHTMLAttributes<HTMLButtonElement> }) => ReactNode;

/**
 * A button that opens a short list of actions (menu-button pattern): arrow keys
 * move, Enter picks, Escape or a click outside closes and returns focus.
 */
export const Menu = ({ label, items, align = 'start', trigger }: { label: string; items: MenuItem[]; align?: 'start' | 'end'; trigger: MenuTrigger }) => {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const id = useId();
  const close = (back = true) => { setOpen(false); if (back) button.current?.focus(); };

  return (
    <>
      {trigger({ ref: button, props: { 'aria-haspopup': 'menu', 'aria-expanded': open, 'aria-controls': open ? id : undefined, onClick: () => setOpen((v) => !v) } })}
      <Pop anchor={button} open={open} onClose={close} align={align} role="menu" label={label} id={id} focus='[role="menuitem"]' className="min-w-52 p-1.5">
        <div role="none" onKeyDown={menuKeys}>
          {items.map((it) => (
            <button key={it.label} type="button" role="menuitem" tabIndex={-1}
              onClick={() => { close(); it.onSelect(); }}
              className={cn('flex w-full items-center gap-2.5 rounded-xl px-3 py-3 text-start text-[0.9375rem] font-semibold outline-none hover:bg-surface-2 focus-visible:bg-surface-2',
                it.danger && 'text-rose-600 dark:text-rose-300')}>
              <span className="text-muted [&>svg]:size-5" aria-hidden="true">{it.icon}</span>{it.label}
            </button>
          ))}
        </div>
      </Pop>
    </>
  );
};
