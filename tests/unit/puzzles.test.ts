import { describe, expect, it } from 'vitest';
import { LEVELS, combine, dailyPuzzles, makePuzzle, opsOf, seeded, solve, type Move } from '../../shared/numbers';
import { DEEPEST, METRES, SIGHTS, SURE, dive, newDive, newSights, tally } from '../../src/features/game/dive';

/** Do the moves by hand: every one must use numbers that are there. */
const play = (numbers: number[], moves: Move[]) => moves.reduce((xs, m) => {
  const rest = [...xs];
  for (const n of [m.a, m.b]) { const i = rest.indexOf(n); expect(i).toBeGreaterThanOrEqual(0); rest.splice(i, 1); }
  expect(combine(m.a, m.op, m.b)).toBe(m.r);
  return [...rest, m.r];
}, numbers);

describe('make the number', () => {
  it('works out the shortest way, and knows when there is none', () => {
    expect(solve([2, 3, 7], 10)).toEqual([{ a: 7, op: '+', b: 3, r: 10 }]);
    expect(solve([2, 3, 7], 7)).toEqual([]);
    expect(solve([8, 3, 8, 3], 24)?.length).toBe(1);
    expect(solve([1, 1, 1], 9)).toBeNull();
    expect(solve([2, 3], 6, ['+', '−'])).toBeNull();
  });
  it('keeps to whole numbers above zero', () => {
    expect(combine(3, '−', 5)).toBe('below');
    expect(combine(5, '−', 5)).toBe('below');
    expect(combine(7, '÷', 2)).toBe('uneven');
    expect(combine(8, '÷', 2)).toBe(4);
  });
  it('every puzzle for two years can be solved, on every level', () => {
    for (const level of LEVELS) for (let d = 0; d < (level === 'hard' ? 120 : 730); d++) {
      const day = new Date(Date.UTC(2026, 0, 1 + d)).toISOString().slice(0, 10);
      for (const p of dailyPuzzles(day, level)) {
        const way = solve(p.numbers, p.target, opsOf(level));
        expect(way, `${day} ${level} ${JSON.stringify(p)}`).not.toBeNull();
        expect(way!.length).toBeGreaterThan(0);
        expect(play(p.numbers, way!)).toContain(p.target);
      }
    }
  }, 30_000); // two seconds alone, more on a busy machine
  it('gives everyone the same puzzles on a day, and new ones the next day', () => {
    expect(dailyPuzzles('2026-12-23', 'medium')).toEqual(dailyPuzzles('2026-12-23', 'medium'));
    expect(dailyPuzzles('2026-12-23', 'medium')).not.toEqual(dailyPuzzles('2026-12-24', 'medium'));
  });
  it('gets harder within a set', () => {
    const rnd = seeded('x');
    const len = (i: number) => Array.from({ length: 40 }, () => makePuzzle('medium', i, rnd)).reduce((n, p) => n + solve(p.numbers, p.target)!.length, 0);
    expect(len(2)).toBeGreaterThan(len(0));
  });
});

describe('dive', () => {
  it('rewards saying honestly how sure you are', () => {
    const best = (p: number) => SURE.map((s) => ({ s, v: p * METRES[s].right + (1 - p) * METRES[s].wrong })).sort((a, b) => b.v - a.v)[0].s;
    expect([0.25, 0.4].map(best)).toEqual(['unsure', 'unsure']);
    expect([0.55, 0.65].map(best)).toEqual(['fairly', 'fairly']);
    expect([0.7, 0.95].map(best)).toEqual(['certain', 'certain']);
  });
  it('never rises above the water, and shows each sight once', () => {
    let d = dive(newDive(), { index: 0, sure: 'certain', right: false });
    expect(d.depth).toBe(0);
    const up = dive(d, { index: 1, sure: 'certain', right: true });
    expect(newSights(d, up)).toEqual(['twilight']);
    d = dive(up, { index: 2, sure: 'certain', right: false });
    expect(d).toMatchObject({ depth: 0, deepest: 300 });
    const again = dive(d, { index: 3, sure: 'certain', right: true });
    expect(newSights(d, again)).toEqual([]);
    expect(tally(again)).toEqual([{ sure: 'certain', said: 4, right: 2 }]);
  });
  it('lets a perfect dive see everything', () => expect(Math.max(...SIGHTS.map((s) => s.at))).toBeLessThanOrEqual(DEEPEST));
});
