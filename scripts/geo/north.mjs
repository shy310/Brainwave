// The northern half of the Earth as seen from above the North Pole, for the "day and night" picture of a lesson.
// Made from the world map that make.mjs prepared: node scripts/geo/north.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const world = readFileSync('src/features/videos/stage/land/world.ts', 'utf8');
const scale = Number(/SCALE = (\d+)/.exec(world)[1]), rings = /LAND = '([^']+)'/.exec(world)[1].split(';');
const R = 1000, NEAR = 11, SMALL = 500;

const far = (p, a, b) => {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]], len = Math.hypot(dx, dy);
  return len ? Math.abs((p[0] - a[0]) * dy - (p[1] - a[1]) * dx) / len : Math.hypot(p[0] - a[0], p[1] - a[1]);
};
/** Leaves out the points that nobody would miss (Douglas and Peucker). */
const simple = (pts) => {
  if (pts.length < 3) return pts;
  let at = 0, most = 0;
  for (let i = 1; i < pts.length - 1; i++) { const d = far(pts[i], pts[0], pts.at(-1)); if (d > most) { most = d; at = i; } }
  return most <= NEAR ? [pts[0], pts.at(-1)] : [...simple(pts.slice(0, at + 1)).slice(0, -1), ...simple(pts.slice(at))];
};
const area = (p) => Math.abs(p.reduce((sum, [x, y], i) => { const [a, b] = p[(i + 1) % p.length]; return sum + x * b - a * y; }, 0) / 2);

const out = [];
for (const ring of rings) {
  const n = ring.trim().split(/\s+/).map(Number), pts = [];
  let north = false;
  for (let i = 0, lon = 0, lat = 0; i < n.length; i += 2) {
    lon += n[i]; lat += n[i + 1];
    if (lat > 0) north = true;
    // What lies south of the equator is behind the edge.
    const up = Math.max(0, lat / scale) * Math.PI / 180, a = (lon / scale) * Math.PI / 180;
    pts.push([R * Math.cos(up) * Math.cos(a), -R * Math.cos(up) * Math.sin(a)]);
  }
  // Antarctica would lie all around the edge and cover everything.
  if (!north) continue;
  const half = Math.floor(pts.length / 2), line = [...simple(pts.slice(0, half + 1)).slice(0, -1), ...simple([...pts.slice(half), pts[0]]).slice(0, -1)];
  if (line.length > 2 && area(line) > SMALL) out.push(`M${line.map((p) => p.map(Math.round).join(' ')).join('L')}Z`);
}
writeFileSync('src/features/videos/stage/land/north.ts', `// Made by scripts/geo/north.mjs from Natural Earth (public domain). Don't edit by hand.
/** Radius of the Earth in this drawing. Longitude 0 points to the right, and east goes against the clock. */
export const NORTH_R = ${R};
export const NORTH = '${out.join('')}';
`);
