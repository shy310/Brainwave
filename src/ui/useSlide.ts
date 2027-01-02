import { useLayoutEffect, useRef, type RefObject } from 'react';
import { EASE_OUT, reducedMotion } from './motion';

/**
 * What is next to each other on the screen also moves like that: the next month comes from the end side, the one
 * before from the start side. `at` says where we are (a month, a day, the number of a tab). Not the first time.
 */
export const useSlide = <T extends string | number>(ref: RefObject<HTMLElement | null>, at: T) => {
  const last = useRef(at);
  useLayoutEffect(() => {
    const was = last.current, el = ref.current;
    last.current = at;
    if (was === at || !el?.animate) return;
    const side = (at > was ? 1 : -1) * (getComputedStyle(el).direction === 'rtl' ? -1 : 1);
    el.animate([reducedMotion() ? { opacity: 0 } : { opacity: 0, transform: `translateX(${side * 24}px)` }, { opacity: 1, transform: 'none' }], { duration: 260, easing: EASE_OUT });
  }, [ref, at]);
};
