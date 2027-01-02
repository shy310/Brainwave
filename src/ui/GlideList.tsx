import { Children, isValidElement, useLayoutEffect, useRef, type HTMLAttributes } from 'react';
import { EASE_OUT, reducedMotion } from './motion';

/** More than this many at once is no longer a movement one can follow. */
const MOST = 60;

/**
 * A list whose things keep their place in the eye: when one comes, goes or the order changes, the others glide to
 * where they now stand, and a new one grows into the gap. The first time, and when it holds entirely other things
 * than before, nothing glides. Same markup as a plain <ul>; every child needs its key.
 */
export const GlideList = ({ children, ...rest }: HTMLAttributes<HTMLUListElement>) => {
  const ref = useRef<HTMLUListElement>(null);
  const keys = Children.toArray(children).map((c) => (isValidElement(c) ? c.key : '')).join('\n');
  const last = useRef(keys), before = useRef<Map<Element, [number, number]> | null>(null);
  // The page still shows the old order here; after this it doesn't.
  if (last.current !== keys && !before.current && ref.current) before.current = new Map([...ref.current.children].map((el) => [el, [(el as HTMLElement).offsetLeft, (el as HTMLElement).offsetTop]]));

  useLayoutEffect(() => {
    const was = before.current, list = ref.current;
    last.current = keys; before.current = null;
    if (!was || !list || reducedMotion() || !list.animate) return;
    const now = [...list.children] as HTMLElement[];
    if (now.length > MOST || !now.some((el) => was.has(el))) return;
    const places = now.map((el) => [el.offsetLeft, el.offsetTop]);
    now.forEach((el, i) => {
      const from = was.get(el);
      if (!from) el.animate([{ opacity: 0, transform: 'scale(0.94)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: EASE_OUT, fill: 'backwards' });
      else {
        const x = from[0] - places[i][0], y = from[1] - places[i][1];
        if (x || y) el.animate([{ transform: `translate(${x}px, ${y}px)` }, { transform: 'none' }], { duration: 360, easing: EASE_OUT });
      }
    });
  }, [keys]);

  return <ul ref={ref} {...rest}>{children}</ul>;
};
