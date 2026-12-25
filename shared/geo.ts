// Maps in video lessons. The AI names places with their longitude and latitude;
// this file finds the piece of the world that holds them all, puts them on the
// board and finds a free spot for every name. Coastlines only: no borders, so a
// lesson never has to take a side about them.
import { BOARD_H, BOARD_W, crosses, measure, outside, overlap, type Box } from './board.js';

/** x is the longitude (east is positive), y the latitude (north is positive), size a circle's radius in km. */
export interface MapShape { id: string; shape: string; label: string; x: number; y: number; from: string; to: string; size: number }
/** What part of the world is on the board: longitude and latitude of its middle, then board units per degree each way. */
export type MapView = number[];

const RAD = Math.PI / 180, KM = 111.2;
/** No closer than this, in degrees from top to bottom: coastlines have no more detail to show. */
const CLOSEST = 4.5;

/** Longitudes next to each other, also across the Pacific: 170 and -170 become 170 and 190. */
export const unwrap = (lons: number[]): number[] => {
  const sorted = [...lons].sort((a, b) => a - b);
  let gap = 360 - (sorted[sorted.length - 1] - sorted[0]), start = sorted[0];
  for (let i = 1; i < sorted.length; i++) if (sorted[i] - sorted[i - 1] > gap) { gap = sorted[i] - sorted[i - 1]; start = sorted[i]; }
  const out = lons.map((l) => (l < start ? l + 360 : l)), mid = (Math.min(...out) + Math.max(...out)) / 2;
  return mid > 180 ? out.map((l) => l - 360) : out;
};

/** How many degrees a circle reaches to the side and up. */
const reach = (s: MapShape): [number, number] => (s.shape === 'circle' ? [s.size / KM / Math.cos(Math.min(75, Math.abs(s.y)) * RAD), s.size / KM] : [0, 0]);

/** The view that holds these places with room around them for their names. */
export const viewOf = (shapes: MapShape[]): MapView => {
  const spots = shapes.filter((s) => s.shape !== 'arrow');
  const lons = unwrap(spots.map((s) => s.x));
  const x0 = Math.min(...lons.map((l, i) => l - reach(spots[i])[0])), x1 = Math.max(...lons.map((l, i) => l + reach(spots[i])[0]));
  const y0 = Math.min(...spots.map((s) => s.y - reach(s)[1])), y1 = Math.max(...spots.map((s) => s.y + reach(s)[1]));
  const middle = (y0 + y1) / 2, squeeze = Math.max(0.35, Math.cos(middle * RAD)), all = BOARD_W / 360;
  // Names stand beside their places, so there is more room at the sides than above.
  const perLat = Math.max(all, Math.min(BOARD_H / CLOSEST, (BOARD_H * 0.68) / Math.max(y1 - y0, 0.01), (BOARD_W * 0.66) / Math.max((x1 - x0) * squeeze, 0.01)));
  // The poles are the edge of the paper.
  const most = 90 - BOARD_H / 2 / perLat, lat = Math.max(-most, Math.min(most, middle));
  return [(x0 + x1) / 2, lat, Math.max(all, perLat * squeeze), perLat].map((v) => Math.round(v * 10000) / 10000);
};

/** Does a view already show all of this, away from its edges? Then the map can stay as it is. */
export const holds = (view: MapView, shapes: MapShape[]): boolean => shapes.every((s) => {
  if (s.shape === 'arrow') return true;
  const p = onMap(view, s.x, s.y), [w, h] = reach(s);
  return p.x - w * view[2] > 8 && p.x + w * view[2] < BOARD_W - 8 && p.y - h * view[3] > 5 && p.y + h * view[3] < BOARD_H - 5;
});

export const onMap = ([lon, lat, kx, ky]: MapView, x: number, y: number) => ({ x: BOARD_W / 2 + ((((x - lon + 180) % 360) + 360) % 360 - 180) * kx, y: BOARD_H / 2 - (y - lat) * ky });

