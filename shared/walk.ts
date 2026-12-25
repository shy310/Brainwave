/** A walk in a video lesson: one or two walkers on a straight path, and their distance–time graph. The app moves them and draws every point, so the picture can't be wrong. */
import type { Locale } from './locales.js';

/** Metres from home at second 0, 1, 2, … in whole numbers. */
export type Walk = readonly number[];
export const FAREST = 10, LEAST = 3, MOST = 9;
export const parseWalk = (text: string): Walk | null => {
  const all = text.trim().split(/[\s,;]+/).filter(Boolean).map(Number);
  return all.length >= LEAST && all.length <= MOST && all.every((n) => Number.isInteger(n) && n >= 0 && n <= FAREST) ? all : null;
};
export const lastSecond = (w: Walk) => w.length - 1;
/** Where somebody is at any moment, also between two seconds. */
export const whereAt = (w: Walk, t: number): number => {
  const s = Math.max(0, Math.min(lastSecond(w), t)), i = Math.min(lastSecond(w) - 1, Math.floor(s));
  return w[i] + (w[i + 1] - w[i]) * (s - i);
};
/** The top of the graph: a round number above everybody, and never so low that one step fills the picture. */
export const topOf = (walks: readonly Walk[]) => Math.max(4, ...walks.flat());

/** The cues for time: {s3} walks on (or looks back) to second 3, {go} walks to the end. */
export const GO = 'go';
export const momentsOf = (w: Walk): string[] => [...w.map((_, s) => `s${s}`), GO];
export const momentAt = (id: string, w: Walk): number | null => {
  if (id === GO) return lastSecond(w);
  const s = /^s(\d)$/.exec(id);
  return s && Number(s[1]) <= lastSecond(w) ? Number(s[1]) : null;
};

/** What a question can have checked: "walk at 4", "walk speed 0-3", "walk faster 0-2"; with two walkers the id of one behind it. */
export interface WalkCheck { what: 'at' | 'speed' | 'faster'; from: number; to: number; who: string }
export const readWalkCheck = (check: string): WalkCheck | null => {
  const m = /^\s*walk\s+(?:(at)\s+(\d)|(speed|faster)\s+(\d)\s*[-–]\s*(\d))(?:\s+([\p{L}\p{N}_-]+))?\s*$/iu.exec(check);
  if (!m) return null;
  return m[1] ? { what: 'at', from: Number(m[2]), to: Number(m[2]), who: m[6] ?? '' } : { what: m[3].toLowerCase() as 'speed' | 'faster', from: Number(m[4]), to: Number(m[5]), who: m[6] ?? '' };
};
const numbersIn = (s: string) => (s.match(/\d+(?:[.,]\d+)?/g) ?? []).map((n) => Number(n.replace(',', '.')));
/** What is wrong with a question about a walk, or null. `walkers` are the ones in the picture before it. */
export const wrongWalk = (c: WalkCheck, walkers: { id: string; name: string; walk: Walk }[], options: string[], right: number): string | null => {
  if (!walkers.length) return 'there is no walk before it';
  const end = lastSecond(walkers[0].walk);
  if (c.to > end || (c.what !== 'at' && c.from >= c.to)) return `the walk goes from second 0 to ${end}`;
  if (c.what === 'faster') {
    if (walkers.length < 2) return 'there is only one walker';
    const [a, b] = walkers.map((w) => Math.abs(w.walk[c.to] - w.walk[c.from]));
    const names = (o: string) => walkers.map((w) => o.toLowerCase().includes(w.name.toLowerCase())), is = names(options[right]);
    const fits = (n: boolean[]) => (a === b ? n[0] === n[1] : n[a > b ? 0 : 1] && !n[a > b ? 1 : 0]);
    return fits(is) && options.filter((o) => fits(names(o))).length === 1 ? null : a === b ? 'both are equally fast there' : `${walkers[a > b ? 0 : 1].name} is faster there (${Math.max(a, b)} m against ${Math.min(a, b)} m), and exactly one option must say so by that name`;
  }
  const w = walkers.length === 1 ? walkers[0] : walkers.find((x) => x.id === c.who);
  if (!w) return `say whose walk you mean: ${walkers.map((x) => x.id).join(' or ')}`;
  const want = c.what === 'at' ? w.walk[c.to] : Math.abs(w.walk[c.to] - w.walk[c.from]) / (c.to - c.from);
  const says = options.map((o) => { const n = numbersIn(o); return n.length === 1 && Math.abs(n[0] - want) < 0.01; });
  return says.filter(Boolean).length === 1 && says[right] ? null : `the answer is ${Math.round(want * 100) / 100}, and exactly that must be the right option, as a number, and only one`;
};

export const WALK_WORDS: Record<Locale, { metres: string; seconds: string; told: (w: Walk) => string }> = {
  en: { metres: 'Metres from home', seconds: 'Seconds', told: (w) => w.map((m, s) => `after ${s} s at ${m} m`).join(', ') },
  he: { metres: 'מטרים מהבית', seconds: 'שניות', told: (w) => w.map((m, s) => `בשנייה ${s} במרחק ${m} מטר`).join(', ') },
  ar: { metres: 'الأمتار عن البيت', seconds: 'الثواني', told: (w) => w.map((m, s) => `عند الثانية ${s} على بُعد ${m} م`).join('، ') },
  ru: { metres: 'Метры от дома', seconds: 'Секунды', told: (w) => w.map((m, s) => `через ${s} с — ${m} м`).join(', ') },
};
