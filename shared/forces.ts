/**
 * Forces on one thing, written as a line of text and worked out from it alone:
 *   '10kg on floor moving right: push "Push" 40N right, friction "Friction" 40N left'
 * Before the colon: how heavy it is, where it is ("on floor", "in air", "in space") and how it moves
 * now ("at rest", "moving right", "moving up 5 m/s"). After it: every force with a name for the cues,
 * the student's word for it, how strong, and which way. Nobody types in what happens next: the sum of
 * the forces, and the way the thing moves, are worked out here, so the picture can't be wrong.
 *
 * Left out on purpose, as in school books: turning, and forces that change with speed. Friction does
 * stop pushing when the thing stands still.
 */
export type Way = 'right' | 'left' | 'up' | 'down';
export type Vec = [x: number, y: number];
export interface Force { id: string; name: string; n: number; way: Way; /** Only holds back: friction, air, brakes. */ holds: boolean }
export interface Pushed { kg: number; /** The mass was written down, so it's shown. */ said: boolean; place: 'floor' | 'air' | 'space'; /** null: at rest. */ way: Way | null; /** m/s; 0 = "moving", nobody said how fast. */ speed: number; forces: Force[] }
/** What the forces do to its speed. */
export type Change = 'still' | 'steady' | 'faster' | 'slower' | 'turning';

export const WAYS: Record<Way, Vec> = { right: [1, 0], left: [-1, 0], up: [0, 1], down: [0, -1] };
const BACK: Record<Way, Way> = { right: 'left', left: 'right', up: 'down', down: 'up' };
const HOLDS = /^(friction|drag|air|brakes?|resistance|water)$/, WEIGHT = /^(weight|gravity)$/;
const MOST_FORCES = 5, EACH_WAY = 2;
/** The strongest force is at most this many times the weakest, or its arrow couldn't be seen beside it. */
export const TOO_FAR = 12;
const add = (a: Vec, b: Vec, k = 1): Vec => [a[0] + b[0] * k, a[1] + b[1] * k];
const size = (v: Vec) => Math.hypot(v[0], v[1]);
const zero = (x: number, of: number) => Math.abs(x) <= of * 1e-6 + 1e-12;
const same = (a: number, b: number) => Math.abs(a - b) <= Math.max(Math.abs(a), Math.abs(b)) * 0.02 + 1e-9;
/** 40, 2.5, 0.33 */
export const shortN = (v: number) => String(Number(v.toPrecision(v >= 100 ? 4 : 3)));

/** All forces together, in newtons. `hold`: how much of what holds back is left (0 when it stands still). */
export const netOf = (p: Pushed, hold = 1): Vec => p.forces.reduce<Vec>((sum, f) => add(sum, WAYS[f.way], f.n * (f.holds ? hold : 1)), [0, 0]).map((v, i) => {
  const all = p.forces.reduce((s, f) => s + Math.abs(WAYS[f.way][i]) * f.n, 0);
  return zero(v, all) ? 0 : v;
}) as Vec;

export const changeOf = (p: Pushed): Change => {
  const net = netOf(p), go = p.way && WAYS[p.way];
  if (!size(net)) return go ? 'steady' : 'still';
  if (!go) return 'faster';
  const along = net[0] * go[0] + net[1] * go[1];
  return along > 0 ? 'faster' : along < 0 ? 'slower' : 'turning';
};

