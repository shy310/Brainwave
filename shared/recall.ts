/** "From memory": say what you still know of a lecture, one small part at a time, and compare it with the notes point by point. */
import type { Card } from './cardEdit.js';
import type { Notes } from './lectures.js';

/** More than this at once is too much to hold in mind. */
export const PART_SIZE = 5;

export interface RecallItem { /** Stays the same while the text does. */ key: string; text: string; /** The word to explain, in a part about key terms. */ term?: string }
export interface RecallPart { id: string; /** Empty for key terms. */ heading: string; items: RecallItem[] }

const keyOf = (text: string): string => {
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h * 33) ^ text.charCodeAt(i)) >>> 0;
  return `${h.toString(36)}${text.length.toString(36)}`;
};
/** Even parts: 6 points become 3 and 3, not 5 and 1. */
const split = <T,>(list: T[]): T[][] => {
  const n = Math.ceil(list.length / PART_SIZE), out: T[][] = [];
  for (let i = 0, from = 0; i < n; i++) { const size = Math.ceil((list.length - from) / (n - i)); out.push(list.slice(from, from + size)); from += size; }
  return out;
};

/** The notes in small parts; with `only`, just the points with these keys. */
export const recallParts = (notes: Notes, only?: string[]): RecallPart[] => {
  const want = only && new Set(only), seen = new Set<string>();
  const pick = (items: RecallItem[]) => items.filter((x) => x.text.trim() && !seen.has(x.key) && seen.add(x.key) && (!want || want.has(x.key)));
  const points = notes.sections.flatMap((s, i) => split(pick(s.points.map((text) => ({ key: keyOf(text), text })))).map((items, k) => ({ id: `s${i}.${k}`, heading: s.heading, items })));
  const terms = split(pick(notes.keyTerms.map((k) => ({ key: keyOf(`${k.term}|${k.definition}`), text: k.definition, term: k.term })))).map((items, k) => ({ id: `k${k}`, heading: '', items }));
  return [...points, ...terms];
};

/** The first words of a point, as a nudge. Never half a formula or half a bold word, and never the whole point. */
export const firstWords = (text: string): string => {
  const words = text.replace(/\$\$?[^$]*\$\$?/g, '…').replace(/[*_`]/g, '').split(/\s+/).filter(Boolean);
  const n = Math.min(3, Math.floor(words.length / 2));
  return n ? `${words.slice(0, n).join(' ').replace(/[,;:.…]+$/, '')} …` : '…';
};

/** A flashcard for a point that got away. */
export const cardFor = (item: RecallItem, heading: string): Card =>
  item.term ? { front: item.term, back: item.text } : { front: `${heading}: ${firstWords(item.text)}`.slice(0, 500), back: item.text };

/** What stayed and what got away, over all rounds so far. `open`: a round in the middle, to go on after a reload. */
export interface Recalled { at: number; known: string[]; missed: string[]; open?: { only: boolean; part: number; text: string; got: string[]; lost: string[] } }

/** The state after a round: what was asked now counts as answered now, everything else stays as it was. */
export const afterRound = (before: Recalled | undefined, got: string[], lost: string[], now: number): Recalled => {
  const asked = new Set([...got, ...lost]), rest = (list: string[] = []) => list.filter((k) => !asked.has(k));
  return { at: now, known: [...rest(before?.known), ...got], missed: [...rest(before?.missed), ...lost] };
};
/** What still counts: notes change, and points that are gone don't. */
export const stillThere = (r: Recalled | undefined, notes: Notes): { known: number; missed: string[]; all: number } => {
  const keys = new Set(recallParts(notes).flatMap((p) => p.items.map((x) => x.key)));
  return { known: (r?.known ?? []).filter((k) => keys.has(k)).length, missed: (r?.missed ?? []).filter((k) => keys.has(k)), all: keys.size };
};
