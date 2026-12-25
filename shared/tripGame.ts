/**
 * Draw the walk: Wave walks along a path between home and a tree, and the student draws how far from home it is at
 * every second. Whether a graph fits, and what a wrong one means, is worked out here.
 */
export const SECONDS = 6;
/** Metres from home to the tree. */
export const FAR = 6;
/** Where somebody is at second 0, 1, … 6, in whole metres from home. */
export type Trip = readonly number[];

/** One pool for each round: walk and stop; there and back; two speeds; starting at the tree. */
export const TRIPS: readonly (readonly Trip[])[] = [
  [[0, 1, 2, 3, 3, 3, 3], [0, 2, 4, 6, 6, 6, 6], [0, 0, 0, 1, 2, 3, 4]],
  [[0, 2, 4, 4, 4, 2, 0], [0, 1, 2, 3, 3, 3, 0], [0, 3, 6, 6, 4, 2, 0]],
  [[0, 1, 2, 3, 6, 6, 6], [0, 3, 6, 5, 4, 3, 2], [0, 2, 4, 4, 5, 6, 6]],
  [[6, 5, 4, 4, 4, 2, 0], [6, 3, 0, 0, 1, 2, 3], [6, 4, 2, 2, 3, 4, 5]],
];

const pick = <T>(all: readonly T[], random: () => number): T => all[Math.min(all.length - 1, Math.floor(random() * all.length))];
export const tripsFor = (random = Math.random): Trip[] => TRIPS.map((pool) => pick(pool, random));

/** The place at any moment, also between two seconds. */
export const placeAt = (trip: Trip, t: number): number => {
  const s = Math.max(0, Math.min(SECONDS, t)), i = Math.min(SECONDS - 1, Math.floor(s));
  return trip[i] + (trip[i + 1] - trip[i]) * (s - i);
};

/** `speed` in metres a second: below zero is back home, zero is standing still. */
export interface Leg { from: number; to: number; speed: number }
export const legsOf = (trip: Trip): Leg[] => {
  const legs: Leg[] = [];
  for (let i = 0; i < trip.length - 1; i++) {
    const speed = trip[i + 1] - trip[i], last = legs.at(-1);
    if (last && last.speed === speed) last.to = i + 1;
    else legs.push({ from: i, to: i + 1, speed });
  }
  return legs;
};

/** The first thing that doesn't fit. A leg that goes the wrong way says more than a point in the wrong place. */
export type Miss = { kind: 'start'; got: number; want: number } | { kind: 'stand'; from: number; to: number } | { kind: 'back'; from: number; to: number } | { kind: 'away'; from: number; to: number } | { kind: 'place'; at: number; got: number; want: number };
export const missOf = (truth: Trip, drawn: Trip): Miss | null => {
  if (truth[0] !== drawn[0]) return { kind: 'start', got: drawn[0], want: truth[0] };
  const legs = legsOf(truth);
  for (let i = 1; i <= SECONDS; i++) {
    const want = Math.sign(truth[i] - truth[i - 1]), got = Math.sign(drawn[i] - drawn[i - 1]);
    const leg = legs.find((l) => l.from < i && i <= l.to)!;
    if (want !== got) return { kind: want === 0 ? 'stand' as const : want < 0 ? 'back' as const : 'away' as const, from: leg.from, to: leg.to };
    if (truth[i] !== drawn[i]) return { kind: 'place', at: i, got: drawn[i], want: truth[i] };
  }
  return null;
};

// Reading: which walk belongs to this graph? The wrong stories are the ways students misread one.

export type Move = 'awaySlow' | 'awayFast' | 'still' | 'backSlow' | 'backFast';
export type Misread = 'hillUp' | 'hillSteep' | 'hillFlat' | 'hillDown' | 'hillCliff' | 'faster' | 'same' | 'slower';
/** `hill`: the graph as a picture of the ground. `speed`: height taken for speed. `swap`: slow for fast. `turn`: there for back. */
export type Reading = 'right' | 'hill' | 'speed' | 'swap' | 'turn';
export type Phrase = Move | Misread;

const FAST = 2;
const moveOf = (speed: number): Move => (speed === 0 ? 'still' : speed > 0 ? (speed >= FAST ? 'awayFast' : 'awaySlow') : speed <= -FAST ? 'backFast' : 'backSlow');
const flip = (speed: number) => (Math.abs(speed) >= FAST ? Math.sign(speed) : Math.sign(speed) * FAST);
const say: Record<Reading, (speed: number) => Phrase> = {
  right: moveOf,
  swap: (v) => moveOf(flip(v)),
  turn: (v) => moveOf(-v),
  hill: (v) => (v === 0 ? 'hillFlat' : v > 0 ? (v >= FAST ? 'hillSteep' : 'hillUp') : v <= -FAST ? 'hillCliff' : 'hillDown'),
  speed: (v) => (v === 0 ? 'same' : v > 0 ? 'faster' : 'slower'),
};
export const storyOf = (trip: Trip, as: Reading): Phrase[] => legsOf(trip).map((l) => say[as](l.speed)).filter((p, i, all) => p !== all[i - 1]);

/** The three stories of each round: first the two best-known misreadings, later only walks. */
export const READINGS: readonly (readonly Reading[])[] = [['right', 'hill', 'speed'], ['right', 'swap', 'hill'], ['right', 'speed', 'turn'], ['right', 'swap', 'turn']];
export const TRIP_ROUNDS = TRIPS.length;
export const mixed = <T>(all: readonly T[], random = Math.random): T[] => {
  const out = [...all];
  for (let i = out.length - 1; i > 0; i--) { const j = Math.min(i, Math.floor(random() * (i + 1))); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
};

// Speed: the same walk once more, told by how fast it is in each second. Below zero means back towards home.

/** The fastest anybody walks here, in metres a second. */
export const TOP_SPEED = 3;
export const speedsOf = (trip: Trip): number[] => trip.slice(1).map((m, i) => m - trip[i]);
/** Where these speeds lead. Wrong ones can lead past the tree, or behind the house. */
export const tripOf = (start: number, speeds: readonly number[]): Trip => speeds.reduce<number[]>((at, v) => [...at, at[at.length - 1] + v], [start]);

/** `copy`: the distance graph drawn once more, which is what most people try first. */
export type SpeedMiss = { kind: 'copy' } | { kind: 'stand'; from: number; to: number } | { kind: 'away'; from: number; to: number } | { kind: 'back'; from: number; to: number } | { kind: 'size'; from: number; to: number; want: number; got: number };
export const speedMissOf = (trip: Trip, speeds: readonly number[]): SpeedMiss | null => {
  const want = speedsOf(trip), i = want.findIndex((v, s) => v !== speeds[s]);
  if (i < 0) return null;
  if ([0, 1].some((late) => speeds.every((v, s) => v === Math.min(TOP_SPEED, trip[s + late])))) return { kind: 'copy' };
  const { from, to } = legsOf(trip).find((l) => l.from <= i && i < l.to)!;
  if (Math.sign(want[i]) !== Math.sign(speeds[i])) return { kind: want[i] === 0 ? 'stand' : want[i] > 0 ? 'away' : 'back', from, to };
  return { kind: 'size', from, to, want: want[i], got: speeds[i] };
};