/** Reads the forces on a thing, or says in English what is wrong with them. */
export const parseForces = (text: string): { pushed: Pushed } | { error: string } => {
  const m = /^([^:"]*):(.*)$/s.exec(text.trim());
  if (!m) return { error: 'it must start with the thing and a colon, like "10kg on floor at rest: push "Push" 40N right"' };
  let head = ` ${m[1].toLowerCase()} `;
  const take = (r: RegExp) => { const x = r.exec(head); if (x) head = head.replace(x[0], ' '); return x; };
  const kg = take(/\s(\d+(?:\.\d+)?)\s*kg\b/), place = take(/\b(?:on|in)\s+(?:the\s+)?(floor|ground|ice|air|space)\b/)?.[1];
  const moves = take(/\bmoving\s+(right|left|up|down)(?:\s+(?:at\s+)?(\d+(?:\.\d+)?)\s*m\/s)?/);
  take(/\bat\s+rest\b/);
  if (/\S/.test(head)) return { error: `"${head.trim()}" can't be read. Before the colon only the mass, "on floor", "in air" or "in space", and "at rest" or "moving right"` };
  const p: Pushed = { kg: kg ? Number(kg[1]) : 1, said: Boolean(kg), place: place === 'air' || place === 'space' ? place : 'floor', way: (moves?.[1] as Way | undefined) ?? null, speed: Number(moves?.[2] ?? 0), forces: [] };
  if (!(p.kg > 0 && p.kg <= 1e7)) return { error: 'the mass must be more than 0 kg' };
  for (const part of /^\s*(none|no forces?)?\s*$/i.test(m[2]) ? [] : m[2].split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/)) {
    const f = /^\s*(\p{L}[\p{L}\p{N}_-]*)\s*(?:"([^"]*)")?\s*(\d+(?:\.\d+)?)\s*N?\s+(right|left|up|down)\s*$/iu.exec(part);
    if (!f) return { error: `"${part.trim()}" is not a force. Write its name, how strong and which way: 'friction "Friction" 20N left'` };
    const id = f[1].toLowerCase().slice(0, 24), n = Number(f[3]);
    if (!(n > 0)) return { error: `"${f[1]}" is 0 N, so leave it out` };
    if (p.forces.some((x) => x.id === id)) return { error: `there are two forces called "${f[1]}"` };
    p.forces.push({ id, name: (f[2] || f[1]).trim().slice(0, 18), n, way: f[4].toLowerCase() as Way, holds: HOLDS.test(id) });
  }
  if (p.forces.length > MOST_FORCES) return { error: `there are more than ${MOST_FORCES} forces` };
  for (const way of Object.keys(WAYS) as Way[]) if (p.forces.filter((f) => f.way === way).length > EACH_WAY) return { error: `more than ${EACH_WAY} forces go ${way}. Add some of them together` };
  const strong = p.forces.map((f) => f.n);
  if (Math.max(...strong) / Math.min(...strong) > TOO_FAR) return { error: `the strongest force is more than ${TOO_FAR} times the weakest, and nobody would see that one. Take numbers that are closer together` };
  const net = netOf(p), go = p.way && WAYS[p.way];
  if (p.place === 'floor') {
    if (go?.[1]) return { error: 'it is on the floor, so it can\'t move up or down. Write "in air"' };
    if (net[1]) return { error: 'it is on the floor, so what goes up and what goes down must be equally strong; otherwise it would sink into the floor or take off. Give both, or neither' };
  }
  const weight = p.forces.find((f) => WEIGHT.test(f.id));
  if (weight && weight.way !== 'down') return { error: 'weight always goes down' };
  if (weight && p.said && p.place !== 'space' && !(weight.n / p.kg >= 9.7 && weight.n / p.kg <= 10.1)) return { error: `something of ${shortN(p.kg)} kg weighs about ${shortN(p.kg * 10)} N, not ${shortN(weight.n)} N` };
  if (p.place === 'air' && !weight && p.forces.some((f) => WAYS[f.way][1])) return { error: 'in the air its weight is missing. Add it: \'weight "Weight" 20N down\'' };
  const holds = p.forces.filter((f) => f.holds);
  for (const f of holds) {
    const drive = netOf(p, 0), w = WAYS[f.way];
    if (go ? w[0] * go[0] + w[1] * go[1] >= 0 : w[0] * drive[0] + w[1] * drive[1] >= 0) return { error: `"${f.id}" only holds back, so it must go against ${go ? 'the way the thing moves' : 'what pushes it'}` };
    // Standing still, it holds back exactly as much as is needed.
    if (!go && w[0] * net[0] + w[1] * net[1] > 0) return { error: `at rest, "${f.id}" can't be stronger than what pushes: it is just as strong, and nothing moves` };
  }
  if (go && holds.length && net[go[0] ? 1 : 0]) return { error: `leave "${holds[0].id}" out when the path is curved` };
  return { pushed: p };
};