/** A circle on the map, in board units. */
export const circleOnMap = (view: MapView, s: MapShape) => { const [w, h] = reach(s); return { ...onMap(view, s.x, s.y), rx: w * view[2], ry: h * view[3] }; };

/** The straight way between two places over the ground, in km. */
export const kmBetween = (a: { x: number; y: number }, b: { x: number; y: number }): number => {
  const h = Math.sin(((b.y - a.y) * RAD) / 2) ** 2 + Math.cos(a.y * RAD) * Math.cos(b.y * RAD) * Math.sin(((b.x - a.x) * RAD) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
};
/** "1,200 km" → 1200; null when a label isn't a distance. */
export const kmIn = (label: string): number | null => {
  const m = label.match(/(\d[\d\s.,\u00a0]*)\s*(km\b|kilomet|miles?\b|mi\b|ק["״]מ|קילומטר|كم|كيلومتر|км|километр)/i);
  if (!m) return null;
  const n = Number(m[1].trim().replace(/[\s\u00a0]/g, '').replace(/[.,](?=\d{3}(\D|$))/g, '').replace(',', '.'));
  return Number.isFinite(n) ? n * (/^mi/i.test(m[2]) ? 1.609 : 1) : null;
};

/** A bar that shows how long some round number of km is. On a map of half the world one bar can't be true everywhere, so there is none. */
export const scaleBar = (view: MapView): { km: number; w: number } | null => {
  if (BOARD_H / view[3] > 60) return null;
  const km = [2000, 1000, 500, 200, 100, 50].find((n) => (n / KM) * view[3] <= 20) ?? 50;
  return { km, w: (km / KM) * view[3] };
};

/** A journey bends a little, like on a map of routes: from, the bend, to. */
export const bend = (a: { x: number; y: number }, b: { x: number; y: number }) => {
  const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
  const off = Math.min(7, len * 0.16) * (dx >= 0 ? -1 : 1), cut = Math.min(2.2, len * 0.2);
  return { x1: a.x + ux * cut, y1: a.y + uy * cut, mx: (a.x + b.x) / 2 - uy * off, my: (a.y + b.y) / 2 + ux * off, x2: b.x - ux * cut, y2: b.y - uy * cut };
};

/** Where the name of each shape goes, so that nothing covers it. */
export const placeMap = (shapes: MapShape[], view: MapView): { lx?: number; ly?: number; lw?: number; lh?: number }[] => {
  const pins = new Map(shapes.filter((s) => s.shape === 'pin').map((s) => [s.id, onMap(view, s.x, s.y)]));
  const taken: Box[] = [...pins.values()].map((p) => ({ ...p, w: 2.4, h: 2.4 })), bar = scaleBar(view);
  if (bar) { const w = Math.max(bar.w, 15) + 2; taken.push({ x: 2 + w / 2, y: 45.5, w, h: 7 }); }
  const routes = new Map(shapes.filter((s) => s.shape === 'arrow').map((s) => {
    const r = bend(pins.get(s.from)!, pins.get(s.to)!), cx = (r.x1 + 2 * r.mx + r.x2) / 4, cy = (r.y1 + 2 * r.my + r.y2) / 4;
    return [s.id, { cx, cy, len: Math.hypot(r.x2 - r.x1, r.y2 - r.y1) || 1, dx: r.x2 - r.x1, dy: r.y2 - r.y1, lines: [{ x1: r.x1, y1: r.y1, x2: cx, y2: cy }, { x1: cx, y1: cy, x2: r.x2, y2: r.y2 }] }];
  }));
  const lines = [...routes.values()].flatMap((r) => r.lines), out: { lx?: number; ly?: number; lw?: number; lh?: number }[] = shapes.map(() => ({}));
  // Places first: they matter most. The name of an island has to be on it, or it says something false.
  const rank = (s: MapShape) => ['pin', 'text', 'arrow', 'circle'].indexOf(s.shape);
  for (const { s, i } of shapes.map((s, i) => ({ s, i })).sort((a, b) => rank(a.s) - rank(b.s))) {
    if (!s.label) continue;
    let win: Box | null = null, score = Infinity;
    for (const max of s.shape === 'circle' ? [48, 30, 20] : [30, 20]) {
      const t = measure(s.label, max), { x, y } = s.shape === 'arrow' ? { x: 0, y: 0 } : onMap(view, s.x, s.y), spots: [number, number][] = [];
      if (s.shape === 'pin') for (const gap of [1.7, 4]) {
        const w = t.w / 2 + gap, h = t.h / 2 + gap - 0.4, w2 = t.w / 2 + gap * 0.6, h2 = t.h / 2 + gap * 0.3;
        spots.push([x + w, y], [x - w, y], [x, y - h], [x, y + h], [x + w2, y - h2], [x - w2, y - h2], [x + w2, y + h2], [x - w2, y + h2]);
      } else if (s.shape === 'circle') {
        const { ry } = circleOnMap(view, s);
        spots.push([x, y - ry - t.h / 2 - 0.4], [x, y + ry + t.h / 2 + 0.4], [x, y - ry + t.h / 2 + 0.8], [x, y + ry - t.h / 2 - 0.8], [x, y]);
      } else if (s.shape === 'arrow') {
        const r = routes.get(s.id)!, nx = -r.dy / r.len, ny = r.dx / r.len, off = (Math.abs(nx) * t.w + Math.abs(ny) * t.h) / 2 + 0.8;
        for (const k of [1, -1, 1.8, -1.8]) spots.push([r.cx + nx * off * k, r.cy + ny * off * k]);
      } else spots.push([x, y], [x, y - 2], [x, y + 2], [x - 3, y], [x + 3, y]);
      spots.forEach(([px, py], k) => {
        const b = { x: Math.min(BOARD_W - t.w / 2 - 1, Math.max(t.w / 2 + 1, px)), y: Math.min(BOARD_H - t.h / 2 - 0.8, Math.max(t.h / 2 + 0.8, py)), ...t }, tight = { ...b, w: b.w * 0.92, h: b.h * 0.8 };
        const v = k * 0.3 + (30 - max) * 0.04 + outside(b) * 20 + Math.hypot(b.x - px, b.y - py) * 2 + taken.reduce((n, q) => n + overlap(tight, q) * 8, 0) + lines.filter((l) => crosses(l, tight)).length * 3;
        if (v < score) { score = v; win = b; }
      });
      if (score < 3) break;
    }
    // No room for it here (the map has moved back): better no name than one in the wrong place.
    if (s.shape === 'text' && score >= 3) continue;
    const b: Box = win!;
    taken.push(b);
    out[i] = { lx: b.x, ly: b.y, lw: b.w, lh: b.h };
  }
  return out;
};

// ── Coastlines ─────────────────────────────────────────────────────────────

/** Outlines packed by scripts/geo/make.mjs → rings of [x, y, x, y, …] in degrees. */
export const unpackRings = (packed: string, scale: number): number[][] => packed.split(';').map((r) => {
  let x = 0, y = 0;
  return r.split(' ').map((v, i) => (i % 2 ? (y += Number(v)) / scale : (x += Number(v)) / scale));
});

/** How far (in degrees) a point is from an area; 0 inside. */
export const awayFrom = (rings: number[][], lon: number, lat: number): number => {
  let near = Infinity;
  const squeeze = Math.max(0.2, Math.cos(lat * RAD));
  for (const shift of [0, 360, -360]) for (const r of rings) {
    const at = lon + shift;
    let inside = false;
    for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
      const [x1, y1, x2, y2] = [r[j], r[j + 1], r[i], r[i + 1]];
      if (y1 > lat !== y2 > lat && at < ((x2 - x1) * (lat - y1)) / (y2 - y1) + x1) inside = !inside;
      const dx = (x2 - x1) * squeeze, dy = y2 - y1, t = Math.min(1, Math.max(0, ((at - x1) * squeeze * dx + (lat - y1) * dy) / (dx * dx + dy * dy || 1)));
      near = Math.min(near, Math.hypot((at - x1) * squeeze - dx * t, lat - y1 - dy * t));
    }
    if (inside) return 0;
  }
  return near;
};
