import { describe, expect, it } from 'vitest';
import { PART_SIZE, afterRound, cardFor, firstWords, recallParts, stillThere } from '../../shared/recall';
import type { Notes } from '../../shared/lectures';

const notes = (n: number, terms = 2): Notes => ({
  title: 'Cells', summary: 'S', reminders: [],
  sections: [{ heading: 'Parts', points: Array.from({ length: n }, (_, i) => `Point number ${i} says something`) }, { heading: 'Energy', points: ['Mitochondria make most of the energy'] }],
  keyTerms: Array.from({ length: terms }, (_, i) => ({ term: `Term ${i}`, definition: `Meaning ${i}` })),
});
const keys = (ps: ReturnType<typeof recallParts>) => ps.flatMap((p) => p.items.map((x) => x.key));

describe('parts of the notes to say from memory', () => {
  it('holds every point once, never too many at a time, in even parts', () => {
    for (let n = 1; n <= 15; n++) {
      const parts = recallParts(notes(n, 7)), sizes = parts.filter((p) => p.heading === 'Parts').map((p) => p.items.length);
      expect(new Set(keys(parts)).size).toBe(n + 1 + 7);
      expect(keys(parts)).toHaveLength(n + 1 + 7);
      expect(Math.max(...parts.map((p) => p.items.length))).toBeLessThanOrEqual(PART_SIZE);
      expect(Math.max(...sizes) - Math.min(...sizes)).toBeLessThanOrEqual(1);
    }
  });
  it('asks a point that stands there twice only once, and skips empty ones', () => {
    const n = notes(2); n.sections[1].points = ['Point number 0 says something', '  ', 'New'];
    expect(recallParts(n).find((p) => p.heading === 'Energy')!.items.map((x) => x.text)).toEqual(['New']);
  });
  it('has no part without points', () => {
    const n = notes(1, 0); n.sections[1].points = [' '];
    expect(recallParts(n)).toHaveLength(1);
  });
  it('can ask only what got away', () => {
    const missed = [keys(recallParts(notes(6)))[4]];
    const parts = recallParts(notes(6), missed);
    expect(keys(parts)).toEqual(missed);
    expect(parts[0].heading).toBe('Parts');
    expect(recallParts(notes(6), [])).toEqual([]);
  });
});

describe('the nudge', () => {
  it('shows a few words, never the whole point', () => {
    expect(firstWords('**Osmosis** is the movement of water')).toBe('Osmosis is the …');
    expect(firstWords('Water moves')).toBe('Water …');
    expect(firstWords('Osmosis')).toBe('…');
    expect(firstWords('הגרעין שומר את החומר התורשתי')).toBe('הגרעין שומר …');
  });
  it('never shows half a formula', () => {
    expect(firstWords('The area is $\\pi r^2$ for every circle there is')).toBe('The area is …');
    expect(firstWords('$a^2 + b^2 = c^2$ holds in a right triangle')).not.toContain('$');
  });
});

describe('what stayed and what got away', () => {
  it('moves a point when it is answered again, and keeps the others', () => {
    const one = afterRound(undefined, ['a'], ['b', 'c'], 1);
    expect(one).toEqual({ at: 1, known: ['a'], missed: ['b', 'c'] });
    expect(afterRound(one, ['b'], ['c'], 2)).toEqual({ at: 2, known: ['a', 'b'], missed: ['c'] });
    expect(afterRound(one, [], ['a'], 3)).toEqual({ at: 3, known: [], missed: ['b', 'c', 'a'] });
  });
  it('ends a round that was open', () => {
    expect(afterRound({ at: 1, known: [], missed: [], open: { only: false, part: 1, text: 'x', got: [], lost: [] } }, ['a'], [], 2).open).toBeUndefined();
  });
  it('forgets points that are no longer in the notes', () => {
    const [a, b] = keys(recallParts(notes(2)));
    expect(stillThere({ at: 1, known: [a, 'gone'], missed: [b, 'gone too'] }, notes(2))).toEqual({ known: 1, missed: [b], all: 5 });
    expect(stillThere(undefined, notes(2)).missed).toEqual([]);
  });
});

it('makes a flashcard that asks for the point, not one that tells it', () => {
  const [point] = recallParts(notes(1))[0].items, term = recallParts(notes(1)).at(-1)!.items[0];
  expect(cardFor(point, 'Parts')).toEqual({ front: 'Parts: Point number …', back: 'Point number 0 says something' });
  expect(cardFor(term, '')).toEqual({ front: 'Term 0', back: 'Meaning 0' });
});
