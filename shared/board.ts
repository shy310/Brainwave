// The layout of a lesson's board: 100 wide, 50 high, y pointing down. The AI
// says roughly where things go; this file keeps them on the board, pushes
// apart what overlaps and finds a free place for every label. Pure numbers,
// so tests can prove that nothing covers anything else.

export const BOARD_W = 100, BOARD_H = 50;
/** Label letters are this high, in board units: readable on a phone, big on a laptop. */
export const FONT = 4.2;
const LINE = FONT * 1.2;
const EDGE = 1.5;
/** Room kept between shapes, so their labels fit too. */
const AIR = 2.4;

export interface Box { x: number; y: number; w: number; h: number }
interface Placeable { id: string; shape: string; label: string; x: number; y: number; x2: number; y2: number; size: number; from: string; to: string; points: string; n: number; of: number; kept?: boolean }
/** Where the layout put a shape (its size) and its label. */
export interface Placed { w?: number; h?: number; lx?: number; ly?: number; lw?: number; lh?: number }

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** The room a label needs, wrapped to at most `max` wide. A little generous, so real letters always fit. */
export const measure = (label: string, max = 34): { w: number; h: number } => {
  const text = label.replace(/\$|\*\*|\\[a-zA-Z]+|[{}]/g, '');
  const char = /[\u0600-\u06ff]/.test(text) ? 0.5 : /[\u0400-\u04ff]/.test(text) ? 0.62 : 0.57;
  const wide = (s: string) => s.length * char * FONT;
  let lines = 1, line = '', w = 0;
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (line && wide(next) > max) { w = Math.max(w, wide(line)); line = word; lines++; } else line = next;
  }
  w = Math.max(w, wide(line));
  return { w: Math.min(w + 1.2, 60), h: lines * LINE + 0.4 };
};

const pointsOf = (s: string) => [...s.matchAll(/(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)/g)].map((m) => ({ x: clamp(Number(m[1]), 2, BOARD_W - 2), y: clamp(Number(m[2]), 2, BOARD_H - 2) }));

/** Dots of a group stand in rows of five, the way children count them. */
export const dotGrid = (n: number) => { const cols = Math.min(n, n > 20 ? 10 : 5); return { cols, rows: Math.ceil(n / cols), gap: 3.6 }; };

/** How big a shape is. */
export const sizeOf = (s: Placeable): { w: number; h: number } => {
  switch (s.shape) {
    case 'icon': { const d = clamp(s.size || 11, 7, 24); return { w: d, h: d }; }
    case 'circle': { const d = clamp(s.size || 11, 3, 46); return { w: d, h: d }; }
    case 'box': { const t = measure(s.label, 28); return { w: clamp(Math.max(s.size, t.w + 4), 10, 64), h: t.h + 3 }; }
    case 'text': return measure(s.label, 44);
    case 'dots': { const g = dotGrid(s.n); return { w: g.cols * g.gap, h: g.rows * g.gap }; }
    case 'fraction': return { w: clamp(s.size || 32, 16, 70), h: 7 };
    case 'path': {
      const p = pointsOf(s.points);
      if (!p.length) return { w: 1, h: 1 };
      const xs = p.map((q) => q.x), ys = p.map((q) => q.y);
      return { w: Math.max(...xs) - Math.min(...xs) || 1, h: Math.max(...ys) - Math.min(...ys) || 1 };
    }
    default: return { w: 1, h: 1 };
  }
};

/** Keep a shape's centre where the whole shape fits on the board. */
export const boardSpot = <T extends Placeable>(s: T): { x: number; y: number; x2: number; y2: number } => {
  if (s.shape === 'path') {
    const p = pointsOf(s.points);
    if (!p.length) return { x: 50, y: 25, x2: 0, y2: 0 };
    const xs = p.map((q) => q.x), ys = p.map((q) => q.y);
    return { x: (Math.max(...xs) + Math.min(...xs)) / 2, y: (Math.max(...ys) + Math.min(...ys)) / 2, x2: 0, y2: 0 };
  }
  if (s.shape === 'arrow') return { x: clamp(s.x, 2, 98), y: clamp(s.y, 2, 48), x2: clamp(s.x2, 2, 98), y2: clamp(s.y2, 2, 48) };
  const { w, h } = sizeOf(s);
  return { x: clamp(s.x, w / 2 + EDGE, BOARD_W - w / 2 - EDGE), y: clamp(s.y, h / 2 + EDGE, BOARD_H - h / 2 - EDGE), x2: s.x2, y2: s.y2 };
};

/** Overlapping area of two boxes, with a little air between them. */
export const overlap = (a: Box, b: Box, air = 0): number =>
  Math.max(0, (a.w + b.w) / 2 + air - Math.abs(a.x - b.x)) * Math.max(0, (a.h + b.h) / 2 + air - Math.abs(a.y - b.y));

