// "Where is it?": put a city on the map. What to ask on which day, how far a
// guess is off, and what is worth knowing about the place. All of it is
// computed from the list, so nothing in the game can be made up.
import { kmBetween, type MapView } from './geo.js';
import type { Locale } from './locales.js';
import { seeded } from './numbers.js';
import { COUNTRY_NAMES, PLACE_ROWS } from './placeList.js';

export type PlacesLevel = 'easy' | 'medium' | 'hard';
export const PLACE_LEVELS: PlacesLevel[] = ['easy', 'medium', 'hard'];
export const PER_DAY = 5;

export interface Spot { x: number; y: number }
export interface Place extends Spot { id: string; level: 1 | 2 | 3; cc: string; names: string[] }
export const PLACES: Place[] = PLACE_ROWS.map(([id, level, cc, x, y, ...names]) => ({ id, level, cc, x, y, names }));
const byId = new Map(PLACES.map((p) => [p.id, p]));
export const placeOf = (id: string): Place | undefined => byId.get(id);

const LANG: Locale[] = ['en', 'he', 'ar', 'ru'];
export const cityName = (p: Place, locale: Locale) => p.names[LANG.indexOf(locale)];
export const countryName = (p: Place, locale: Locale) => COUNTRY_NAMES[p.cc][LANG.indexOf(locale)];

const POOL: Record<PlacesLevel, number[]> = { easy: [1], medium: [1, 2], hard: [2, 3] };
export const poolOf = (level: PlacesLevel) => PLACES.filter((p) => POOL[level].includes(p.level));
const shuffled = <T>(list: T[], rnd: () => number): T[] => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

/** Five places for a day, the same for everyone. Nothing comes back until the whole list has been asked. */
export const dailyPlaces = (day: string, level: PlacesLevel): string[] => {
  const pool = poolOf(level), rounds = Math.floor(pool.length / PER_DAY), n = Math.floor(Date.parse(`${day}T00:00:00Z`) / 864e5);
  const at = ((n % rounds) + rounds) % rounds;
  return shuffled(pool, seeded(`${level} ${Math.floor(n / rounds)}`)).slice(at * PER_DAY, (at + 1) * PER_DAY).map((p) => p.id);
};
/** Five more: first the ones that went wrong earlier, then new ones. */
export const morePlaces = (level: PlacesLevel, missed: string[], just: string[], rnd: () => number = Math.random): string[] => {
  const pool = poolOf(level).filter((p) => !just.includes(p.id)), old = shuffled(pool.filter((p) => missed.includes(p.id)), rnd).slice(0, 3);
  return shuffled([...old, ...shuffled(pool.filter((p) => !old.includes(p)), rnd).slice(0, PER_DAY - old.length)], rnd).map((p) => p.id);
};

/** This close is as good as right; then how fast the points go down, in km. */
const SCALE: Record<PlacesLevel, [number, number]> = { easy: [400, 3500], medium: [300, 2500], hard: [250, 2000] };
export const pointsFor = (km: number, level: PlacesLevel) => { const [near, far] = SCALE[level]; return km <= near ? 100 : Math.round(100 * Math.exp((near - km) / far)); };
/** Below this a place is asked again. */
export const MISSED = 50;

export type Direction = 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w' | 'nw';
/** The short way round from one longitude to another, in degrees. */
export const turn = (from: number, to: number) => ((((to - from + 180) % 360) + 360) % 360) - 180;
/** How far a guess is from the place, and on which side of it, the way you see it on the map. */
export const compare = (guess: Spot, place: Spot): { km: number; side: Direction } => {
  const dx = turn(place.x, guess.x) * Math.cos((((place.y + guess.y) / 2) * Math.PI) / 180), dy = guess.y - place.y;
  return { km: kmBetween(guess, place), side: (['e', 'ne', 'n', 'nw', 'w', 'sw', 's', 'se'] as const)[(Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8] };
};

/** Something true about where it is: on the equator, or exactly as far north (or south) as a famous city on another side of the world. */
export const factAbout = (p: Place): { kind: 'equator' } | { kind: 'north' | 'south'; other: Place } | null => {
  if (Math.abs(p.y) < 2) return { kind: 'equator' };
  const others = PLACES.filter((q) => q.level < 3 && Math.abs(q.y - p.y) <= 1.1 && Math.sign(q.y) === Math.sign(p.y) && Math.abs(turn(p.x, q.x)) >= 40)
    .sort((a, b) => a.level - b.level || Math.abs(a.y - p.y) - Math.abs(b.y - p.y));
  return others[0] ? { kind: p.y > 0 ? 'north' : 'south', other: others[0] } : null;
};

/** The straight way over the ground, as points in degrees that go on past 180 instead of jumping. */
export const straightWay = (a: Spot, b: Spot, steps = 40): Spot[] => {
  const r = Math.PI / 180, v = ({ x, y }: Spot) => [Math.cos(y * r) * Math.cos(x * r), Math.cos(y * r) * Math.sin(x * r), Math.sin(y * r)];
  const p = v(a), q = v(b), w = Math.acos(Math.min(1, Math.max(-1, p[0] * q[0] + p[1] * q[1] + p[2] * q[2])));
  if (w < 1e-6) return [a, b];
  let last = a.x;
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps, s = Math.sin((1 - t) * w) / Math.sin(w), u = Math.sin(t * w) / Math.sin(w), [x, y, z] = [0, 1, 2].map((k) => s * p[k] + u * q[k]);
    last += turn(last, Math.atan2(y, x) / r);
    return { x: last, y: Math.asin(Math.min(1, Math.max(-1, z))) / r };
  });
};

// ── The board: 100 wide, `height` high ─────────────────────────────────────

/** The whole world without the South Pole, where there is no city to find. */
export const worldView = (): MapView => [0, 13, 100 / 360, 0.35];
const AREA = 44;
/** About a continent, in its true shape, around a spot. */
export const areaView = (p: Spot, height: number, tall = AREA): MapView => {
  const perLat = height / tall, y = Math.max(-62, Math.min(74, p.y));
  return [p.x, y, perLat * Math.max(0.35, Math.cos(y * (Math.PI / 180))), perLat];
};
/** The guess and the real place together, or the whole world when they are too far apart. */
export const bothView = (guess: Spot, place: Spot, height: number): MapView => {
  const dx = turn(place.x, guess.x), mid = { x: place.x + dx / 2, y: (place.y + guess.y) / 2 }, v = areaView(mid, height, Math.max(14, Math.abs(dx) * 0.62 * (height / 50) * 1.35, Math.abs(place.y - guess.y) * 1.7));
  return height / v[3] > 95 ? worldView() : v;
};
/** An area that holds the place, but not in its middle: that would give it away. */
export const hintView = (p: Place, height: number): MapView => {
  const rnd = seeded(p.id), v = areaView(p, height);
  return areaView({ x: p.x + ((rnd() - 0.5) * 60) / v[2], y: p.y + ((rnd() - 0.5) * height * 0.55) / v[3] }, height);
};
export const toBoard = ([lon, lat, kx, ky]: MapView, height: number, p: Spot): Spot => ({ x: 50 + turn(lon, p.x) * kx, y: height / 2 - (p.y - lat) * ky });
export const fromBoard = ([lon, lat, kx, ky]: MapView, height: number, p: Spot): Spot => ({ x: turn(0, lon + (p.x - 50) / kx), y: Math.max(-85, Math.min(85, lat - (p.y - height / 2) / ky)) });
