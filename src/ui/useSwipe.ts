import { useRef, type PointerEvent, type MouseEvent } from 'react';
import { touch } from '@/lib/sound';
import { EASE_OUT, project, reducedMotion, velocityTracker } from './motion';

/** Where a swipe goes: `start` is left in English and right in Hebrew and Arabic, like the answer keys. */
export type Side = 'start' | 'end';

const SLOP = 8; // px before a touch counts as a drag and not a tap
const FAR = 0.3; // share of the card's width that decides

/**
 * Drag a card sideways to answer it. It follows the finger, leans a little, and
 * sets --swipe-start / --swipe-end (0 to 1) so the answer can appear on it.
 * Let go past a third of the way, or flick, and it flies off; otherwise it
 * springs back. Up and down still scrolls the page.
 */
export const useSwipe = (onSwipe: (side: Side) => void) => {
  const drag = useRef<{ id: number; x: number; y: number; dx: number; on: boolean; armed: boolean } | null>(null);
  const speed = useRef(velocityTracker());
  const moved = useRef(false); // the click that follows a drag isn't a tap
  const busy = useRef(false);

  const place = (el: HTMLElement, dx: number) => {
    const share = dx / (el.offsetWidth || 1) / FAR;
    const forward = getComputedStyle(el).direction === 'rtl' ? -share : share;
    el.style.transform = dx ? `translateX(${dx}px) rotate(${(dx / (el.offsetWidth || 1)) * 9}deg)` : '';
    el.style.setProperty('--swipe-end', String(Math.max(0, Math.min(1, forward))));
    el.style.setProperty('--swipe-start', String(Math.max(0, Math.min(1, -forward))));
  };

  const release = async (el: HTMLElement, cancelled: boolean) => {
    const d = drag.current;
    drag.current = null;
    if (!d?.on) return;
    const width = el.offsetWidth || 1;
    const v = cancelled ? 0 : speed.current.velocity();
    // Where the flick is heading; it only counts in the direction the card already moved.
    const heading = d.dx + (Math.sign(v) === Math.sign(d.dx) ? project(v, 0.99) : 0);
    const go = !cancelled && Math.abs(heading) > width * FAR && !(Math.sign(v) === -Math.sign(d.dx) && Math.abs(v) > 300);
    const from = el.style.transform;
    const settled = () => { delete document.documentElement.dataset.swiping; };
    if (go) {
      busy.current = true;
      const to = Math.sign(d.dx) * (width + 80);
      const reduce = reducedMotion();
      const out = el.animate?.(reduce ? [{ opacity: 1 }, { opacity: 0 }] : [{ transform: from }, { transform: `translateX(${to}px) rotate(${Math.sign(d.dx) * 14}deg)`, opacity: 0.4 }],
        { duration: reduce ? 120 : 200, easing: 'cubic-bezier(0.2, 0.6, 0.4, 1)', fill: 'forwards' });
      await out?.finished.catch(() => {});
      const forward = (d.dx > 0) !== (getComputedStyle(el).direction === 'rtl');
      onSwipe(forward ? 'end' : 'start');
      place(el, 0);
      out?.cancel();
      busy.current = false;
      settled();
    } else {
      place(el, 0);
      const back = reducedMotion() ? undefined : el.animate?.([{ transform: from }, { transform: 'none' }], { duration: 240, easing: EASE_OUT });
      await back?.finished.catch(() => {});
      if (!(drag.current as { on: boolean } | null)?.on) settled();
    }
  };

  return {
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      moved.current = false;
      if (busy.current || !e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0)) return;
      drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, on: false, armed: false };
      speed.current.reset();
      speed.current.add(e.clientX);
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      const d = drag.current;
      if (!d || e.pointerId !== d.id) return;
      const dx = e.clientX - d.x;
      if (!d.on) {
        if (Math.abs(dx) < SLOP) return;
        if (Math.abs(e.clientY - d.y) > Math.abs(dx)) { drag.current = null; return; }
        d.on = true;
        document.documentElement.dataset.swiping = ''; // a card on its way out doesn't make the page wider
        d.x += Math.sign(dx) * SLOP; // start without a jump
        moved.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
      }
      d.dx = e.clientX - d.x;
      speed.current.add(e.clientX);
      const armed = Math.abs(d.dx) > e.currentTarget.offsetWidth * FAR;
      if (armed && !d.armed) touch();
      d.armed = armed;
      place(e.currentTarget, d.dx);
    },
    onPointerUp: (e: PointerEvent<HTMLElement>) => { void release(e.currentTarget, false); },
    onPointerCancel: (e: PointerEvent<HTMLElement>) => { void release(e.currentTarget, true); },
    onClickCapture: (e: MouseEvent<HTMLElement>) => {
      if (!moved.current) return;
      moved.current = false;
      e.preventDefault();
      e.stopPropagation();
    },
  };
};
