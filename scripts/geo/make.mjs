// Makes the coastlines for maps in video lessons, and the rough country shapes
// the server uses to check where a place is. Run it only when they must change:
//   mkdir /tmp/geo && cd /tmp/geo && npm i world-atlas@2 topojson-client@3
//   node <repo>/scripts/geo/make.mjs /tmp/geo
// Source: Natural Earth (public domain) through world-atlas (ISC licence).
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const from = createRequire(join(process.argv[2], 'x.js')), root = fileURLToPath(new URL('../..', import.meta.url));
const { feature } = from('topojson-client');
const polygons = (g) => (g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : []);
const load = (name) => { const w = from(`world-atlas/${name}.json`), f = feature(w, w.objects[Object.keys(w.objects)[0]]); return f.features ?? [f]; };

/** Land that goes on across the 180th meridian in one piece, past 180, instead of jumping to -180. Antarctica goes all the way round, so it gets the pole as its edge. */
const whole = (ring) => {
  let turn = 0;
  const out = ring.map(([x, y], i) => { if (i) { const d = x - ring[i - 1][0]; if (d > 180) turn -= 360; else if (d < -180) turn += 360; } return [x + turn, y]; });
  return turn ? [...out, [out.at(-1)[0], -90], [out[0][0], -90]] : out;
};
const area = (r) => Math.abs(r.reduce((n, a, i) => { const b = r[(i + 1) % r.length]; return n + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2;
/** Douglas–Peucker: leave out points that lie closer than `tol` degrees to the line. */
const simplify = (pts, tol) => {
  if (pts.length < 5) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length >> 1], [pts.length >> 1, pts.length - 1]]; keep[pts.length >> 1] = 1;
  while (stack.length) {
    const [a, b] = stack.pop(); let far = 0, at = -1;
    const [x1, y1] = pts[a], [x2, y2] = pts[b], len = Math.hypot(x2 - x1, y2 - y1) || 1e-9;
    for (let i = a + 1; i < b; i++) { const d = Math.abs((x2 - x1) * (y1 - pts[i][1]) - (x1 - pts[i][0]) * (y2 - y1)) / len; if (d > far) { far = d; at = i; } }
    if (far > tol) { keep[at] = 1; stack.push([a, at], [at, b]); }
  }
  return pts.filter((_, i) => keep[i]);
};
/** Whole numbers, each as the step from the one before: "x y dx dy dx dy …". */
const pack = (ring, scale, tol) => {
  const r = simplify(ring, tol).map(([x, y]) => [Math.round(x * scale), Math.round(y * scale)]), out = [];
  let px = 0, py = 0;
  r.forEach(([x, y], i) => { if (i && x === px && y === py) return; out.push(x - px, y - py); px = x; py = y; });
  return out.length >= 8 ? out.join(' ') : '';
};
const coast = (name, scale, tol, least) => load(name).flatMap((f) => polygons(f.geometry)).flat().map(whole).filter((r) => area(r) >= least).map((r) => pack(r, scale, tol)).filter(Boolean).join(';');
const note = '// Made by scripts/geo/make.mjs from Natural Earth (public domain). Don\'t edit by hand.\n';
const save = (file, text) => { writeFileSync(join(root, file), text); console.log(file, Math.round(text.length / 1024), 'kB'); };

save('src/features/videos/stage/land/world.ts', `${note}export const SCALE = 10;\nexport const LAND = '${coast('land-110m', 10, 0.06, 0.4)}';\n`);
save('src/features/videos/stage/land/detail.ts', `${note}export const SCALE = 40;\nexport const LAND = '${coast('land-50m', 40, 0.025, 0.012)}';\n`);
const countries = load('countries-110m').map((f) => [f.properties.name, polygons(f.geometry).map((p) => pack(whole(p[0]), 10, 0.05)).filter(Boolean).join(';')]);
save('server/atlas/countries.ts', `${note}/** Rough outlines (tenths of a degree, packed like the coastlines) by English name. Only for checking, never shown. */\nexport const COUNTRIES: Record<string, string> = ${JSON.stringify(Object.fromEntries(countries), null, 0)};\n`);
