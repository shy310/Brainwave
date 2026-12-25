import type { Feeling } from './bus';

/**
 * Wave as numbers in, drawing out. He is water: one soft shape that can stretch, bend, flatten, curl over and grow soft
 * again. No arms, hands or legs, no mouth, no pupils, no eyebrows. What he has is his body, his eyes, his curl and his
 * spark, which can leave him for a moment to write, to point or to draw in the air.
 * One unit is about 1/118 of his height; (0, 0) is where he touches the ground, up is negative.
 */
export interface Pose {
  /** Tall (over 1) or flat (under 1). */ sq: number;
  /** Upper body to the side. */ lean: number;
  /** Belly out to the side, a bent drop. */ bow: number;
  /** Turned around the ground, in degrees. */ tilt: number;
  /** Turned around his middle, in degrees. */ spin: number;
  /** 1: the curl points right, -1: left, 0: straight up like a plain drop. */ face: number;
  /** The curl turned, in degrees, and made longer. */ curl: number; long: number;
  /** A shake that runs through him. */ wob: number;
  /** Where he looks, -1 to 1. */ gx: number; gy: number;
  /** Eyes: size, width, how open each is, happy arcs (1) or sleeping arcs (-1), half closed from above, and how that edge slopes. */
  eye: number; wide: number; openA: number; openB: number; arc: number; half: number; slope: number;
  /** His spark: away from its place, size, turn. */ sx: number; sy: number; ss: number; sr: number;
  /** Headphones, cable: there (1) or not (0). */
  phones: number; cable: number;
}
export const REST: Pose = {
  sq: 1, lean: 0, bow: 0, tilt: 0, spin: 0, face: 1, curl: 0, long: 0, wob: 0, gx: 0, gy: 0,
  eye: 1, wide: 1, openA: 1, openB: 1, arc: 0, half: 0, slope: 0,
  sx: 0, sy: 0, ss: 1, sr: 0,
  phones: 0, cable: 0,
};
/** What each feeling does to his body. */
export const FEELINGS: Record<Feeling, Partial<Pose>> = {
  happy: { openA: 0, openB: 0, arc: 1, sq: 1.05, curl: -6 },
  curious: { eye: 1.16, wide: 1.1, lean: 0.34, tilt: 5, curl: -14, long: 4, sq: 1.05 },
  thinking: { gx: 0.5, gy: -0.75, half: 0.3, lean: -0.2, curl: 16, sx: -26, sy: -22 },
  surprised: { eye: 1.2, wide: 1.5, sq: 1.19, curl: -26, long: 9, sy: -16 },
  proud: { openA: 0.1, openB: 0.1, arc: 1, sq: 1.26, bow: 0.45, lean: -0.16, gy: -0.8, curl: -20, sy: -14, ss: 1.5 },
  worried: { slope: -1, half: 0.32, eye: 1.02, sq: 0.9, curl: 24, lean: -0.12, sy: 12, ss: 0.85 },
  sleepy: { half: 0.52, openA: 0.85, openB: 0.85, arc: -1, sq: 0.86, curl: 26, gy: 0.4, lean: 0.1, sy: 16, ss: 0.85 },
  cheeky: { openB: 0, arc: 0.7, lean: 0.3, tilt: 5, curl: 10 },
};
type P = readonly [number, number];
export const TALL = 118;

/** The outline as cubic curves, from the ground up his left side, over the curl and down again. */
const CURLED: P[] = [[0, 0], [-28, 0], [-50, -22], [-50, -50], [-50, -82], [-17, -106], [13, -113.5], [23, -116], [30, -119], [35, -118.4], [38.5, -117.6], [38, -113.5], [35, -110.5], [28, -104], [25, -98], [30.5, -93], [39, -86], [50, -73], [50, -49], [50, -21], [27, 0], [0, 0]];
const PLAIN: P[] = [[0, 0], [-28, 0], [-50, -22], [-50, -50], [-50, -76], [-24, -90], [-11, -106], [-7, -111], [-5, -117], [-3, -120], [-1.8, -122], [1.8, -122], [3, -120], [5, -117], [7, -111], [11, -106], [24, -90], [50, -76], [50, -50], [50, -22], [28, 0], [0, 0]];
/** The dark inside of the curl. */
const HOLLOW: P[] = [[32.5, -112.5], [26, -105.5], [24.5, -98], [30.5, -93], [33, -91], [36, -88.6], [38, -87], [30, -89], [20, -90], [16.5, -94], [13, -99], [20, -108], [32.5, -112.5]];
/** The part of him the light falls on; the rest is his shade. */
const LIT: P[] = [[-64, -44], [-46, -34], [-36, -20], [-8, -19.5], [20, -19], [43, -40], [49, -76], [54, -90], [64, -110], [64, -140], [30, -150], [-30, -150], [-64, -140], [-66, -110], [-66, -70], [-64, -44]];