/** The same as text, always written the same way. */
export const forcesText = (p: Pushed): string => {
  const head = [p.said && `${p.kg}kg`, p.place === 'floor' ? 'on floor' : `in ${p.place}`, p.way ? `moving ${p.way}${p.speed ? ` ${p.speed} m/s` : ''}` : 'at rest'].filter(Boolean).join(' ');
  return `${head}: ${p.forces.map((f) => `${f.id} "${f.name}" ${f.n}N ${f.way}`).join(', ') || 'none'}`;
};

// ── The film ───────────────────────────────────────────────────────────────

/** Board units (100 × 50) for a newton and for a metre, seconds of real time in a second of film, and how fast "moving" is. Everything that is compared shares one. */
export type Scale = [perNewton: number, perMetre: number, time: number, speed: number];
const LONG = 27, TALL = 13.5, FAST = 15, HURRY = 6;
/** A film goes on until the thing would be too fast to follow; then it starts again. */
export const TOP_SPEED = 48;

export const scaleFor = (all: Pushed[]): Scale => {
  // Two that go up or down stand on each other, so they have to fit together; to the sides they lie next to each other.
  const flat = Math.max(1e-9, ...all.flatMap((p) => p.forces.filter((f) => WAYS[f.way][0]).map((f) => f.n)));
  const tall = Math.max(1e-9, ...all.flatMap((p) => (['up', 'down'] as const).map((way) => p.forces.filter((f) => f.way === way).reduce((sum, f) => sum + f.n, 0))));
  const perNewton = Math.min(LONG / flat, TALL / tall);
  const a = Math.max(0, ...all.map((p) => size(netOf(p)) / p.kg)), given = Math.max(0, ...all.map((p) => p.speed)), moving = all.some((p) => p.way);
  // It is a true film, only faster or slower than life: one second of it is `time` seconds, and distances shrink with it.
  const speed = given || (a ? (a * FAST) / HURRY : 1);
  const time = a && moving ? ((speed / a) * HURRY) / FAST : 1;
  return [perNewton, moving ? FAST / (speed * time) : a ? HURRY / a : 1, time, speed].map((v) => Number(v.toPrecision(6))) as Scale;
};

export interface Moment { /** How far it has come, in board units (y up). */ at: Vec; /** Board units per second of film. */ v: Vec; /** How much of what holds back is there: 1, less when it stands, -1 when it turned round. */ hold: number }

/** Where it is after `t` seconds of film. */
export const momentAt = (p: Pushed, [, perMetre, time, usual]: Scale, t: number): Moment => {
  const go = p.way ? WAYS[p.way] : null, v0 = go ? (add([0, 0], go, p.speed || usual)) : [0, 0] as Vec, T = t * time;
  const show = (at: Vec, v: Vec, hold: number): Moment => ({ at: [at[0] * perMetre, at[1] * perMetre], v: [v[0] * perMetre * time, v[1] * perMetre * time], hold });
  const run = (from: Vec, v: Vec, net: Vec, s: number, hold: number) => show([0, 1].map((i) => from[i] + v[i] * s + ((net[i] / p.kg) * s * s) / 2) as Vec, [0, 1].map((i) => v[i] + (net[i] / p.kg) * s) as Vec, hold);
  const net = netOf(p), stop = go && changeOf(p) === 'slower' && p.forces.some((f) => f.holds) ? size(v0) / (size(net) / p.kg) : Infinity;
  if (T <= stop) return run([0, 0], v0, net, T, 1);
  // It has come to a stop, and what holds back only answers what still pushes.
  const there = add([0, 0], v0, stop / 2), drive = netOf(p, 0), most = size(add(netOf(p), drive, -1)), pushes = size(drive);
  if (pushes <= most) return show(there, [0, 0], most ? pushes / most : 0);
  return run(there, [0, 0], netOf(p, -1), T - stop, -1);
};

/** How long the film is, in seconds; Infinity when it can go on for ever. */
export const filmLength = (p: Pushed, scale: Scale): number => {
  if (!size(netOf(p))) return Infinity;
  for (let t = 0; t < 30; t += 0.25) if (size(momentAt(p, scale, t).v) > TOP_SPEED) return t;
  return Infinity;
};

