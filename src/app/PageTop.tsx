import { useEffect, useLayoutEffect, useRef } from 'react';
import { Outlet, useLocation, useNavigationType } from 'react-router';
import { useTabTitle } from './tabTitle';
import { paintStatusBar } from './statusBar';
import { Wave } from './Wave';

const KEY = 'bw.scroll', MOST = 50, WAIT = 3000;
const load = (): Record<string, number> => { try { return (JSON.parse(sessionStorage.getItem(KEY) ?? '{}') ?? {}) as Record<string, number>; } catch { return {}; } };
/** Whether this tab came back to the app (reload, back) rather than opened it. */
const cameBack = () => { const n = performance.getEntriesByType?.('navigation')[0] as PerformanceNavigationTiming | undefined; return n?.type === 'reload' || n?.type === 'back_forward'; };

/**
 * A new page starts at its top; going back returns to where the student was.
 * The browser can't do either alone: the pages change without it noticing, and
 * lists arrive a moment after the page. Changes within a page (its search, its
 * tabs) leave the scrolling alone.
 */
export const PageTop = () => {
  const { pathname, key } = useLocation(), how = useNavigationType();
  const at = useRef<Record<string, number> | null>(null), now = useRef(key), page = useRef<string | null>(null);
  /** Nothing is noted while the page is still on its way back to its place. */
  const settling = useRef(false);
  at.current ??= load();
  useTabTitle();
  useEffect(paintStatusBar, [pathname]);

  useLayoutEffect(() => {
    const before = page.current;
    page.current = pathname; now.current = key;
    const places = at.current!;
    if (before === pathname) { places[key] = window.scrollY; return; }
    const to = how === 'POP' && (before !== null || cameBack()) ? places[key] ?? 0 : 0;
    if (before === null && !to) return;
    // At once, whatever html's scroll-behavior is.
    const go = () => window.scrollTo({ top: to, behavior: 'instant' });
    go();
    if (Math.abs(window.scrollY - to) < 2) { places[key] = to; return; }
    // The page is still too short: its lectures are being fetched. Wait for them, unless the student scrolls first.
    settling.current = true;
    const end = () => { settling.current = false; watch?.disconnect(); clearTimeout(timer); for (const e of HANDS) window.removeEventListener(e, end); };
    const watch = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => { go(); if (Math.abs(window.scrollY - to) < 2) end(); });
    const timer = setTimeout(end, WAIT);
    watch?.observe(document.body);
    for (const e of HANDS) window.addEventListener(e, end, { passive: true });
    return end;
  }, [pathname, key]);

  useEffect(() => {
    const was = history.scrollRestoration;
    history.scrollRestoration = 'manual';
    const note = () => { if (!settling.current) at.current![now.current] = Math.round(window.scrollY); };
    const keep = () => { try { sessionStorage.setItem(KEY, JSON.stringify(Object.fromEntries(Object.entries(at.current!).slice(-MOST)))); } catch { /* only for a reload */ } };
    window.addEventListener('scroll', note, { passive: true });
    window.addEventListener('pagehide', keep);
    return () => { history.scrollRestoration = was; window.removeEventListener('scroll', note); window.removeEventListener('pagehide', keep); };
  }, []);

  return <div className="relative overflow-x-clip print:overflow-visible"><Outlet /><Wave /></div>;
};
const HANDS = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;
