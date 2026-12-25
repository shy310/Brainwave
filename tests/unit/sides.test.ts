import { describe, expect, it } from 'vitest';
import { MOST_ATOMS, isBalanced, parseReaction } from '../../shared/chem';
import { LOCALES } from '../../shared/locales';
import { MOST, REACTIONS, REACTION_IDS, SIDES_LEVELS, answerOf, atomsOn, dailyReactions, equationOf, moreReactions, nextNumber, solutionOf, verdict, withNumbers } from '../../shared/sides';
import { REACTION_TEXTS } from '../../src/features/game/reactionTexts';

/** How many independent ways there are to balance it: the columns minus the rank of the table of atoms. */
const waysToBalance = (id: (typeof REACTION_IDS)[number]) => {
  const r = answerOf(id), terms = [...r.left.map((t) => ({ t, s: 1 })), ...r.right.map((t) => ({ t, s: -1 }))], els = [...new Set(terms.flatMap((x) => Object.keys(x.t.atoms)))];
  const m = els.map((el) => terms.map((x) => (x.t.atoms[el] ?? 0) * x.s));
  let rank = 0;
  for (let c = 0; c < terms.length && rank < m.length; c++) {
    const p = m.findIndex((row, i) => i >= rank && Math.abs(row[c]) > 1e-9);
    if (p < 0) continue;
    [m[rank], m[p]] = [m[p], m[rank]];
    for (let i = rank + 1; i < m.length; i++) { const k = m[i][c] / m[rank][c]; m[i] = m[i].map((v, j) => v - k * m[rank][j]); }
    rank++;
  }
  return terms.length - rank;
};
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

describe('Both sides: the puzzles', () => {
  it.each(REACTION_IDS)('%s has one answer, in the smallest whole numbers, and it can be drawn', (id) => {
    const r = parseReaction(REACTIONS[id][1])!, n = solutionOf(id);
    expect(isBalanced(r)).toBe(true);
    expect(waysToBalance(id)).toBe(1);
    expect(n.reduce(gcd)).toBe(1);
    expect(Math.max(...n)).toBeGreaterThan(1);
    expect(Math.max(...n)).toBeLessThanOrEqual(MOST);
    expect(atomsOn(r)).toBeLessThanOrEqual(MOST_ATOMS);
    for (const l of LOCALES) expect(REACTION_TEXTS[l][id]?.every((x) => x.length > 2), `${l} ${id}`).toBe(true);
  });
  it('the day has the same three for everyone, and all ten come before one comes again', () => {
    for (const level of SIDES_LEVELS) {
      expect(dailyReactions('2026-12-24', level)).toEqual(dailyReactions('2026-12-24', level));
      const three = ['2026-12-24', '2026-12-25', '2026-12-26'].flatMap((d) => dailyReactions(d, level));
      expect(new Set(three).size).toBe(9);
      expect(three.every((id) => REACTIONS[id][0] === level)).toBe(true);
    }
  });
  it('more: one that needed help comes back, none that was just played', () => {
    const more = moreReactions('hard', ['rain', 'rust'], ['cells', 'eggs', 'petrol']);
    expect(more).toHaveLength(3);
    expect(more[0]).toBe('rain');
    expect(more.filter((id) => ['cells', 'eggs', 'petrol', 'rust'].includes(id))).toEqual([]);
  });
});

describe('Both sides: the check and the hints', () => {
  it('names one element that does not fit, hydrogen and oxygen last', () => {
    expect(verdict('cells', [1, 1, 1, 1])).toEqual({ kind: 'not', count: { el: 'C', left: 6, right: 1 } });
    expect(verdict('cells', [1, 1, 6, 1])).toMatchObject({ kind: 'not', count: { el: 'H' } });
    expect(verdict('cells', [1, 1, 6, 6])).toMatchObject({ kind: 'not', count: { el: 'O' } });
    expect(verdict('cells', [1, 6, 6, 6])).toEqual({ kind: 'fits' });
  });
  it('right but twice as big is not wrong', () => {
    expect(verdict('rocket', [4, 2, 4])).toEqual({ kind: 'smaller', by: 2 });
    expect(nextNumber('rocket', [4, 2, 4])).toEqual({ formula: 'H2', n: 2 });
  });
  it.each(REACTION_IDS)('%s: following the hints always ends at the answer', (id) => {
    const r = answerOf(id), all = [...r.left, ...r.right];
    for (const start of [all.map(() => 1), all.map((_, i) => 1 + ((i * 7) % 5)), all.map(() => MOST)]) {
      let n = start, steps = 0;
      while (verdict(id, n).kind !== 'fits') {
        const h = nextNumber(id, n)!, i = all.findIndex((t) => t.formula === h.formula);
        expect(n[i]).not.toBe(h.n);
        n = n.map((v, k) => (k === i ? h.n : v));
        expect(++steps).toBeLessThanOrEqual(all.length);
      }
      expect(isBalanced(withNumbers(id, n))).toBe(true);
    }
  });
  it('writes the equation with the numbers the student chose', () => {
    expect(equationOf('rocket', [2, 1, 1])).toBe('2 H₂ + O₂ → H₂O');
  });
});
