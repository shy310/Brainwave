import { describe, expect, it } from 'vitest';
import { FLIPS, RUNNERS, atStart, flipCoin, longest, looks, manyRaces, shareSwitching, switches, throwsFor, waysOf, winnerOf } from '../../shared/luck';

const seeded = (a: number) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
const row = (s: string) => [...s].map((c) => c === 'H');

describe('pure luck?', () => {
  it('counts the throws for every sum: 36 in all, 7 the most', () => {
    for (const r of RUNNERS) { expect(throwsFor(r)).toHaveLength(waysOf(r)); expect(throwsFor(r).every(([a, b]) => a + b === r)).toBe(true); }
    expect(RUNNERS.reduce((n, r) => n + waysOf(r), 0)).toBe(36);
    expect(waysOf(7)).toBe(6);
  });

  it('a race is won by the first at the goal; over many races the middle wins and the ends hardly ever', () => {
    expect(winnerOf(atStart())).toBeNull();
    expect(winnerOf({ ...atStart(), 9: 6 })).toBe(9);
    const won = manyRaces(2000, seeded(3));
    expect(RUNNERS.reduce((n, r) => n + won[r], 0)).toBe(2000);
    expect(Math.max(...RUNNERS.map((r) => won[r]))).toBe(won[7]);
    expect(won[2] + won[12]).toBeLessThan(20);
  });

  it('finds the longest stretch and the switches', () => {
    expect(longest(row('HTTTHH'))).toEqual({ from: 1, n: 3 });
    expect(longest(row('HH'))).toEqual({ from: 0, n: 2 });
    expect(switches(row('HTTTHH'))).toBe(2);
  });

  it('the share of real rows is right: worked out, and counted over all rows of ten', () => {
    const all = Array.from({ length: 2 ** 10 }, (_, i) => Array.from({ length: 10 }, (_, b) => Boolean(i & (1 << b))));
    for (let k = 0; k < 10; k++) {
      expect(shareSwitching(10, k, 'atLeast')).toBeCloseTo(all.filter((f) => switches(f) >= k).length / all.length, 10);
      expect(shareSwitching(10, k, 'atMost')).toBeCloseTo(all.filter((f) => switches(f) <= k).length / all.length, 10);
    }
  });

  it('a jumpy or a sticky row is unusual; most real ones are not called so', () => {
    expect(looks(row('HTHTHTTHTHTHTTHTHTHT')).is).toBe('jumpy');
    expect(looks(row('HHHHHHHTTTTTTTHHHHHH')).is).toBe('sticky');
    expect(looks(row('HHTHTTTHHTHHHHTTHTTH')).is).toBe('real');
    const rand = seeded(9), real = Array.from({ length: 1000 }, () => looks(flipCoin(FLIPS, rand)).is);
    expect(real.filter((x) => x === 'real').length).toBeGreaterThan(800);
  });
});
