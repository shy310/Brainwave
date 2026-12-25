import { useEffect, type RefObject } from 'react';

/** Marks an element as `data-live` while it can be seen; everything that moves by itself stands still otherwise. */
export const useLive = (ref: RefObject<Element | null>) => {
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => el.toggleAttribute('data-live', e.isIntersecting), { rootMargin: '40px' });
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
};
