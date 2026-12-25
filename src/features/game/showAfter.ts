/**
 * After an answer: the button to go on gets the focus, and the page moves only as far
 * as needed to show it, but never so far that the picture (what the answer is about) leaves the screen.
 */
export const showAfter = (picture: HTMLElement | null, button: HTMLElement | null) => {
  if (!picture || !button) return;
  button.focus({ preventScroll: true });
  const under = document.querySelector('header')?.getBoundingClientRect().bottom ?? 0;
  const by = Math.min(button.getBoundingClientRect().bottom + 16 - window.innerHeight, picture.getBoundingClientRect().top - Math.max(0, under) - 8);
  if (by > 0) window.scrollBy({ top: by, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
};
