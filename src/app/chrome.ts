import { useLayoutEffect, useSyncExternalStore } from 'react';

/** What a page asks of the frame around it, for as long as it is open. */
const wish = (then?: (on: boolean) => void) => {
  let count = 0;
  const listeners = new Set<() => void>();
  const change = (by: number) => { count += by; then?.(count > 0); listeners.forEach((l) => l()); };
  return {
    /** Before the first paint, so nothing jumps. */
    useAsk: (on = true) => { useLayoutEffect(() => { if (!on) return; change(1); return () => change(-1); }, [on]); },
    useAsked: () => useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => count > 0, () => false),
  };
};

const bar = wish(), wide = wish(), narrow = wish(), study = wish((on) => document.documentElement.classList.toggle('studying', on));
/** Pages with their own bar at the bottom (a lecture, a quiz) hide the phone's menu bar. */
export const useHideTabBar = bar.useAsk;
export const useTabBarHidden = bar.useAsked;
/** The page draws up to the edges and sets its own space (Home, a lecture). */
export const useFullPage = wide.useAsk;
export const useIsFullPage = wide.useAsked;
/** Only the symbols of the menu on a computer: the page needs the room (a lecture, the maths board). */
export const useSmallMenu = narrow.useAsk;
export const useIsSmallMenu = narrow.useAsked;
/** One question or card at a time: the menu and everything marked `data-rest` step aside until the round is over. */
export const useStudying = study.useAsk;
export const useIsStudying = study.useAsked;
