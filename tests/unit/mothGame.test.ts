import { describe, expect, it } from 'vitest';
import { seeded } from '../../shared/numbers';
import { CAUGHT, DARKEST, MOTHS, SUMMERS, average, bandOf, barkOf, birdFinds, change, firstMoths, settle, youngOf, type Moth } from '../../shared/mothGame';

const summer = (moths: Moth[], n: number, rand: () => number, pick = (all: Moth[]) => birdFinds(all, barkOf(n), rand)) => {
  let left = moths;
  for (let i = 0; i < CAUGHT; i++) { const gone = pick(left); left = left.filter((m) => m.id !== gone.id); }
  return settle([...left, ...youngOf(left, 100 * (n + 1), rand)], rand);
};
const shades = (m: Moth[]) => m.map((x) => x.shade);

describe('hidden moths', () => {
  it('starts with a mixed group that sits apart', () => {
    for (let s = 0; s < 50; s++) {
      const m = firstMoths(seeded(`a${s}`));
      expect(m).toHaveLength(MOTHS);
      expect(average(shades(m))).toBeLessThan(3);
      expect(Math.max(...shades(m))).toBeGreaterThanOrEqual(5);
      for (const a of m) { expect(a.x).toBeGreaterThan(0.05); expect(a.x).toBeLessThan(0.95); for (const b of m) if (a !== b) expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(0.15); }
    }
  });
  it('gives everybody who is left one young, at most two shades away', () => {
    const left = firstMoths(seeded('b')).slice(0, 7), young = youngOf(left, 100, seeded('c'));
    expect(young).toHaveLength(7);
    expect(new Set([...left, ...young].map((m) => m.id)).size).toBe(14);
    for (const y of young) { const p = left.find((m) => m.id === y.parent)!; expect(Math.abs(y.shade - p.shade)).toBeLessThanOrEqual(2); expect(y.shade).toBeGreaterThanOrEqual(0); expect(y.shade).toBeLessThanOrEqual(DARKEST); }
  });
  it('turns dark on dark bark when the bird takes what stands out, and no moth changes', () => {
    let darker = 0;
    for (let s = 0; s < 200; s++) {
      const rand = seeded(`d${s}`);
      let m = summer(firstMoths(rand), 0, rand);
      const before = shades(m);
      for (let n = 1; n < SUMMERS; n++) { const next = summer(m, n, rand); for (const x of next) { const same = m.find((y) => y.id === x.id); if (same) expect(x.shade).toBe(same.shade); } m = next; expect(m).toHaveLength(MOTHS); }
      if (change(before, shades(m)) === 'darker') darker++;
    }
    expect(darker).toBeGreaterThan(185);
  });
  it('doesn’t turn dark for somebody who takes the dark ones', () => {
    for (let s = 0; s < 50; s++) {
      const rand = seeded(`e${s}`);
      let m = summer(firstMoths(rand), 0, rand);
      const before = shades(m);
      for (let n = 1; n < SUMMERS; n++) m = summer(m, n, rand, (all) => all.reduce((a, b) => (b.shade > a.shade ? b : a)));
      expect(change(before, shades(m))).not.toBe('darker');
    }
  });
  it('names a shade', () => expect([0, 1, 2, 4, 5, 6].map(bandOf)).toEqual(['light', 'light', 'middle', 'middle', 'dark', 'dark']));
});
