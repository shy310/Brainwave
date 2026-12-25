// Geometry in video lessons. The AI only states facts ("AB=3, BC=4, B=90"); this
// file works out where every point is, refuses what can't exist, and compares
// every number written on the figure with the real length, angle or area. So a
// triangle in a lesson can't look right and be wrong. Pure numbers, tested.
//
// Two steps: solveFigure() finds the points in the figure's own units (y up);
// placeFigure() puts them on the board as big as fits and finds a free place for
// every name and label.
import { BOARD_H, BOARD_W, crosses, measure, outside, overlap, type Box } from './board.js';
import { compilePlot } from './math/plot.js';
import { regex } from './regex.js';

export interface P { x: number; y: number }
interface Drawn {
  id: string; shape: string; label: string; points: string; given: string; n: number; size: number;
}
export const FIGURE_SHAPES = ['triangle', 'quad', 'polygon', 'circle', 'point', 'segment', 'angle', 'square', 'area'];

/** A shape with its place in the figure's own units. */
export interface Geo {
  kind: 'poly' | 'circle' | 'line' | 'dot' | 'angle';
  pts: P[];
  r: number;
  /** Corners this shape brought in, to be named next to it. */
  names: string[];
  /** A square with a whole number of units on a side: how many, to draw them. */
  grid: number;
}
export interface Solved { geo: Map<string, Geo>; points: Map<string, P>; /** Points whose distances mean nothing, because no length was given. */ loose: Set<string>; problems: string[] }

const RAD = Math.PI / 180;
const sub = (a: P, b: P): P => ({ x: a.x - b.x, y: a.y - b.y });
export const dist = (a: P, b: P) => Math.hypot(a.x - b.x, a.y - b.y);
/** The angle at b, in degrees. */
export const angleAt = (a: P, b: P, c: P) => {
  const u = sub(a, b), v = sub(c, b);
  return Math.abs(Math.atan2(u.x * v.y - u.y * v.x, u.x * v.x + u.y * v.y)) / RAD;
};
export const areaOf = (p: P[]) => Math.abs(p.reduce((n, a, i) => { const b = p[(i + 1) % p.length]; return n + a.x * b.y - b.x * a.y; }, 0)) / 2;
const middle = (p: P[]): P => ({ x: p.reduce((n, q) => n + q.x, 0) / p.length, y: p.reduce((n, q) => n + q.y, 0) / p.length });

