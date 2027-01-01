import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/cn';
import { animateOut, resetAnimations } from './motion';
import { popPlace } from './popPlace';

/** The ones that are open, the newest last: Escape closes one at a time. */
const openNow: object[] = [];

/** Its edge, ground and shadow: the same for everything that opens from a button or a right click. */
export const POP_LOOK = 'rounded-xl border-[1.5px] border-line bg-surface text-fg shadow-[var(--shadow-float)]';

/**
 * Whatever opens from a button: a menu, a small form. It stands right at its button, below it or above it, wherever
 * there is room, and always whole inside the screen (src/ui/popPlace.ts). It grows out of the button and goes back
 * into it. Escape or a click outside closes it. It lies over the page, so no box with its own scrolling cuts it off.
 */
export const Pop = ({ anchor, open, onClose, align = 'start', role, label, id, className, focus, children }: {
  anchor: RefObject<HTMLElement | null>; open: boolean;
  /** `back`: the button gets the focus again. */
  onClose: (back: boolean) => void;
  align?: 'start' | 'end'; role: 'menu' | 'dialog'; label: string; id?: string; className?: string;
  /** What gets the focus when it opens. */
  focus: string; children: ReactNode;
}) => {
  const box = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(open);
  if (open && !shown) setShown(true);
  const close = useRef(onClose);
  useEffect(() => { close.current = onClose; });

  // Before the first paint, and again whenever something in it changed.
  useLayoutEffect(() => {
    const el = box.current, from = anchor.current;
    if (!open || !el || !from) return;
    const put = () => {
      el.style.maxHeight = '';
      const a = from.getBoundingClientRect(), rtl = getComputedStyle(from).direction === 'rtl';
      const p = popPlace({
        from: a, pop: { width: el.offsetWidth, height: el.offsetHeight }, screen: { width: document.documentElement.clientWidth, height: window.innerHeight }, rtl, align,
        // In the narrow menu of a computer the keys stand on top of each other: beside it, nothing there is covered.
        beside: Boolean(from.closest('[data-rail]')) && window.matchMedia('(min-width: 64rem)').matches,
      });
      Object.assign(el.style, { left: `${p.left}px`, top: `${p.top}px`, maxHeight: `${p.maxHeight}px`, transformOrigin: `${a.left + a.width / 2 - p.left}px ${a.top + a.height / 2 - p.top}px` });
    };
    put();
    window.addEventListener('resize', put);
    window.addEventListener('scroll', put, { passive: true });
    return () => { window.removeEventListener('resize', put); window.removeEventListener('scroll', put); };
  });

  // A press in something that opened from this one (a menu in a menu) is still inside: React passes it on, also from there.
  const inside = useRef(false);
  useEffect(() => {
    if (!open) return;
    const me = {};
    openNow.push(me);
    box.current?.querySelector<HTMLElement>(focus)?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (openNow.at(-1) !== me) return;
      if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); close.current(true); return; }
      if (e.key !== 'Tab') return;
      // It stands at the end of the page, so leaving it with Tab goes on from its button.
      const all = [...(box.current?.querySelectorAll<HTMLElement>('a[href], button:not(:disabled), input') ?? [])].filter((x) => x.tabIndex >= 0 && x.offsetParent);
      const edge = e.shiftKey ? all[0] : all.at(-1);
      if (!edge || document.activeElement === edge || !box.current?.contains(document.activeElement)) { if (e.shiftKey) e.preventDefault(); close.current(true); }
    };
    const onDown = (e: PointerEvent) => { if (!inside.current && !anchor.current?.contains(e.target as Node)) close.current(false); inside.current = false; };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onDown);
    return () => { openNow.splice(openNow.indexOf(me), 1); window.removeEventListener('keydown', onKey); window.removeEventListener('pointerdown', onDown); };
  }, [open, anchor, focus]);

  useEffect(() => {
    const el = box.current;
    if (open || !shown || !el) return;
    let back = false;
    void animateOut(el, 'pop').then(() => { if (!back) setShown(false); });
    return () => { back = true; resetAnimations(el); };
  }, [open, shown]);

  if (!shown) return null;
  return createPortal(
    <div ref={box} id={id} role={role} aria-label={label} inert={!open} onPointerDownCapture={() => { inside.current = true; }}
      className={cn('fixed z-[60] max-w-[calc(100vw-1rem)] overflow-y-auto overscroll-contain animate-pop-in print:hidden', POP_LOOK, !open && 'pointer-events-none', className)}>
      {children}
    </div>, document.body);
};

/** In a menu: the arrows, Home and End go from one to the next. */
export const menuKeys = (e: React.KeyboardEvent<HTMLElement>) => {
  const all = [...e.currentTarget.querySelectorAll<HTMLElement>('[role="menuitem"]')], i = all.indexOf(document.activeElement as HTMLElement);
  const to = e.key === 'ArrowDown' ? (i + 1) % all.length : e.key === 'ArrowUp' ? (i < 0 ? all.length - 1 : (i - 1 + all.length) % all.length) : e.key === 'Home' ? 0 : e.key === 'End' ? all.length - 1 : -1;
  if (to < 0) return;
  e.preventDefault(); e.stopPropagation();
  all[to]?.focus();
};