const smooth = (t: number) => { const c = Math.min(1, Math.max(0, t)); return c * c * (3 - 2 * c); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const n = (v: number) => (Math.abs(v) < 0.05 ? '0' : v.toFixed(1));

/** Moves a point of the resting shape to where it is in this pose. */
export const bend = (q: Pose, [x0, y0]: P, curlSide = Math.sign(q.face) || 1): P => {
  let x = x0, y = y0;
  const w = smooth((-y - 84) / 28);
  if (w > 0 && (q.curl || q.long)) {
    const px = 12 * q.face, py = -90, a = (q.curl * curlSide * w * Math.PI) / 180, dx = x - px, dy = y - py;
    const out = 1 + (q.long * w * w) / 26;
    x = px + (dx * Math.cos(a) - dy * Math.sin(a)) * out; y = py + (dx * Math.sin(a) + dy * Math.cos(a)) * out;
  }
  const h = Math.min(1.25, Math.max(0, -y / TALL)), flat = Math.max(0, 1 - q.sq), tall = Math.max(0, q.sq - 1);
  // The same water in another shape: what goes off the height comes out at the sides, most of it near the ground.
  x *= q.sq ** -0.55 * (1 + flat * 0.75 * Math.max(0, 1 - h) ** 1.5) * (1 - tall * 0.4 * h);
  y *= q.sq;
  x += q.bow * 20 * Math.sin(Math.PI * Math.min(1, h)) + q.lean * 36 * h ** 1.4 + q.wob * 7 * Math.sin(h * 6.6);
  y += Math.abs(q.lean) * 7 * h;
  if (q.spin) { const a = (q.spin * Math.PI) / 180, cy = -52 * q.sq, dx = x, dy = y - cy; x = dx * Math.cos(a) - dy * Math.sin(a); y = cy + dx * Math.sin(a) + dy * Math.cos(a); }
  if (q.tilt) { const a = (q.tilt * Math.PI) / 180, X = x; x = X * Math.cos(a) - y * Math.sin(a); y = X * Math.sin(a) + y * Math.cos(a); }
  return [x, y];
};
const curves = (pts: P[]) => { let d = `M${n(pts[0][0])} ${n(pts[0][1])}`; for (let i = 1; i < pts.length; i += 3) d += `C${n(pts[i][0])} ${n(pts[i][1])} ${n(pts[i + 1][0])} ${n(pts[i + 1][1])} ${n(pts[i + 2][0])} ${n(pts[i + 2][1])}`; return d + 'Z'; };
/** A closed soft line through points. */
const round = (pts: P[]) => { const m = (a: P, b: P): string => `${n((a[0] + b[0]) / 2)} ${n((a[1] + b[1]) / 2)}`; let d = `M${m(pts[pts.length - 1], pts[0])}`; pts.forEach((p, i) => { d += `Q${n(p[0])} ${n(p[1])} ${m(p, pts[(i + 1) % pts.length])}`; }); return d + 'Z'; };

export const body = (q: Pose) => {
  const f = Math.min(1, Math.abs(q.face)), left = q.face < 0, last = CURLED.length - 1;
  return curves(PLAIN.map((s, i) => { const c = left ? CURLED[last - i] : CURLED[i], cx = left ? -c[0] : c[0]; return bend(q, [mix(s[0], cx, f), mix(s[1], c[1], f)]); }));
};
export const lit = (q: Pose) => curves(LIT.map(([x, y]) => bend({ ...q, long: 0, curl: 0 }, [x > 50 ? x + q.long * 2 : x, y])));
export const hollow = (q: Pose) => curves(HOLLOW.map(([x, y]) => bend(q, [x * q.face, y])));

/** Both eyes sit on a ball, so when he looks aside they turn with it. */
const onBall = (q: Pose, side: number, up: number): { at: P; thin: number } => { const a = q.gx * 0.55 + side; return { at: bend(q, [46 * Math.sin(a), up + q.gy * 13 - Math.abs(q.gx) * 1.5]), thin: Math.max(0.35, Math.cos(a)) }; };
const turned = (q: Pose) => ((q.tilt + q.spin + q.lean * 14) * Math.PI) / 180;
export const eye = (q: Pose, which: 0 | 1, blink: number) => {
  const { at, thin } = onBall(q, which ? 0.25 : -0.21, -63);
  const o = Math.max(0, (which ? q.openB : q.openA) * (1 - blink)), s = q.eye, a = turned(q);
  // Open: an upright pill. Closed: a line that can bow up (glad) or down (asleep).
  const small = Math.min(1, 0.4 + q.sq * 0.6), W = mix(7.8, 4.3 * q.wide, Math.min(1, o * 1.6)) * s * mix(1, thin, 0.7), H = mix(2.15, 11.2, o) * s * small, r = Math.min(W, H);
  const cut = -H + q.half * 2 * H * 0.8, top: P[] = [], low: P[] = [];
  const put = (x: number, y: number): P => [at[0] + x * Math.cos(a) - y * Math.sin(a), at[1] + x * Math.sin(a) + y * Math.cos(a)];
  for (let i = 0; i <= 12; i++) {
    const u = Math.sin((i / 12 - 0.5) * Math.PI), x = u * W, high = H - r + Math.sqrt(Math.max(0, r * r - Math.max(0, Math.abs(x) - (W - r)) ** 2)), line = q.arc * (1 - o) * s * (6.4 * u * u - 3.6);
    const lid = q.half > 0.02 && o > 0.15 ? Math.min(high - 2.5, cut + q.slope * (which ? -1 : 1) * u * H * 0.4) : -99;
    top.push(put(x, line + Math.max(-high, lid))); low.unshift(put(x, line + high));
  }
  return round([...top, ...low]);
};
/** Where the spark floats when nothing else is asked of it: in the open side of the curl. */
export const sparkHome = (q: Pose): P => { const [x, y] = bend({ ...q, long: 0, curl: q.curl * 0.5 }, [49 * (q.face || 0.01), -101 - (1 - Math.min(1, Math.abs(q.face))) * 34]); return [x, y]; };
export const curlTip = (q: Pose): P => bend(q, [34 * q.face, -117]);
export const SPARK = 'M0-9.6C1.6-9.6 2.6-8.6 4-7.2L7.2-4C8.6-2.6 9.6-1.6 9.6 0S8.6 2.6 7.2 4L4 7.2C2.6 8.6 1.6 9.6 0 9.6S-2.6 8.600-4 7.200L-7.200 4C-8.600 2.600-9.600 1.600-9.600 0S-8.600-2.600-7.200-4L-4-7.200C-2.600-8.600-1.600-9.600 0-9.600Z';
