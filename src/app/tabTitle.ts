import { useEffect } from 'react';
import { useLocation } from 'react-router';

const APP = 'BrainWave', LONGEST = 80;
let held = false;

/** While something else is shown in the tab (the time of a recording). Returns how to let go. */
export const holdTitle = (text: string) => {
  held = true;
  document.title = text;
  return () => { held = false; document.title = titleNow(); };
};

/** The page's own heading, without formulas (their text is in the page twice). Home greets by name: that stays out of the tab. */
const titleNow = () => {
  const h1 = location.pathname === '/' ? null : document.querySelector('h1:not([data-question])');
  const text = h1 && !h1.querySelector('.katex') ? (h1.textContent ?? '').replace(/\s+/g, ' ').trim() : '';
  return text ? `${text.length > LONGEST ? `${text.slice(0, LONGEST - 1).trimEnd()}…` : text} · ${APP}` : APP;
};

/**
 * The browser tab, the history and a saved PDF are called what the page is called, so three open tabs can be told apart
 * and a screen reader says where it is. Headings often arrive after the page (a lecture's name is fetched first).
 */
export const useTabTitle = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const look = () => { timer = undefined; const title = titleNow(); if (!held && document.title !== title) document.title = title; };
    look();
    const watch = new MutationObserver((changes) => {
      // A clock that counts down changes the page every second, and never its name.
      const parent = (n: Node) => (n instanceof Element ? n : n.parentElement);
      if (timer === undefined && changes.some((c) => !parent(c.target)?.closest('[role="timer"]'))) timer = setTimeout(look, 200);
    });
    watch.observe(document.getElementById('root') ?? document.body, { childList: true, subtree: true, characterData: true });
    return () => { watch.disconnect(); clearTimeout(timer); };
  }, [pathname]);
};
