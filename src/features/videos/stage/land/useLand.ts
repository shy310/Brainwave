import { useEffect, useMemo, useState } from 'react';
import { unpackRings, type MapView } from '@shared/geo';
import { LAND, SCALE } from './world';

let world: number[][] | undefined, detail: number[][] | undefined;
const loadDetail = () => import('./detail').then((m) => (detail ??= unpackRings(m.LAND, m.SCALE)));

/** Land as two paths in degrees: the ground, and its coast (the South Pole is no coast). With a frame (middle, then half the width and height, in degrees), only what can be seen in it. */
const landPaths = (rings: number[][], middle: number, frame: number[] | null) => {
  let ground = '', coast = '';
  const turn = Math.round(middle / 360) * 360;
  for (const shift of [turn - 360, turn, turn + 360]) for (const r of rings) {
    if (frame) {
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (let i = 0; i < r.length; i += 2) { x0 = Math.min(x0, r[i]); x1 = Math.max(x1, r[i]); y0 = Math.min(y0, r[i + 1]); y1 = Math.max(y1, r[i + 1]); }
      const [lon, lat, w, h] = frame;
      if (x1 + shift < lon - w || x0 + shift > lon + w || y1 < lat - h || y0 > lat + h) continue;
    }
    let pen = false;
    for (let i = 0; i < r.length; i += 2) {
      const p = `${+(r[i] + shift).toFixed(3)} ${+(-r[i + 1]).toFixed(3)}`, edge = r[i + 1] < -89;
      ground += (i ? 'L' : 'M') + p;
      if (!edge) coast += (pen ? 'L' : 'M') + p;
      pen = !edge;
    }
    ground += 'Z';
  }
  return { ground, coast };
};

/**
 * The land for a view of the world, on a board 100 wide and `height` high. Up
 * close the coast is drawn in detail; until that has arrived, and while the map
 * moves, the simple one is enough.
 */
export const useLand = (target: MapView, resting: boolean, height = 50) => {
  const close = height / target[3] < 60;
  const [, arrived] = useState(false);
  useEffect(() => { if (close && !detail) loadDetail().then(() => arrived(true), () => { /* the simple coast stays */ }); }, [close]);
  const fine = resting && close && detail !== undefined;
  // In steps of 10 degrees with room around it, so pushing the map around doesn't draw everything anew each time.
  const step = (v: number) => Math.round(v / 10) * 10, key = [step(target[0]), step(target[1]), Math.ceil(50 / target[2]) + 6, Math.ceil(height / 2 / target[3]) + 6].join();
  return useMemo(() => {
    const frame = key.split(',').map(Number);
    return landPaths(fine ? detail! : (world ??= unpackRings(LAND, SCALE)), frame[0], fine ? frame : null);
  }, [fine, key]);
};