/** Seconds of film until it stands for the first time, when it gets slower. */
export const untilStop = (p: Pushed, scale: Scale): number => (changeOf(p) === 'slower' ? (p.speed || scale[3]) / (size(netOf(p)) / p.kg) / scale[2] : Infinity);

/** The forces at a moment of the film: what holds back shrinks when the thing stands, or turns round with it. */
export const forcesNow = (p: Pushed, hold: number): Pushed => hold === 1 ? p : { ...p, forces: p.forces.map((f) => (f.holds ? { ...f, n: f.n * Math.abs(hold), way: hold < 0 ? BACK[f.way] : f.way } : f)).filter((f) => f.n > 1e-9) };

/** The sum as it's written: "60 − 20 = 40". null when the forces don't lie on one line. */
export const sumText = (p: Pushed): string | null => {
  const net = netOf(p);
  if (net[0] && net[1]) return null;
  const axis = net[1] || (!net[0] && !p.forces.some((f) => WAYS[f.way][0])) ? 1 : 0, sign = net[axis] < 0 ? -1 : 1;
  const on = p.forces.filter((f) => WAYS[f.way][axis]).sort((a, b) => (WAYS[b.way][axis] - WAYS[a.way][axis]) * sign);
  if (on.length < 2) return shortN(Math.abs(net[axis]));
  return `${on.map((f, i) => `${i ? (WAYS[f.way][axis] * sign > 0 ? ' + ' : ' − ') : ''}${shortN(f.n)}`).join('')} = ${shortN(Math.abs(net[axis]))}`;
};

// ── Checking what is said about it ─────────────────────────────────────────

const wayOf = (net: Vec): string => [net[0] > 0 ? 'right' : net[0] < 0 ? 'left' : '', net[1] > 0 ? 'up' : net[1] < 0 ? 'down' : ''].filter(Boolean).join(' and ');
const CHANGES: Change[] = ['still', 'steady', 'faster', 'slower', 'turning'];

/** What is wrong with "net=40 right", "net=0" or "speed=steady", or null. */
export const wrongForces = (p: Pushed, what: string, claim: string): string | null => {
  const said = claim.trim().toLowerCase();
  if (what === 'speed') {
    const real = changeOf(p), means = said === 'stops' ? 'slower' : said;
    if (!CHANGES.includes(means as Change)) return `"speed=${claim}" can't be read; write ${CHANGES.join(', ')} or stops`;
    if (said === 'stops' && !(real === 'slower' && momentAt(p, scaleFor([p]), 60).v.every((v) => v === 0))) return `"speed=stops" is not true: it ${real === 'slower' ? 'gets slower and then turns round' : `is "${real}"`}`;
    return means === real ? null : `"speed=${claim}" is not true: with these forces it is "${real}"`;
  }
  const net = netOf(p), n = size(net), m = /^(\d+(?:\.\d+)?)?\s*n?\s*(right|left|up|down)?$/.exec(said);
  if (!m || (m[1] === undefined && !m[2])) return `"net=${claim}" can't be read; write it like "net=40 right" or "net=0"`;
  if ((m[1] !== undefined && !same(Number(m[1]), n)) || (m[2] && m[2] !== wayOf(net))) return `"net=${claim}" is not true: all forces together are ${n ? `${shortN(n)} N ${wayOf(net)}` : '0 N'}`;
  return null;
};

/** A question's check: [next] net|speed, with "=" and a claim, or "net" alone when its number is asked. */
export const readForcesCheck = (check: string) => {
  const m = /^\s*(next\s+)?(net|speed)\s*(?:=\s*(.+))?$/i.exec(check);
  return m && { next: Boolean(m[1]), what: m[2].toLowerCase(), claim: m[3]?.trim() ?? '' };
};
/** Is this option that many newtons? "40 N", "40 Н", "$40\,\mathrm{N}$" */
export const isNewtons = (option: string, p: Pushed): boolean => { const m = /\d+(?:[.,]\d+)?/.exec(option); return Boolean(m) && same(Number(m![0].replace(',', '.')), size(netOf(p))); };