const holds = (outer: Box, inner: Box) =>
  outer.w > inner.w * 1.3 && outer.h > inner.h * 1.3 && Math.abs(outer.x - inner.x) < outer.w / 2 && Math.abs(outer.y - inner.y) < outer.h / 2;

/** A label that lies wholly inside a bigger shape: its edge doesn't cut through the letters. */
const within = (q: Box & { round?: boolean }, b: Box) => {
  const dx = Math.abs(q.x - b.x) + b.w / 2, dy = Math.abs(q.y - b.y) + b.h / 2;
  return q.round ? Math.hypot(dx, dy) < q.w / 2 : dx < q.w / 2 && dy < q.h / 2;
};

/** Move a shape and its label together, stopping where either would leave the board. */
export const moveShape = <T extends Placeable & Placed>(s: T, x: number, y: number): T => {
  const b = boxOf(s), parts: Box[] = [b, ...(s.lx !== undefined ? [{ x: s.lx, y: s.ly!, w: s.lw!, h: s.lh! }] : [])];
  const left = Math.min(...parts.map((p) => p.x - p.w / 2)), right = Math.max(...parts.map((p) => p.x + p.w / 2));
  const top = Math.min(...parts.map((p) => p.y - p.h / 2)), bottom = Math.max(...parts.map((p) => p.y + p.h / 2));
  const dx = clamp(x - s.x, Math.min(0, 0.8 - left), Math.max(0, BOARD_W - 0.8 - right)), dy = clamp(y - s.y, Math.min(0, 0.6 - top), Math.max(0, BOARD_H - 0.6 - bottom));
  return { ...s, x: s.x + dx, y: s.y + dy, ...(s.lx !== undefined && { lx: s.lx + dx, ly: s.ly! + dy }) };
};

/** From the edge of one shape to the edge of another. */
export const arrowBetween = (a: Box & { round?: boolean }, b: Box & { round?: boolean }) => {
  const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
  const ux = dx / len, uy = dy / len;
  const reach = (q: Box & { round?: boolean }) => (q.round ? q.w / 2 : Math.min(Math.abs(ux) > 1e-6 ? q.w / 2 / Math.abs(ux) : Infinity, Math.abs(uy) > 1e-6 ? q.h / 2 / Math.abs(uy) : Infinity));
  // A shape inside another (a nucleus in its cell): stop at the inner one only.
  const from = holds(a, b) ? 0 : reach(a) + 1.2, to = holds(b, a) ? 0 : reach(b) + 1.6;
  if (from + to >= len - 1) return { x1: a.x + ux * len * 0.35, y1: a.y + uy * len * 0.35, x2: a.x + ux * len * 0.65, y2: a.y + uy * len * 0.65 };
  return { x1: a.x + ux * from, y1: a.y + uy * from, x2: b.x - ux * to, y2: b.y - uy * to };
};

const isRound = (s: Placeable) => s.shape === 'circle' || s.shape === 'icon';
export const boxOf = (s: Placeable & Placed): Box & { round: boolean } => ({ x: s.x, y: s.y, w: s.w ?? sizeOf(s).w, h: s.h ?? sizeOf(s).h, round: isRound(s) });

/** The ends of an arrow, tied to its shapes when it has them. */
export const arrowEnds = (s: Placeable, find: (id: string) => (Placeable & Placed) | undefined) => {
  const a = s.from ? find(s.from) : undefined, b = s.to ? find(s.to) : undefined;
  return a && b ? arrowBetween(boxOf(a), boxOf(b)) : { x1: s.x, y1: s.y, x2: s.x2, y2: s.y2 };
};

export const outside = (b: Box) => Math.max(0, EDGE / 2 - (b.x - b.w / 2)) + Math.max(0, b.x + b.w / 2 - (BOARD_W - EDGE / 2)) + Math.max(0, EDGE / 2 - (b.y - b.h / 2)) + Math.max(0, b.y + b.h / 2 - (BOARD_H - EDGE / 2));
/** Does the line cross the box? Sampled, which is exact enough for labels. */
export const crosses = (l: { x1: number; y1: number; x2: number; y2: number }, b: Box) => {
  for (let i = 0; i <= 24; i++) {
    const x = l.x1 + ((l.x2 - l.x1) * i) / 24, y = l.y1 + ((l.y2 - l.y1) * i) / 24;
    if (Math.abs(x - b.x) < b.w / 2 && Math.abs(y - b.y) < b.h / 2) return true;
  }
  return false;
};

/** Labels that belong inside their shape. */
const inside = (s: Placeable, box: Box, nodes: Box[]) => {
  if (s.shape === 'box' || s.shape === 'text') return true;
  if (s.shape !== 'circle') return false;
  const t = measure(s.label, box.w * 0.8);
  return Math.hypot(t.w, t.h) < box.w * 0.98 && !nodes.some((n) => n !== box && holds(box, n));
};

/**
 * Lay out a board. Shapes marked `kept` (from the scene before) stay exactly
 * where they were; new ones move just enough not to cover anything.
 */
