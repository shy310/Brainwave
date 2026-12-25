/**
 * "Which came first?": events with a year, and rounds of them whose order is certain.
 * Only the years stand here; what happened is told in src/features/game/whenTexts.ts.
 */
export const WHEN_LEVELS = ['easy', 'medium', 'hard'] as const;
export type WhenLevel = (typeof WHEN_LEVELS)[number];

/** Year (before Christ: negative), how well known it is, and whether the year itself is only known roughly. */
const E = <const T extends Record<string, readonly [year: number, level: 1 | 2 | 3, about?: 'about']>>(x: T) => x;
const EVENTS = E({
  cave: [-18000, 1, 'about'], farm: [-9500, 1, 'about'], writing: [-3200, 2, 'about'], pyramid: [-2560, 1, 'about'], olympia: [-776, 2], coins: [-600, 3, 'about'],
  athens: [-508, 3], alexander: [-323, 3], china: [-221, 3], caesar: [-44, 2], pompeii: [79, 2], paper: [105, 3], rome: [476, 2], algebra: [820, 2, 'about'],
  magna: [1215, 2], plague: [1347, 2], machu: [1450, 3, 'about'], istanbul: [1453, 3], gutenberg: [1455, 1, 'about'], columbus: [1492, 1], mona: [1503, 2, 'about'],
  around: [1522, 2], copernicus: [1543, 2], hamlet: [1600, 2, 'about'], jupiter: [1610, 2], taj: [1632, 3, 'about'], newton: [1687, 2], mozart: [1756, 2],
  steam: [1769, 3], usa: [1776, 1], balloon: [1783, 2], bastille: [1789, 1], vaccine: [1796, 2], photo: [1826, 3, 'about'], train: [1830, 2], darwin: [1859, 2],
  slavery: [1865, 2], elements: [1869, 2], phone: [1876, 1], bulb: [1879, 1], eiffel: [1889, 1], xray: [1895, 2], games: [1896, 2], plane: [1903, 1],
  curie: [1911, 2], titanic: [1912, 1], ww1: [1914, 1], gravity: [1915, 2], penicillin: [1928, 2], ww2: [1945, 1], dna: [1953, 2], sputnik: [1957, 2],
  gagarin: [1961, 1], moon: [1969, 1], mobile: [1973, 2], smallpox: [1980, 3], wall: [1989, 1], web: [1991, 1], mandela: [1994, 2], dolly: [1996, 2],
  genome: [2003, 3], iphone: [2007, 1], blackhole: [2019, 2],
});
export type EventId = keyof typeof EVENTS;
export const EVENT_IDS = Object.keys(EVENTS) as EventId[];
export const yearOf = (id: EventId): number => EVENTS[id][0];
export const isAbout = (id: EventId): boolean => (EVENTS[id] as readonly unknown[])[2] === 'about';
const hardness = (id: EventId): number => EVENTS[id][1];

/** How far off a rough year can be: more, the longer ago it is. */
const slack = (id: EventId) => (isAbout(id) ? Math.max(10, 0.03 * (2026 - yearOf(id))) : 0);
/** Years that lie between two cards of a round, at least. */
export const LEAST: Record<WhenLevel, number> = { easy: 10, medium: 5, hard: 2 };
/** Nobody can argue about the order of these two. */
export const clearOrder = (a: EventId, b: EventId, least: number): boolean => Math.abs(yearOf(a) - yearOf(b)) >= slack(a) + slack(b) + least;

/** Cards to place in one round; one more lies there from the start. */
export const ROUND = 8;

const shuffle = <T>(list: T[], rand: () => number): T[] => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
};

/** The cards of one round, the first one already on the line. Events that went wrong before come back. */
export const dealRound = (level: WhenLevel, missed: EventId[] = [], rand: () => number = Math.random): EventId[] => {
  const top = WHEN_LEVELS.indexOf(level) + 1;
  const pool = shuffle(EVENT_IDS.filter((id) => hardness(id) <= top), rand);
  // On the harder levels most cards should really be harder ones.
  if (top > 1) pool.sort((a, b) => Number(hardness(b) === top) - Number(hardness(a) === top) + (rand() < 0.4 ? 1 : 0));
  const back = shuffle(missed.filter((id) => id in EVENTS), rand).slice(0, 3);
  const out: EventId[] = [];
  for (const id of [...back, ...pool]) if (out.length <= ROUND && !out.includes(id) && out.every((x) => clearOrder(x, id, LEAST[level]))) out.push(id);
  const mixed = shuffle(out, rand);
  // Start from something that isn't at an end, so the first card can go before or after it.
  const byYear = [...mixed].sort((a, b) => yearOf(a) - yearOf(b)), start = byYear[Math.floor(byYear.length / 2)];
  return [start, ...mixed.filter((x) => x !== start)];
};

/** Where an event belongs on a line that is in order: how many stand before it. */
export const placeOf = (line: EventId[], id: EventId): number => line.filter((x) => yearOf(x) < yearOf(id)).length;
