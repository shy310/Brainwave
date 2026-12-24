import { useCallback, useEffect, useRef, type RefObject } from 'react';

const GAP = 12;
/** The part of the page's height the top bar covers. */
const TOP_BAR = 72;

const scrollerOf = (el: HTMLElement): HTMLElement | null => {
  for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
    if (/(auto|scroll)/.test(getComputedStyle(p).overflowY) && p.scrollHeight > p.clientHeight) return p;
  }
  return null;
};

/**
 * How far to scroll so the end of the answer is above the message box, but never so far that the
 * student's own question leaves the top: a long answer is read from its start.
 */
export const followBy = (v: { questionTop: number; end: number; top: number; bottom: number }): number =>
  Math.max(0, Math.min(v.end - v.bottom, v.questionTop - v.top));

/**
 * Keeps the newest answer in view while it is written. Scrolling by hand turns it off until the
 * next question.
 */
export const useFollow = (question: RefObject<HTMLElement | null>, end: RefObject<HTMLElement | null>, composer: RefObject<HTMLElement | null>) => {
  const off = useRef(false);
  useEffect(() => {
    const stop = () => { off.current = true; };
    window.addEventListener('wheel', stop, { passive: true });
    window.addEventListener('touchmove', stop, { passive: true });
    return () => { window.removeEventListener('wheel', stop); window.removeEventListener('touchmove', stop); };
  }, []);

  return useCallback((how: 'start' | 'keep' | 'jump') => {
    if (how !== 'keep') off.current = false;
    if (off.current || !question.current || !end.current) return;
    const scroller = scrollerOf(end.current);
    const view = scroller?.getBoundingClientRect();
    const tabs = document.querySelector('.tab-bar')?.getBoundingClientRect();
    // On phones the tab bar covers the bottom of the page; on wide screens it stands at the side.
    const pageBottom = tabs?.height && tabs.top > innerHeight / 2 ? tabs.top : innerHeight;
    const by = followBy({
      questionTop: question.current.getBoundingClientRect().top,
      end: end.current.getBoundingClientRect().top,
      top: (view?.top ?? TOP_BAR) + GAP,
      bottom: Math.min(view?.bottom ?? pageBottom, pageBottom) - (composer.current?.offsetHeight ?? 0) - GAP,
    });
    if (by < 1) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    (scroller ?? window).scrollBy({ top: by, behavior: how === 'start' && !still ? 'smooth' : 'auto' });
  }, [question, end, composer]);
};
