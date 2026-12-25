import { describe, expect, it } from 'vitest';
import { PAIRS, PEAS, PEA_ROUNDS, grow, hiddenPeas, isRound, proofOf, square, type Pea } from '../../shared/peaGame';
import { parseCross, shareOf, squareOf } from '../../shared/genes';
import { PEA_TEXTS } from '../../src/features/game/peaTexts';
import { LOCALES } from '../../shared/locales';

const half = (n: number) => { let i = 0; return () => ((i++ * 7 + n) % 10) / 10; };

describe('the pea detective', () => {
  it('fills the square like the lessons do', () => {
    for (const a of PEAS) for (const b of PEAS) {
      const r = parseCross(`${a} x ${b}: R "round", r "wrinkled"`);
      if (!('cross' in r)) throw new Error(r.error);
      expect(square(a, b)).toEqual(squareOf(r.cross));
      expect(square(a, b).filter((p) => !isRound(p)).length).toBe(shareOf(r.cross, 'r'));
    }
    expect(square('Rr', 'Rr')).toEqual(['RR', 'Rr', 'Rr', 'rr']);
    for (const [a, b] of PAIRS) expect(PEAS).toEqual(expect.arrayContaining([a, b]));
  });
  it('children only ever get what their parents have, in the right shares', () => {
    for (const a of PEAS) for (const b of PEAS) {
      const can = new Set(square(a, b)), kids = grow(a, b, 4000);
      for (const k of kids) expect(can.has(k)).toBe(true);
      const want = square(a, b).filter((p) => p === 'rr').length / 4;
      expect(Math.abs(kids.filter((k) => k === 'rr').length / 4000 - want)).toBeLessThan(0.05);
    }
  });
  it('hides both kinds in every round of four, always round ones', () => {
    for (let i = 0; i < 100; i++) { const h = hiddenPeas(); expect(h).toHaveLength(PEA_ROUNDS); expect(new Set(h)).toEqual(new Set(['RR', 'Rr'])); }
    expect(new Set(hiddenPeas(() => 0)).size).toBe(2);
    expect(hiddenPeas(half(3))).toHaveLength(PEA_ROUNDS);
  });
  it('says honestly how much the children prove', () => {
    const round = (n: number) => Array.from({ length: n }, () => 'Rr' as Pea);
    expect(proofOf([])).toEqual({ kind: 'none' });
    expect(proofOf([{ partner: 'RR', children: round(8) }])).toEqual({ kind: 'none' });
    expect(proofOf([{ partner: 'rr', children: round(4) }])).toEqual({ kind: 'likely', oneIn: 16 });
    expect(proofOf([{ partner: 'rr', children: round(4) }, { partner: 'rr', children: round(4) }])).toEqual({ kind: 'likely', oneIn: 256 });
    expect(proofOf([{ partner: 'Rr', children: round(4) }])).toEqual({ kind: 'likely', oneIn: 3 });
    expect(proofOf([{ partner: 'rr', children: [...round(3), 'rr'] }])).toEqual({ kind: 'shown' });
  });
  it('has every text in every language', () => {
    for (const l of LOCALES) {
      const t = PEA_TEXTS[l];
      for (const s of [t.grown(3, 12, 3), t.grown(1, 12, 0), t.likely(16), t.unlucky(16), t.lucky, t.guess, t.count(1, 4), t.count(0, 4), t.got(2, 4), t.done(3, 4), t.weak(3), t.trial('rr'), t.it('Rr'), ...Object.values(t.spell)]) { expect(s).not.toMatch(/undefined|NaN|  /); expect(s.length).toBeGreaterThan(2); }
    }
  });
});
