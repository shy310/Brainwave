// "Place it" questions in video lessons: the student slides a point along a graph
// or a number line. Which places are right is worked out here from the question's
// own check ("slope(x) = 4", "f(x) = 9", "x = 3/4"), never taken from the AI.
import { compilePlot } from './plot.js';

export interface Place { check: string; /** The curve the point rides on; "" on a number line. */ fn: string; xMin: number; xMax: number }

/** This close (as a part of the whole width) counts: about a fingertip on a phone. */
export const CLOSE = 0.035;

type Fn = (x: number) => number;

const side = (text: string, p: Place): Fn | null => {
  const s = text.trim(), h = (p.xMax - p.xMin) * 1e-4;
  const curve = p.fn ? compilePlot(p.fn) : null;
  if (/^slope\(x\)$/i.test(s)) return curve ? (x) => (curve.evaluate({ x: x + h }) - curve.evaluate({ x: x - h })) / (2 * h) : null;
  if (/f\(x\)/i.test(s) && !curve) return null;
  const f = compilePlot(s.replace(/f\(x\)/gi, `(${p.fn})`));
  return f && ((x) => f.evaluate({ x }));
};

const sides = (p: Place): [Fn, Fn] | null => {
  const parts = p.check.split('=');
  if (parts.length !== 2) return null;
  const a = side(parts[0], p), b = side(parts[1], p);
  return a && b ? [a, b] : null;
};

/** Every right place, from left to right. Empty when the check can't be used: no answer, everywhere right, or too many to be a question. */
export const placeAnswers = (p: Place): number[] => {
  const s = sides(p);
  if (!s || !(p.xMax > p.xMin)) return [];
  const d: Fn = (x) => s[0](x) - s[1](x);
  const N = 600, step = (p.xMax - p.xMin) / N;
  const xs = Array.from({ length: N + 1 }, (_, i) => p.xMin + i * step), ds = xs.map(d);
  const finite = ds.filter(Number.isFinite).map(Math.abs);
  if (!finite.length) return [];
  const scale = finite.reduce((a, b) => Math.max(a, b), 0);
  if (scale < 1e-9) return []; // always true
  const tiny = scale * 1e-6;
  const out: number[] = [];
  const add = (x: number) => {
    const near = Number(x.toFixed(6));
    if (Math.abs(d(x)) <= scale * 1e-4 && !out.some((o) => Math.abs(o - near) < step * 1.5)) out.push(near);
  };
  for (let i = 0; i <= N; i++) {
    if (Math.abs(ds[i]) <= tiny) { add(xs[i]); continue; }
    if (i === N || !(ds[i] * ds[i + 1] < 0)) {
      // The curve only touches the height (its top, say): narrow down on the closest spot.
      if (i > 0 && i < N && Math.abs(ds[i]) < Math.abs(ds[i - 1]) && Math.abs(ds[i]) <= Math.abs(ds[i + 1])) {
        let lo = xs[i - 1], hi = xs[i + 1];
        for (let k = 0; k < 60; k++) { const a = lo + (hi - lo) / 3, b = hi - (hi - lo) / 3; if (Math.abs(d(a)) < Math.abs(d(b))) hi = b; else lo = a; }
        if (Math.abs(d((lo + hi) / 2)) <= tiny) add((lo + hi) / 2);
      }
      continue;
    }
    let lo = xs[i], hi = xs[i + 1];
    for (let k = 0; k < 50; k++) { const mid = (lo + hi) / 2; if (d(lo) * d(mid) <= 0) hi = mid; else lo = mid; }
    add((lo + hi) / 2);
  }
  return out.length <= 4 ? out : [];
};

/** How a placed point did: right, or on which side of the nearest right place it is. */
export const judgePlace = (x: number, answers: number[], p: Pick<Place, 'xMin' | 'xMax'>): { result: 'right' | 'low' | 'high'; nearest: number } => {
  const nearest = answers.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a));
  return { nearest, result: Math.abs(x - nearest) <= (p.xMax - p.xMin) * CLOSE ? 'right' : x < nearest ? 'low' : 'high' };
};

/**
 * What the student's place means: the value of the checked thing there, and the one we want.
 * null when the question is about the place itself ("x = 3/4").
 */
export const placeMeaning = (x: number, p: Place): { here: number; wanted: number } | null => {
  const s = sides(p);
  if (!s || /^\s*x\s*=/i.test(p.check) || s[1](p.xMin) !== s[1](p.xMax)) return null;
  const here = s[0](x), wanted = s[1](x);
  return Number.isFinite(here) && Number.isFinite(wanted) ? { here, wanted } : null;
};