export const layoutBoard = <T extends Placeable>(input: T[]): (T & Placed)[] => {
  const shapes = input.map((s) => (s.kept ? { ...s } : { ...s, ...boardSpot(s), ...sizeOf(s) })) as (T & Placed)[];
  const solid = shapes.filter((s) => s.shape !== 'arrow' && s.shape !== 'path');
  // Push apart. Something inside something bigger (a nucleus in a cell) stays inside.
  for (let round = 0; round < 60; round++) {
    let moved = false;
    for (let i = 0; i < solid.length; i++) for (let j = i + 1; j < solid.length; j++) {
      const a = solid[i], b = solid[j];
      if (a.kept && b.kept) continue;
      const A = boxOf(a), B = boxOf(b);
      if (holds(A, B) || holds(B, A) || overlap(A, B, AIR) < 0.05) continue;
      const dx = (A.w + B.w) / 2 + AIR - Math.abs(A.x - B.x), dy = (A.h + B.h) / 2 + AIR - Math.abs(A.y - B.y);
      const sideways = dx < dy;
      const sign = sideways ? Math.sign(b.x - a.x) || 1 : Math.sign(b.y - a.y) || 1;
      const gap = (sideways ? dx : dy) + 0.1;
      const shareB = a.kept ? 1 : b.kept ? 0 : 0.5;
      for (const [s, d] of [[a, -sign * gap * (1 - shareB)], [b, sign * gap * shareB]] as const) {
        if (!d) continue;
        if (sideways) s.x += d; else s.y += d;
        Object.assign(s, boardSpot(s));
      }
      moved = true;
    }
    if (!moved) break;
  }

  const find = (id: string) => shapes.find((s) => s.id === id);
  const boxes = solid.map((s) => boxOf(s));
  const lines = shapes.filter((s) => s.shape === 'arrow').map((s) => ({ id: s.id, ...arrowEnds(s, find) }));
  const labels: Box[] = shapes.filter((s) => s.kept && s.lx !== undefined).map((s) => ({ x: s.lx!, y: s.ly!, w: s.lw!, h: s.lh! }));

  for (const s of shapes) {
    if (!s.label || s.kept) continue;
    const own = s.shape === 'arrow' || s.shape === 'path' ? undefined : boxes[solid.indexOf(s)];
    if (own && inside(s, own, boxes)) { Object.assign(s, { lx: s.x, ly: s.y, lw: own.w, lh: own.h }); continue; }
    let best: Box | null = null, bestScore = Infinity;
    for (const max of [34, 22, 14]) {
      const t = measure(s.label, max);
      const spots: [number, number][] = [];
      if (s.shape === 'arrow') {
        const l = lines.find((q) => q.id === s.id)!;
        const len = Math.hypot(l.x2 - l.x1, l.y2 - l.y1) || 1, nx = -(l.y2 - l.y1) / len, ny = (l.x2 - l.x1) / len;
        for (const at of [0.5, 0.35, 0.65]) for (const side of [-1, 1]) {
          const off = (Math.abs(nx) * t.w) / 2 + (Math.abs(ny) * t.h) / 2 + 0.9;
          spots.push([l.x1 + (l.x2 - l.x1) * at + nx * off * side, l.y1 + (l.y2 - l.y1) * at + ny * off * side]);
        }
      } else {
        const w = s.w ?? 1, h = s.h ?? 1;
        const dx = (w + t.w) / 2 + 0.6, dy = (h + t.h) / 2 + 0.4;
        spots.push([s.x, s.y + dy], [s.x, s.y - dy], [s.x + dx, s.y], [s.x - dx, s.y], [s.x + dx * 0.8, s.y + dy * 0.8], [s.x - dx * 0.8, s.y + dy * 0.8], [s.x + dx * 0.8, s.y - dy * 0.8], [s.x - dx * 0.8, s.y - dy * 0.8]);
      }
      spots.forEach(([x, y], i) => {
        const b = { x: clamp(x, t.w / 2 + 0.8, BOARD_W - t.w / 2 - 0.8), y: clamp(y, t.h / 2 + 0.6, BOARD_H - t.h / 2 - 0.6), ...t };
        let score = i * 0.4 + (34 - max) * 0.05 + outside(b) * 20 + Math.hypot(b.x - x, b.y - y) * 0.6;
        for (const q of boxes) score += overlap(b, q) * (within(q, b) ? 0.02 : 6);
        for (const q of labels) score += overlap(b, q, 0.3) * 8;
        for (const l of lines) if (crosses(l, b)) score += l.id === s.id ? 12 : 4;
        if (score < bestScore) { bestScore = score; best = b; }
      });
      if (bestScore < 3) break;
    }
    if (best) { const b: Box = best; labels.push(b); Object.assign(s, { lx: b.x, ly: b.y, lw: b.w, lh: b.h }); }
  }
  return shapes;
};
