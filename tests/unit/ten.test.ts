import { describe, expect, it } from 'vitest';
import { ROUNDS, TEN_PARTS, answerOf, choicesOf, dotsOf, makeRound, placeOf, tasksOf } from '../../shared/ten';
import { TEN_TEXTS } from '../../src/features/game/tenTexts';
import { ideasFor } from '../../src/features/media/ideas';
import { isYoung } from '../../shared/grades';
import { LOCALES } from '../../shared/locales';

describe('make ten', () => {
  it('asks six different things, and the answer is always among the numbers', () => {
    for (const part of TEN_PARTS) for (let i = 0; i < 50; i++) {
      const round = makeRound(part);
      expect(new Set(round.map((x) => `${x.a}+${x.b}`)).size).toBe(ROUNDS);
      for (const task of round) expect(choicesOf(task)).toContain(answerOf(task));
    }
  });
  it('make ten is always ten, and adding always goes past it', () => {
    for (const x of tasksOf('ten').flat()) expect(x.a + answerOf(x)).toBe(10);
    const adds = tasksOf('add').flat();
    for (const x of adds) { expect(x.a + x.b).toBeGreaterThan(10); expect(x.b).toBeLessThanOrEqual(x.a); expect(answerOf(x)).toBe(x.a + x.b); }
    expect(new Set(adds.map((x) => x.a + x.b))).toEqual(new Set([11, 12, 13, 14, 15, 16, 17, 18]));
  });
  it('taking away always goes from above ten to below it, with ten on the way', () => {
    const takes = tasksOf('take').flat();
    expect(new Set(takes.map((x) => `${x.a}-${x.b}`)).size).toBe(36);
    for (const x of takes) {
      expect(answerOf(x)).toBe(x.a - x.b);
      expect(answerOf(x)).toBeGreaterThan(0);
      expect(answerOf(x)).toBeLessThan(10);
      expect(x.b).toBeLessThan(10);
      expect(dotsOf(x)).toBe(x.a);
      // What the explanation says in every language: the ones above ten, then the rest.
      for (const l of LOCALES) expect(TEN_TEXTS[l].whyTake(x.a, x.b).match(/\d+/g)!.map(Number)).toEqual([x.a - 10, x.b - (x.a - 10), x.a - x.b]);
    }
  });
  it('filling the ten moves the second number up, and no two dots share a place', () => {
    for (const task of tasksOf('add').flat()) for (const filled of [false, true]) {
      const at = Array.from({ length: task.a + task.b }, (_, i) => placeOf(task, i, filled));
      expect(new Set(at.map(String)).size).toBe(at.length);
      expect(at.filter(([f]) => f === 0)).toHaveLength(filled ? 10 : task.a);
      expect(at.every(([f, p]) => f < 2 && p >= 0 && p < 10)).toBe(true);
    }
  });
});

describe('ideas that fit the grade', () => {
  it('young and middle grades get their own, older students the general ones', () => {
    expect(['k', '1', '2', '3', '4'].map((g) => isYoung(g as 'k'))).toEqual([true, true, true, true, false]);
    for (const l of LOCALES) {
      expect(ideasFor('1', l)).toEqual(ideasFor('3', l));
      expect(ideasFor('1', l)).not.toEqual(ideasFor('4', l));
      expect(ideasFor('4', l)).toEqual(ideasFor('8', l));
      expect(ideasFor('9', l)).toBeNull();
      for (const g of ['2', '6'] as const) { const x = ideasFor(g, l)!; for (const k of ['video', 'podcast', 'tutor'] as const) expect(x[k]).toHaveLength(3); }
    }
  });
});
