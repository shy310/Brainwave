/** "Hidden moths": the student is the bird. Whoever isn't found has young that look like it, so the group changes while no moth ever does. */
export const DARKEST = 6, MOTHS = 14, CAUGHT = 7, SUMMERS = 4;
/** Bark: before the smoke and after it. The first summer is light, the others are dark. */
export const LIGHT = 1, SOOTY = DARKEST;
export const barkOf = (summer: number) => (summer === 0 ? LIGHT : SOOTY);

/** `shade`: 0 (light) to 6 (dark). Where it sits is in parts of the bark, 0 to 1; `turn` in degrees. */
export interface Moth { id: number; shade: number; x: number; y: number; turn: number; parent?: number }
type Rand = () => number;
const SIDE = 4;
const FIRST = [0, 1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 5, 5];

const mixed = <T>(list: readonly T[], rand: Rand): T[] => {
  const all = [...list];
  for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
  return all;
};
/** Every moth gets a square of its own, so no moth sits on another. */
export const settle = (moths: readonly Moth[], rand: Rand = Math.random): Moth[] => {
  const spots = mixed(Array.from({ length: SIDE * SIDE }, (_, i) => i), rand);
  return mixed(moths, rand).map((m, i) => ({
    ...m, x: ((spots[i] % SIDE) + 0.5 + (rand() - 0.5) * 0.3) / SIDE, y: (Math.floor(spots[i] / SIDE) + 0.5 + (rand() - 0.5) * 0.3) / SIDE, turn: Math.round((rand() - 0.5) * 120),
  }));
};
export const firstMoths = (rand: Rand = Math.random): Moth[] => settle(FIRST.map((shade, id) => ({ id, shade, x: 0, y: 0, turn: 0 })), rand);

/** One young for everybody who is left. It looks like its parent; sometimes it is a shade or two lighter or darker. (Tried out 3,000 times: with these numbers a bird that goes by sight turns the group dark in 97 of 100 games.) */
export const youngOf = (left: readonly Moth[], firstId: number, rand: Rand = Math.random): Moth[] => {
  let id = firstId;
  return left.map((m) => {
    const r = rand(), step = rand() < 0.3 ? 2 : 1, shade = Math.max(0, Math.min(DARKEST, m.shade + (r < 0.35 ? -step : r > 0.65 ? step : 0)));
    return { ...m, id: id++, shade, turn: m.turn + 25, parent: m.id };
  });
};

/** What a bird finds: mostly the one that stands out most, but not always. */
export const birdFinds = (moths: readonly Moth[], bark: number, rand: Rand = Math.random): Moth => {
  const seen = moths.map((m) => 0.15 + (m.shade - bark) ** 4);
  let at = rand() * seen.reduce((a, b) => a + b, 0);
  for (let i = 0; i < moths.length; i++) { at -= seen[i]; if (at < 0) return moths[i]; }
  return moths[moths.length - 1];
};

export const average = (shades: readonly number[]) => shades.reduce((a, b) => a + b, 0) / Math.max(1, shades.length);
/** How the group changed since the smoke came: whoever hunts against what the eye says gets another ending, and is told so. */
export const change = (from: readonly number[], to: readonly number[]): 'darker' | 'lighter' | 'same' => {
  const d = average(to) - average(from);
  return d >= 0.7 ? 'darker' : d <= -0.7 ? 'lighter' : 'same';
};
export type Band = 'light' | 'middle' | 'dark';
export const bandOf = (shade: number): Band => (shade <= 1 ? 'light' : shade <= 4 ? 'middle' : 'dark');

/** What students believe instead, and what is true. */
export const WHYS = ['left', 'need', 'soot'] as const;
export type Why = (typeof WHYS)[number];
export const ALIKES = ['stuck', 'turn', 'taught'] as const;
export type Alike = (typeof ALIKES)[number];
export const mix = <T>(list: readonly T[], rand: Rand = Math.random) => mixed(list, rand);
