/** A piece of the screen, in the window's own numbers. */
export interface Box { l: number; t: number; r: number; b: number }
const PRESS = 'a,button,input,textarea,select,summary,label,video,iframe,[role=button],[role=radio]';

/** Is this piece of the screen free: nothing to read there, nothing to press, and not under the menu? */
export const isFree = (box: Box, own: Element) => {
  if (box.l < 8 || box.r > window.innerWidth - 8 || box.t < 4 || box.b > window.innerHeight - 4) return false;
  const under = new Set<Element>(), nx = Math.ceil((box.r - box.l) / 20), ny = Math.ceil((box.b - box.t) / 10);
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) for (const el of document.elementsFromPoint(box.l + ((box.r - box.l) * i) / nx, box.t + ((box.b - box.t) * j) / ny)) if (!own.contains(el)) under.add(el);
  const range = document.createRange();
  for (const el of under) {
    if (el.closest('header') || el.closest(PRESS)) return false;
    for (const n of el.childNodes) {
      if (n.nodeType !== 3 || !n.textContent?.trim()) continue;
      range.selectNodeContents(n);
      for (const r of range.getClientRects()) if (r.left < box.r && r.right > box.l && r.top < box.b && r.bottom > box.t) return false;
    }
  }
  return true;
};
