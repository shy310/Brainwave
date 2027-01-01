/**
 * The phone's bar with the clock has the colour of what lies right under it: pale blue on the pages outside the app and
 * while studying, white in the app, navy in dark. The colour is read from the page itself, so no page has to say it.
 */
const colourOnTop = (): string | null => {
  let el = document.elementFromPoint?.(window.innerWidth / 2, 1) ?? null;
  for (; el; el = el.parentElement) {
    const c = getComputedStyle(el).backgroundColor;
    if (c && c !== 'transparent' && !/,\s*0\)$/.test(c)) return c;
  }
  return null;
};

let soon = 0, later = 0;
export const paintStatusBar = () => {
  const paint = () => {
    // A window on top dims the page; the bar keeps the page's colour.
    if (document.querySelector('dialog[open]')) return;
    const c = colourOnTop(), meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (c && meta && meta.content !== c) meta.content = c;
  };
  cancelAnimationFrame(soon); clearTimeout(later);
  soon = requestAnimationFrame(paint);
  // Once more when the colours have finished changing.
  later = window.setTimeout(paint, 400);
};

/** Another theme, a round that starts or ends, another frame around the page. The router tells about new pages (PageTop). */
export const watchStatusBar = () => {
  const watch = new MutationObserver(paintStatusBar);
  watch.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  watch.observe(document.getElementById('root')!, { childList: true });
};
