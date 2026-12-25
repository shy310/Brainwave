import { describe, expect, it } from 'vitest';
import { ENDS, LINE_PARTS, LINE_ROUNDS, RIGHT, inline, lineRound, markOf, missOf, otherNames, poolOf, sameValue, stepsTo, tenthsOf, valueOf, type LineNumber } from '../../shared/line';
import { LINE_TEXTS } from '../../src/features/game/lineTexts';
import { LOCALES } from '../../shared/locales';

const f = (n: number, d: number, as: LineNumber['as'] = 'fraction'): LineNumber => ({ n, d, as });
const all = LINE_PARTS.flatMap((part) => poolOf(part).flat().map((x) => ({ part, x })));

describe('on the line', () => {
  it('asks six numbers in six places, all inside the line and not on its ends', () => {
    for (const part of LINE_PARTS) for (let i = 0; i < 200; i++) {
      const round = lineRound(part), [lo, hi] = ENDS[part];
      expect(round).toHaveLength(LINE_ROUNDS);
      round.forEach((x, k) => { expect(round.slice(0, k).some((y) => sameValue(x, y))).toBe(false); expect(valueOf(x)).toBeGreaterThan(lo); expect(valueOf(x)).toBeLessThan(hi); });
    }
  });
  it('the way from 0 ends exactly at the number', () => {
    for (const { x } of all) { const s = stepsTo(x); expect(s.at(-1)).toBeCloseTo(valueOf(x), 10); expect(new Set(s.map((v) => v.toFixed(6))).size).toBe(s.length); }
    expect(stepsTo(f(3, 4))).toEqual([0.25, 0.5, 0.75]);
    expect(stepsTo(f(35, 100, 'decimal')).map((v) => Number(v.toFixed(3)))).toEqual([0.1, 0.2, 0.3, 0.35]);
    expect(stepsTo(f(-1, 2))).toEqual([-0.5]);
  });
  it('every other name is the same number', () => {
    for (const { x } of all) for (const y of otherNames(x)) { expect(sameValue(x, y)).toBe(true); expect(inline(y)).not.toBe(inline(x)); }
    expect(otherNames(f(3, 6)).map((y) => inline(y))).toEqual(['1/2', '0.5', '50%']);
    expect(otherNames(f(1, 8)).map((y) => inline(y))).toEqual(['0.125', '12.5%']);
    expect(otherNames(f(1, 3))).toEqual([]);
    expect(otherNames(f(7, 4)).map((y) => inline(y))).toEqual(['1 3/4', '1.75']);
    expect(otherNames(f(4, 4)).map((y) => inline(y))).toEqual(['1']);
    expect(otherNames(f(-25, 100, 'decimal')).map((y) => inline(y))).toEqual(['−1/4']);
    expect(inline(f(35, 100, 'decimal'), true)).toBe('0,35');
  });
  it('knows tenths and hundredths', () => {
    expect(tenthsOf(f(35, 100, 'decimal'))).toEqual({ tenths: 3, hundredths: 5 });
    expect(tenthsOf(f(8, 100, 'decimal'))).toEqual({ tenths: 0, hundredths: 8 });
    expect(tenthsOf(f(7, 10, 'decimal'))).toEqual({ tenths: 7, hundredths: 0 });
  });
  it('marks by how near it is, and names the mistake only where the place fits it', () => {
    expect(markOf('fractions', f(1, 2), 0.5 + RIGHT - 0.001)).toBe('right');
    expect(markOf('above', f(1, 2), 0.58)).toBe('right');
    expect(markOf('fractions', f(1, 2), 0.58)).toBe('close');
    expect(markOf('fractions', f(1, 2), 0.7)).toBe('far');
    expect(missOf('above', f(1, 2), 1)).toBe('line');
    expect(missOf('below', f(-1, 4), 0.25)).toBe('sign');
    expect(missOf('names', f(8, 100, 'decimal'), 0.8)).toBe('tenth');
    expect(missOf('fractions', f(1, 8), 0.8)).toBe('small');
    expect(missOf('fractions', f(3, 4), 0.25)).toBe('end');
    expect(missOf('fractions', f(3, 4), 0.55)).toBe('more');
    expect(missOf('fractions', f(1, 4), 0.42)).toBe('less');
    expect(missOf('above', f(7, 4), 1.2)).toBe('more');
  });
  it('explains every number in every language, with no gap in the text', () => {
    for (const locale of LOCALES) for (const { part, x } of all) for (const s of [LINE_TEXTS[locale].why(x), ...(['line', 'sign', 'tenth', 'small', 'end', 'less', 'more'] as const).map((k) => LINE_TEXTS[locale].miss[k](x))]) {
      expect(s, `${locale} ${part} ${inline(x)}`).not.toMatch(/undefined|NaN|  |\{|\}/);
      expect(s.length).toBeGreaterThan(12);
    }
  });
});
