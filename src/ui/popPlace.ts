// Where something that opens from a button stands. Only numbers, so it can be tested without a browser.

interface Size { width: number; height: number }
interface Box { left: number; top: number; right: number; bottom: number }

/** Between it and its button, and between it and the edge of the screen. */
const GAP = 8, EDGE = 8;
const within = (at: number, size: number, screen: number) => Math.max(EDGE, Math.min(at, screen - size - EDGE));

/**
 * Below the button if it fits, else above it, else on the side with more room (then it scrolls inside). Its edge
 * lines up with the button's: `start` or `end`, and the other one if that would leave the screen. `beside` puts it
 * next to the button, towards the page, with the lower edges in line.
 */
export const popPlace = ({ from, pop, screen, rtl, align, beside = false }: { from: Box; pop: Size; screen: Size; rtl: boolean; align: 'start' | 'end'; beside?: boolean }) => {
  const maxWhole = screen.height - 2 * EDGE;
  if (beside) {
    const height = Math.min(pop.height, maxWhole);
    return { left: within(rtl ? from.left - GAP - pop.width : from.right + GAP, pop.width, screen.width), top: within(from.bottom - height, height, screen.height), maxHeight: maxWhole };
  }
  const below = screen.height - EDGE - GAP - from.bottom, above = from.top - GAP - EDGE;
  const up = pop.height > below && above > below;
  const maxHeight = Math.max(0, up ? above : below), height = Math.min(pop.height, maxHeight);
  const lefts = [from.left, from.right - pop.width];
  if ((align === 'end') !== rtl) lefts.reverse();
  const left = lefts.find((x) => x >= EDGE && x + pop.width <= screen.width - EDGE) ?? within(lefts[0], pop.width, screen.width);
  return { left, top: up ? from.top - GAP - height : from.bottom + GAP, maxHeight };
};