/** "A B C", "ABC" or "A1, B'" → the names of the points. */
export const namesOf = (s: string): string[] => {
  const parts = s.split(/[\s,;–-]+/).filter(Boolean);
  return parts.length === 1 ? parts[0].match(/\p{L}[\d'′]*/gu) ?? [] : parts;
};

/** A number written the way people write them on a figure: "5", "3,5 cm", "$\\sqrt{2}$", "x = 7". null when it is a letter or a question. */
export const labelNumber = (label: string): { value: number; decimals: number; about: boolean } | null => {
  let s = label.replace(/\$|\\,|\\;|\\text\{[^}]*\}|\\mathrm\{[^}]*\}/g, ' ').trim();
  const about = /≈|~|\\approx/.test(s);
  s = s.split(/=|≈|~|\\approx/).at(-1)!.trim();
  s = s.replace(/(\^\{?\\circ\}?|°)/g, '').replace(/(\d),(\d)/g, '$1.$2').replace(/\s+[\p{L}"'׳״]+[²³]?\.?$/u, '')
    .replace(/\\d?frac\{([^{}]+)\}\{([^{}]+)\}/g, '(($1)/($2))').replace(/\\sqrt\{([^{}]+)\}/g, 'sqrt($1)').replace(/√\s*(\d+(?:\.\d+)?)/g, 'sqrt($1)')
    .replace(/\\pi|π/g, 'pi').replace(/\\cdot|\\times|·|×/g, '*').replace(/[{}]/g, (c) => (c === '{' ? '(' : ')')).replace(/(\d)\s*(sqrt|pi)/g, '$1*$2').trim();
  if (!s || !/\d|pi/.test(s) || /[a-z]/i.test(s.replace(/sqrt|pi/g, ''))) return null;
  const value = compilePlot(s)?.evaluate({ x: 0 });
  if (value === undefined || !Number.isFinite(value)) return null;
  return { value, decimals: /^\d+\.(\d+)$/.exec(s)?.[1].length ?? 0, about };
};
const agrees = (n: NonNullable<ReturnType<typeof labelNumber>>, real: number) =>
  Math.abs(n.value - real) <= (n.about ? 0.55 : n.decimals ? 0 : 0.04) + (n.decimals ? 0.55 * 10 ** -n.decimals : 0);
const nice = (v: number) => String(Number(v.toFixed(2)));

interface Facts { side: Map<string, number>; angle: Map<string, number>; word: Map<string, number> }
const pair = (a: string, b: string) => [a, b].sort().join('|');

/** "AB=3, B=90, r=2" for a shape with these corners. */
const factsOf = (given: string, corners: string[], points: Map<string, P>): Facts | string => {
  const f: Facts = { side: new Map(), angle: new Map(), word: new Map() };
  for (const part of given.replace(/(\d),(\d)/g, '$1.$2').split(/[,;]/)) {
    const [k, v] = part.split('=').map((x) => x.trim());
    if (!k || v === undefined) continue;
    const other = namesOf(v);
    const num = other.length === 2 && other.every((x) => points.has(x)) ? dist(points.get(other[0])!, points.get(other[1])!) : labelNumber(v)?.value;
    if (num === undefined || num <= 0) return `"${part.trim()}" is not a positive number`;
    const names = namesOf(k.replace(/angle|∠|\\angle/g, ''));
    if (names.length && names.every((x) => corners.includes(x))) {
      if (names.length === 2) { f.side.set(pair(names[0], names[1]), num); continue; }
      f.angle.set(names.length === 3 ? names[1] : names[0], num); continue;
    }
    f.word.set(k.toLowerCase(), num);
  }
  return f;
};

/** Solve a triangle from what is known about it: its corners with the first side lying flat. Or why it can't be drawn. */
export const solveTriangle = (names: string[], side: Map<string, number>, angle: Map<string, number>): { pts: P[]; loose: boolean } | string => {
  const [A, B, C] = names;
  // s[i] is the side opposite corner i.
  const s: (number | undefined)[] = [side.get(pair(B, C)), side.get(pair(A, C)), side.get(pair(A, B))];
  const g: (number | undefined)[] = names.map((n) => angle.get(n));
  const third = () => {
    const known = g.filter((x) => x !== undefined) as number[];
    if (known.length === 2) g[g.indexOf(undefined)] = 180 - known[0] - known[1];
  };
  third();
  const sum = g.reduce((n: number, x) => n + (x ?? 0), 0);
  if (g.every((x) => x !== undefined) && (Math.abs(sum - 180) > 0.75 || g.some((x) => x! <= 0))) return 'its angles don\'t add up to 180 degrees';
  if (g.some((x) => x !== undefined && x >= 180)) return 'an angle is 180 degrees or more';
  const loose = !s.some((x) => x !== undefined);
  if (loose) s[2] = 4;
  for (let round = 0; round < 3 && s.some((x) => x === undefined); round++) {
    const i = [0, 1, 2].find((k) => g[k] !== undefined && s[k] === undefined && s[(k + 1) % 3] !== undefined && s[(k + 2) % 3] !== undefined);
    if (i !== undefined) { const p = s[(i + 1) % 3]!, q = s[(i + 2) % 3]!; s[i] = Math.sqrt(p * p + q * q - 2 * p * q * Math.cos(g[i]! * RAD)); break; }
    const k = [0, 1, 2].find((j) => s[j] !== undefined && g[j] !== undefined);
    if (k === undefined) return 'it needs three facts, like two sides and the angle between them';
    const ratio = s[k]! / Math.sin(g[k]! * RAD);
    for (let j = 0; j < 3; j++) {
      if (g[j] !== undefined && s[j] === undefined) s[j] = ratio * Math.sin(g[j]! * RAD);
      else if (g[j] === undefined && s[j] !== undefined) {
        const sin = s[j]! / ratio;
        if (sin > 1.0001) return 'no triangle has these sides and this angle';
        const a = Math.asin(Math.min(1, sin)) / RAD;
        if (s[j]! > s[k]! * 1.0001 && a < 89.5) return 'two different triangles fit these facts; give the angle between the two sides';
        g[j] = a;
      }
    }
    third();
  }
  if (s.some((x) => x === undefined)) return 'it needs three facts, like two sides and the angle between them';
  const [a, b, c] = s as number[];
  if (a + b <= c * 1.0001 || b + c <= a * 1.0001 || a + c <= b * 1.0001) return `no triangle has the sides ${nice(c)}, ${nice(a)} and ${nice(b)}`;
  const cos = (b * b + c * c - a * a) / (2 * b * c);
  const pts = [{ x: 0, y: 0 }, { x: c, y: 0 }, { x: b * cos, y: b * Math.sqrt(1 - cos * cos) }];
  // More facts than needed must agree with each other.
  for (let i = 0; i < 3; i++) {
    const real = angleAt(pts[(i + 1) % 3], pts[i], pts[(i + 2) % 3]), said = angle.get(names[i]);
    if (said !== undefined && Math.abs(real - said) > 0.75) return `with these sides the angle at ${names[i]} is ${nice(real)}, not ${nice(said)}`;
  }
  return { pts, loose };
};

/** Move a shape so the corners that exist already stay where they are, on the free side of what is there. */
const attach = (pts: P[], names: string[], points: Map<string, P>, taken: P[]): P[] => {
  const known = names.map((n, i) => ({ i, at: points.get(n) })).filter((x): x is { i: number; at: P } => !!x.at);
  if (known.length < 2) {
    if (known.length) { const d = sub(known[0].at, pts[known[0].i]); return pts.map((p) => ({ x: p.x + d.x, y: p.y + d.y })); }
    if (!taken.length) return pts;
    // A second figure stands to the right of the first.
    const right = Math.max(...taken.map((p) => p.x)), left = Math.min(...taken.map((p) => p.x)), low = Math.min(...taken.map((p) => p.y));
    const mine = Math.min(...pts.map((p) => p.x)), wide = Math.max(...pts.map((p) => p.x)) - mine;
    const gap = Math.max(right - left, wide) * 0.22;
    return pts.map((p) => ({ x: p.x - mine + right + gap, y: p.y - Math.min(...pts.map((q) => q.y)) + low }));
  }
  const [k, l] = known, u = sub(pts[l.i], pts[k.i]), v = sub(l.at, k.at), len = u.x * u.x + u.y * u.y;
  const turn = (flip: 1 | -1) => pts.map((p) => {
    const d = sub(p, pts[k.i]);
    // In the frame of the shared side; flipped, it lands on the other side of it.
    const along = (d.x * u.x + d.y * u.y) / len, across = (flip * (u.x * d.y - u.y * d.x)) / len;
    return { x: k.at.x + along * v.x - across * v.y, y: k.at.y + along * v.y + across * v.x };
  });
  const one = turn(1), two = turn(-1), others = taken.filter((p) => dist(p, k.at) > 1e-6 && dist(p, l.at) > 1e-6);
  if (!others.length) return middle(one).y >= middle(two).y ? one : two;
  const c = middle(others);
  return dist(middle(one), c) >= dist(middle(two), c) ? one : two;
};

/** Find every point of a figure, and what is wrong with it. `before`: the figure this one goes on drawing. */
export const solveFigure = (shapes: Drawn[], before?: Solved): Solved => {
  const points = new Map(before?.points), loose = new Set(before?.loose), geo = new Map<string, Geo>(), problems: string[] = [];
  const taken = (): P[] => [...points.values(), ...[...(before?.geo.values() ?? []), ...geo.values()].filter((g) => g.kind === 'circle').flatMap(({ pts: [c], r }) => [{ x: c.x - r, y: c.y - r }, { x: c.x + r, y: c.y + r }])];
  const circle = (name: string) => [...geo.values(), ...(before?.geo.values() ?? [])].find((g) => g.kind === 'circle' && points.has(name) && dist(g.pts[0], points.get(name)!) < 1e-9);
  const bad = (s: Drawn, why: string) => { problems.push(`the ${s.shape} "${s.id}": ${why}.`); return true; };

  /** true = dealt with, false = it waits for points that come later in the list. */
  const place = (s: Drawn): boolean => {
    const names = namesOf(s.points), at = names.map((n) => points.get(n)), all = at.every(Boolean), given = s.given.trim();
    const put = (kind: Geo['kind'], pts: P[], more: Partial<Geo> = {}) => {
      if (pts.some((p) => !Number.isFinite(p.x + p.y))) return bad(s, 'it can\'t be drawn');
      geo.set(s.id, { kind, pts, r: 0, names: names.filter((n) => !points.has(n)), grid: 0, ...more });
      return true;
    };
    /** A shape that brings its own corners. */
    const build = (pts: P[], free: boolean) => {
      const placed = attach(pts, names, points, taken());
      for (const [i, p] of placed.entries()) if (points.get(names[i]) && dist(points.get(names[i])!, p) > Math.max(1e-6, dist(pts[0], pts[1]) * 0.015)) return bad(s, `its facts don't fit where "${names[i]}" already is`);
      put('poly', placed);
      placed.forEach((p, i) => { if (!points.has(names[i])) { points.set(names[i], p); if (free) loose.add(names[i]); } });
      return true;
    };
    const facts = () => {
      const f = factsOf(given, names, points);
      if (typeof f !== 'string') names.forEach((a, i) => names.slice(i + 1).forEach((b) => { if (points.has(a) && points.has(b)) f.side.set(pair(a, b), dist(points.get(a)!, points.get(b)!)); }));
      return f;
    };
    switch (s.shape) {
      case 'triangle': {
        if (new Set(names).size !== 3) return bad(s, '"points" needs its three corners, like "A B C"');
        if (all) return put('poly', at as P[]);
        const f = facts();
        if (typeof f === 'string') return bad(s, f);
        const t = solveTriangle(names, f.side, f.angle);
        return typeof t === 'string' ? bad(s, t) : build(t.pts, t.loose);
      }
      case 'quad': {
        if (new Set(names).size !== 4) return bad(s, '"points" needs its four corners in order, like "A B C D"');
        if (all) return put('poly', at as P[]);
        const f = facts();
        if (typeof f === 'string') return bad(s, f);
        const [A, B, C, D] = names, free = !f.side.size;
        const w = f.side.get(pair(A, B)) ?? f.side.get(pair(C, D)) ?? (free ? 4 : 0), h = f.word.get('h') ?? f.word.get('height');
        if (!w) return bad(s, `give the side ${A}${B}`);
        const top = f.side.get(pair(C, D));
        if (h && top && Math.abs(top - w) > 1e-6) return build([{ x: 0, y: 0 }, { x: w, y: 0 }, { x: (w + top) / 2, y: h }, { x: (w - top) / 2, y: h }], free);
        const turn = f.angle.get(B) ?? f.angle.get(D) ?? 180 - (f.angle.get(A) ?? f.angle.get(C) ?? 90);
        if (turn >= 180 || turn <= 0) return bad(s, 'its angles can\'t be drawn');
        const e = f.side.get(pair(B, C)) ?? f.side.get(pair(A, D)) ?? (h ? h / Math.sin(turn * RAD) : w);
        const d = { x: e * Math.cos((180 - turn) * RAD), y: e * Math.sin((180 - turn) * RAD) };
        return build([{ x: 0, y: 0 }, { x: w, y: 0 }, { x: w + d.x, y: d.y }, d], free);
      }
      case 'polygon': {
        const n = Math.round(s.n || names.length);
        if (names.length === n && all && n > 2) return put('poly', at as P[]);
        if (n < 3 || n > 12) return bad(s, '"n" is the number of corners, 3 to 12');
        while (names.length < n) names.push(`${s.id}#${names.length + 1}`);
        const f = factsOf(given, names, points);
        if (typeof f === 'string') return bad(s, f);
        const free = !f.word.size && !f.side.size;
        const r = f.word.get('r') ?? (f.word.get('side') ?? [...f.side.values()][0] ?? 2) / (2 * Math.sin(Math.PI / n));
        return build(Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 - Math.PI / n + (2 * Math.PI * i) / n; return { x: r * Math.cos(a), y: r * Math.sin(a) }; }), free);
      }
      case 'circle': {
        const name = names[0] ?? `${s.id}#`;
        const f = factsOf(given, [], points);
        if (typeof f === 'string') return /[=]\s*\p{L}/u.test(given) ? false : bad(s, f);
        const d = f.word.get('d'), r = f.word.get('r') ?? (d ? d / 2 : 3), free = !f.word.size;
        const c = points.get(name) ?? (() => { const box = taken(); if (!box.length) return { x: 0, y: 0 }; const right = Math.max(...box.map((p) => p.x)), low = Math.min(...box.map((p) => p.y)); return { x: right + r * 1.4, y: low + r }; })();
        geo.set(s.id, { kind: 'circle', pts: [c], r, names: names.length && !points.has(name) ? [name] : [], grid: 0 });
        if (!points.has(name)) { points.set(name, c); if (free) loose.add(name); }
        return true;
      }
      case 'point': {
        const name = names[0] ?? s.id;
        if (names.length && all && !given) return put('dot', at as P[]);
        const words = given.split(/[\s,;]+/).filter(Boolean), how = words[0]?.toLowerCase();
        let p: P | undefined;
        const refs = namesOf(words.slice(1).filter((w) => !/^-?[\d.]+%?$/.test(w)).join(' ')), q = refs.map((n) => points.get(n));
        if (/^\(?\s*-?\d/.test(given)) { const [x, y] = [...given.matchAll(/-?\d+(?:\.\d+)?/g)].map((m) => Number(m[0])); if (y !== undefined) p = { x, y }; }
        else if (q.some((x) => !x) || !refs.length) return false;
        else if (how === 'mid' && q[1]) p = middle([q[0]!, q[1]]);
        else if (how === 'foot' && q[2]) { const d = sub(q[2], q[1]!), t = ((q[0]!.x - q[1]!.x) * d.x + (q[0]!.y - q[1]!.y) * d.y) / (d.x * d.x + d.y * d.y || 1); p = { x: q[1]!.x + d.x * t, y: q[1]!.y + d.y * t }; }
        else if (how === 'meet' && q[3]) { const d = sub(q[1]!, q[0]!), e = sub(q[3], q[2]!), det = d.x * e.y - d.y * e.x; if (Math.abs(det) > 1e-9) { const t = ((q[2]!.x - q[0]!.x) * e.y - (q[2]!.y - q[0]!.y) * e.x) / det; p = { x: q[0]!.x + d.x * t, y: q[0]!.y + d.y * t }; } }
        else if (how === 'on') {
          const v = Number(words.at(-1)!.replace('%', '')) / (words.at(-1)!.endsWith('%') ? 100 : 1);
          if (!Number.isFinite(v)) return bad(s, 'say where on it, like "on A B 0.3" or "on O 60"');
          if (q[1]) p = { x: q[0]!.x + (q[1].x - q[0]!.x) * v, y: q[0]!.y + (q[1].y - q[0]!.y) * v };
          else { const c = circle(refs[0]); if (!c) return false; p = { x: c.pts[0].x + c.r * Math.cos(v * RAD), y: c.pts[0].y + c.r * Math.sin(v * RAD) }; }
        }
        if (!p) return bad(s, `"given": "${given}" doesn't say where it is. Use "mid A B", "foot C A B", "on A B 0.3", "on O 60", "meet A B C D" or "2,3"`);
        if (points.has(name)) return bad(s, `there is a point "${name}" already`);
        geo.set(s.id, { kind: 'dot', pts: [p], r: 0, names: [name], grid: 0 });
        points.set(name, p);
        if (refs.length && refs.every((n) => loose.has(n))) loose.add(name);
        return true;
      }
      case 'segment':
        if (names.length !== 2 || names[0] === names[1]) return bad(s, '"points" needs its two ends, like "A B"');
        return all ? put('line', at as P[]) : false;
      case 'angle':
        if (names.length !== 3) return bad(s, '"points" needs three points with the corner in the middle, like "A B C"');
        if (!all) return false;
        return angleAt(at[0]!, at[1]!, at[2]!) < 1 ? bad(s, 'its two arms are the same line') : put('angle', at as P[]);
      case 'square': {
        if (names.length !== 2) return bad(s, '"points" needs the side it stands on, like "A B"');
        if (!all) return false;
        const [a, b] = at as P[], d = sub(b, a), rest = [...points.values()].filter((p) => dist(p, a) > 1e-9 && dist(p, b) > 1e-9), c = rest.length ? middle(rest) : { x: a.x, y: a.y + 1 };
        // Outwards: away from the rest of the figure.
        const left = d.x * (c.y - a.y) - d.y * (c.x - a.x) > 0, o = left ? { x: d.y, y: -d.x } : { x: -d.y, y: d.x };
        const side = dist(a, b), whole = Math.round(side);
        return put('poly', [a, b, { x: b.x + o.x, y: b.y + o.y }, { x: a.x + o.x, y: a.y + o.y }], { grid: Math.abs(side - whole) < 1e-6 && whole <= 12 && !names.some((n) => loose.has(n)) ? whole : 0 });
      }
      case 'area':
        if (names.length < 3) return bad(s, '"points" needs at least three corners');
        return all ? put('poly', at as P[]) : false;
      default: return true;
    }
  };

  let wait = shapes;
  for (let round = 0; wait.length && round <= shapes.length; round++) {
    const next = wait.filter((s) => !place(s));
    if (next.length === wait.length) break;
    wait = next;
  }
  for (const s of wait) problems.push(`the ${s.shape} "${s.id}" uses a point that nothing has made: "${[s.points, s.given].filter(Boolean).join(' / ')}".`);

  // Every number on the figure is compared with the figure.
  const marks = new Map<string, { id: string; real: number }>();
  for (const s of shapes) {
    const g = geo.get(s.id);
    if (!g) continue;
    const names = namesOf(s.points), free = names.some((n) => loose.has(n));
    const real = s.shape === 'segment' ? dist(g.pts[0], g.pts[1]) : s.shape === 'angle' ? angleAt(g.pts[0], g.pts[1], g.pts[2]) : s.shape === 'square' || s.shape === 'area' ? areaOf(g.pts) : null;
    const n = s.label && real !== null ? labelNumber(s.label) : null;
    if (n && real !== null) {
      if (free && s.shape !== 'angle') problems.push(`the ${s.shape} "${s.id}" says "${s.label}", but no length of this figure is given. Put it in "given".`);
      else if (!agrees(n, real)) { problems.push(`the ${s.shape} "${s.id}" says "${s.label}", but it really is ${nice(real)}. Fix the label or the facts.`); s.label = ''; }
    }
    // Sides or angles with the same marks say "these are equal".
    if ((s.shape === 'segment' || s.shape === 'angle') && s.n > 0) {
      const key = `${s.shape}${s.n}`, first = marks.get(key);
      if (!first) marks.set(key, { id: s.id, real: real! });
      else if (Math.abs(first.real - real!) > Math.max(0.02 * real!, 1e-6)) { problems.push(`"${first.id}" and "${s.id}" have the same marks but are not equal (${nice(first.real)} and ${nice(real!)}).`); s.n = 0; }
    }
  }
  return { geo, points, loose, problems };
};

const NAMES = regex(String.raw`(?<![\p{L}\d])[\p{Lu}\p{Lo}][\p{Lu}\p{Lo}\d'′]*(?![\p{L}])`, 'gu');
/** Which corners to name: only when the lesson speaks of them. A small child's triangle needs no letters. */
export const mentioned = (names: string[], text: string): Set<string> => {
  const all = new Set(names), out = new Set<string>();
  for (const [token] of text.matchAll(NAMES)) {
    const parts = token.match(/\p{L}[\d'′]*/gu) ?? [];
    if (parts.every((x) => all.has(x))) for (const x of parts) out.add(x);
  }
  // "A triangle…" speaks of no corner.
  return out.size === 1 && (out.has('A') || out.has('I')) ? new Set() : out;
};

export interface FigurePlace {
  /** On the board: x and y in turn. A circle: its middle and its radius. An angle: the corner and a point on each arm. */
  at: number[];
  marks: { t: string; x: number; y: number }[];
  lx?: number; ly?: number; lw?: number; lh?: number;
  grid?: number;
}
/** Room left at the edges for names: little if they fit, more if they don't. */
const EDGES = [[2, 3], [4, 6], [6, 9]] as const;

/** Put a figure on the board, as big as fits. `text` is what is said about it: corners that are spoken of get their name. */
export const placeFigure = (shapes: { s: Drawn; g: Geo }[], text: string): FigurePlace[] => {
  let last: FigurePlace[] = [];
  for (const [top, side] of EDGES) {
    const { out, worst } = placeWith(shapes, text, top, side);
    if (worst < 3) return out;
    last = out;
  }
  return last;
};

const placeWith = (shapes: { s: Drawn; g: Geo }[], text: string, TOP: number, SIDE: number): { out: FigurePlace[]; worst: number } => {
  let worst = 0;
  const ends = shapes.flatMap(({ s, g }) => {
    if (g.kind === 'circle') return [{ x: g.pts[0].x - g.r, y: g.pts[0].y - g.r }, { x: g.pts[0].x + g.r, y: g.pts[0].y + g.r }];
    return g.kind === 'line' && /\bline\b/.test(s.given) ? stretch(g.pts) : g.pts;
  });
  const x0 = Math.min(...ends.map((p) => p.x)), x1 = Math.max(...ends.map((p) => p.x)), y0 = Math.min(...ends.map((p) => p.y)), y1 = Math.max(...ends.map((p) => p.y));
  const k = Math.min((BOARD_W - 2 * SIDE) / Math.max(x1 - x0, 1e-9), (BOARD_H - 2 * TOP) / Math.max(y1 - y0, 1e-9), 40);
  const on = (p: P): P => ({ x: BOARD_W / 2 + (p.x - (x0 + x1) / 2) * k, y: BOARD_H / 2 - (p.y - (y0 + y1) / 2) * k });
  const flat = (pts: P[]) => pts.flatMap((p) => [on(p).x, on(p).y]).map((v) => Math.round(v * 100) / 100);

  const out: FigurePlace[] = shapes.map(({ s, g }) => {
    if (g.kind === 'circle') return { at: [...flat(g.pts), Math.round(g.r * k * 100) / 100], marks: [] };
    if (g.kind === 'line' && /\bline\b/.test(s.given)) return { at: flat(stretch(g.pts)), marks: [] };
    if (g.kind === 'angle') {
      const [a, b, c] = g.pts.map(on), deg = angleAt(g.pts[0], g.pts[1], g.pts[2]);
      // Narrow angles need a wider arc to be seen; no arc is longer than its arms.
      const r = Math.max(2.4, Math.min(deg < 35 ? 9 : deg < 60 ? 7 : 5.5, Math.min(dist(a, b), dist(c, b)) * 0.42)), arm = (p: P) => ({ x: b.x + ((p.x - b.x) / dist(p, b)) * r, y: b.y + ((p.y - b.y) / dist(p, b)) * r });
      return { at: [b, arm(a), arm(c)].flatMap((p) => [Math.round(p.x * 1000) / 1000, Math.round(p.y * 1000) / 1000]), marks: [] };
    }
    return { at: flat(g.pts), marks: [], ...(g.grid > 1 && s.shape === 'square' && { grid: g.grid }) };
  });

  // What names and labels must stay off: every line that is drawn.
  const lines = shapes.flatMap(({ g }, i) => {
    const a = out[i].at, p: P[] = [];
    if (g.kind === 'circle') for (let q = 0; q <= 24; q++) p.push({ x: a[0] + a[2] * Math.cos((q * Math.PI) / 12), y: a[1] + a[2] * Math.sin((q * Math.PI) / 12) });
    else if (g.kind !== 'dot') { for (let q = 0; q < a.length; q += 2) p.push({ x: a[q], y: a[q + 1] }); if (g.kind === 'poly') p.push(p[0]); }
    return p.slice(1).map((b, q) => ({ x1: p[q].x, y1: p[q].y, x2: b.x, y2: b.y }));
  });
  const heart = middle(shapes.flatMap(({ g }) => (g.kind === 'circle' ? [g.pts[0]] : g.pts)).map(on));
  const labels: Box[] = [];
  const best = (spots: P[], size: { w: number; h: number }, soft = 3): Box => {
    let win: Box | null = null, score = Infinity;
    spots.forEach((p, i) => {
      const b = { x: Math.min(BOARD_W - size.w / 2 - 0.4, Math.max(size.w / 2 + 0.4, p.x)), y: Math.min(BOARD_H - size.h / 2, Math.max(size.h / 2, p.y)), ...size };
      const tight = { ...b, w: b.w * 0.9, h: b.h * 0.78 };
      const v = i * 0.35 + outside(b) * 20 + dist(b, p) * 2 + labels.reduce((n, q) => n + overlap(b, q) * 8, 0) + lines.filter((l) => crosses(l, tight)).length * soft;
      if (v < score) { score = v; win = b; }
    });
    labels.push(win!);
    worst = Math.max(worst, score);
    return win!;
  };
  const around = (p: P, size: { w: number; h: number }, away: P) => {
    const base = Math.atan2(p.y - away.y, p.x - away.x);
    return [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.3, -2.3, 3.1].flatMap((d) => [0.6, 2.2].map((gap) => {
      const c = Math.cos(base + d), s = Math.sin(base + d), reach = Math.min(size.w / 2 / Math.max(Math.abs(c), 1e-6), size.h / 2 / Math.max(Math.abs(s), 1e-6)) + gap;
      return { x: p.x + c * reach, y: p.y + s * reach };
    }));
  };

  const spoken = mentioned(shapes.flatMap(({ s, g }) => [...g.names, ...namesOf(s.points)]), text);
  shapes.forEach(({ s, g }, i) => {
    if (g.kind === 'dot' && s.label) return;
    // An angle or a side can be the first to name a corner a "point" left bare.
    for (const name of g.names) {
      if (!spoken.has(name)) continue;
      const at = g.kind === 'poly' ? on(g.pts[namesOf(s.points).indexOf(name)] ?? g.pts[0]) : on(g.pts[0]);
      const size = { w: measure(name).w, h: 4.4 };
      const own = g.kind === 'poly' ? middle(g.pts.map(on)) : heart;
      const b = best(around(at, size, dist(at, own) < 0.5 ? { x: at.x, y: at.y - 1 } : own), size);
      out[i].marks.push({ t: name, x: b.x, y: b.y });
    }
  });
  // The tiles of a square already show how long its side is; the number would lie on top of them.
  const tiled = (g: Geo) => shapes.some((q) => q.g.grid > 1 && g.pts.every((p) => q.g.pts.slice(0, 2).some((v) => dist(v, p) < 1e-6)));
  shapes.forEach(({ s, g }, i) => {
    if (!s.label || (g.kind === 'line' && tiled(g))) return;
    const size = measure(s.label, 26), a = out[i].at;
    let spots: P[];
    if (g.kind === 'line') {
      const len = Math.hypot(a[2] - a[0], a[3] - a[1]) || 1, nx = -(a[3] - a[1]) / len, ny = (a[2] - a[0]) / len, off = (Math.abs(nx) * size.w) / 2 + (Math.abs(ny) * size.h) / 2 + 0.5;
      // Outside its own shape: away from the middle of the one polygon it is a side of.
      const homes = shapes.filter((q) => q.g.kind === 'poly' && g.pts.every((p) => q.g.pts.some((v) => dist(v, p) < 1e-6)));
      const own = homes.length === 1 ? middle(homes[0].g.pts.map(on)) : heart;
      const mid = { x: (a[0] + a[2]) / 2, y: (a[1] + a[3]) / 2 }, out1 = (mid.x - own.x) * nx + (mid.y - own.y) * ny >= 0 ? 1 : -1;
      spots = [0.5, 0.38, 0.62, 0.25, 0.75].flatMap((t) => [out1, -out1].map((d) => ({ x: a[0] + (a[2] - a[0]) * t + nx * off * d, y: a[1] + (a[3] - a[1]) * t + ny * off * d })));
    } else if (g.kind === 'angle') {
      const u = Math.atan2(a[3] - a[1], a[2] - a[0]), v = Math.atan2(a[5] - a[1], a[4] - a[0]), r = Math.hypot(a[2] - a[0], a[3] - a[1]);
      const half = Math.atan2(Math.sin(u) + Math.sin(v), Math.cos(u) + Math.cos(v)) || (u + Math.PI / 2);
      const straight = Math.abs(Math.cos(u) + Math.cos(v)) + Math.abs(Math.sin(u) + Math.sin(v)) < 1e-3 ? -Math.PI / 2 : half;
      spots = [0.4, 2, 4, 7].flatMap((gap) => [0, 0.18, -0.18].map((d) => {
        const c = Math.cos(straight + d), q = Math.sin(straight + d), reach = r + Math.min(size.w / 2 / Math.max(Math.abs(c), 1e-6), size.h / 2 / Math.max(Math.abs(q), 1e-6)) + gap;
        return { x: a[0] + c * reach, y: a[1] + q * reach };
      }));
      spots.push(...around({ x: a[0], y: a[1] }, size, { x: a[0] + Math.cos(straight), y: a[1] + Math.sin(straight) }));
    } else if (g.kind === 'dot') spots = around({ x: a[0], y: a[1] }, size, heart);
    else if (g.kind === 'circle') spots = [{ x: a[0], y: a[1] - a[2] - size.h / 2 - 0.6 }, { x: a[0], y: a[1] + a[2] + size.h / 2 + 0.6 }, { x: a[0], y: a[1] - a[2] / 2 }, { x: a[0], y: a[1] + a[2] / 2 }, { x: a[0], y: a[1] }];
    else { const c = middle(Array.from({ length: a.length / 2 }, (_, q) => ({ x: a[q * 2], y: a[q * 2 + 1] }))); spots = [c, { x: c.x, y: c.y + 4 }, { x: c.x, y: c.y - 4 }, { x: c.x + 5, y: c.y }, { x: c.x - 5, y: c.y }]; }
    const b = best(spots, size);
    Object.assign(out[i], { lx: b.x, ly: b.y, lw: b.w, lh: b.h });
  });
  return { out, worst };
};

/** A line goes on past its two points. */
const stretch = ([a, b]: P[]): P[] => { const d = sub(b, a); return [{ x: a.x - d.x * 0.18, y: a.y - d.y * 0.18 }, { x: b.x + d.x * 0.18, y: b.y + d.y * 0.18 }]; };
