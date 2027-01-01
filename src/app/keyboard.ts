/**
 * The phone's keyboard lies over the page; the page doesn't know. While somebody types, the height it covers is in `--kb`
 * and <html> has the class `typing`: the main button (`data-main`) then stands right above the keyboard, and a window
 * ends where the keyboard begins (see "typing" in styles.css).
 */
const TEXT = 'input:not([type=checkbox], [type=radio], [type=range], [type=file], [type=button], [type=submit]), textarea, [contenteditable="true"]';
/** Less than this is the browser's own bars coming and going. */
const KEYBOARD = 120;

export const watchKeyboard = () => {
  const view = window.visualViewport;
  if (!view || !window.matchMedia('(pointer: coarse)').matches) return;
  const html = document.documentElement;
  let tallest = window.innerHeight, width = window.innerWidth, frame = 0;
  let seen: Element | null = null;
  const look = () => {
    if (window.innerWidth !== width) { width = window.innerWidth; tallest = window.innerHeight; }
    tallest = Math.max(tallest, window.innerHeight);
    // Zoomed in, the visible part is small for another reason.
    const covered = view.scale > 1.05 ? 0 : Math.max(0, Math.round(window.innerHeight - view.height - view.offsetTop));
    const field = document.activeElement?.matches(TEXT) ? document.activeElement : null;
    // Some browsers lay the keyboard over the page, others make the page shorter.
    const on = !!field && view.scale <= 1.05 && tallest - view.height > KEYBOARD;
    html.style.setProperty('--kb', `${on ? covered : 0}px`);
    html.classList.toggle('typing', on);
    if (on && field !== seen) requestAnimationFrame(() => field.scrollIntoView({ block: 'nearest' }));
    seen = on ? field : null;
  };
  const soon = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(look); };
  view.addEventListener('resize', soon); view.addEventListener('scroll', soon);
  document.addEventListener('focusin', soon); document.addEventListener('focusout', soon);
};
