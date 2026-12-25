import { describe, expect, it } from 'vitest';
import { PRICE_TEXTS } from '../../src/features/game/priceTexts';
import { LOCALES } from '../../shared/locales';
import { balance, gap, wants } from '../../shared/market';
import { EFFECTS, GOODS, PRICE_MOST, PRICE_ROUNDS, PRICE_TOP, mixUp, priceRound, priceRounds } from '../../shared/priceGame';

describe('the right price', () => {
  it('has one price that fits, before and after every story, and it moves the way a textbook says', () => {
    for (const effect of EFFECTS) for (const off of [-1, 0, 1]) {
      const r = priceRound('bikes', effect, off), all = [...r.before.buyers, ...r.before.sellers, ...r.after.buyers, ...r.after.sellers];
      expect(balance(r.before)).toEqual([r.old]);
      expect(Math.min(...all)).toBeGreaterThanOrEqual(0);
      expect(Math.max(...all)).toBeLessThan(PRICE_TOP);
      expect(r.after.buyers.length).toBe(PRICE_MOST);
      if (effect === 'same') { expect(r.after).toEqual(r.before); expect(gap(r.after, r.next)).not.toBe(0); continue; }
      expect(balance(r.after)).toEqual([r.next]);
      expect(Math.sign(r.next - r.old)).toBe(effect === 'wantMore' || effect === 'sellLess' ? 1 : -1);
      // More is bought when people want more or sellers take less.
      expect(Math.sign(wants(r.after, r.next) - wants(r.before, r.old))).toBe(effect === 'wantMore' || effect === 'sellMore' ? 1 : -1);
      expect(gap(r.after, r.old)).not.toBe(0);
    }
  });
  it('a game has every change once, a mere new price twice (dearer and cheaper), and never starts with that', () => {
    for (let k = 0; k < 60; k++) {
      let seed = k + 1;
      const rounds = priceRounds(() => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; });
      expect(rounds).toHaveLength(PRICE_ROUNDS);
      expect(rounds.map((r) => r.effect).sort()).toEqual([...EFFECTS, 'same'].sort());
      expect(rounds[0].effect).not.toBe('same');
      const same = rounds.filter((r) => r.effect === 'same').map((r) => Math.sign(r.next - r.old));
      expect(same.sort()).toEqual([-1, 1]);
      expect(new Set(rounds.map((r) => r.good)).size).toBe(GOODS.length);
    }
  });
  it('knows what a wrong answer mixes up', () => {
    expect(mixUp('wantMore', 'sellMore')).toBe('side');
    expect(mixUp('wantMore', 'wantLess')).toBe('way');
    expect(mixUp('sellLess', 'same')).toBe('stay');
    expect(mixUp('same', 'wantLess')).toBe('moved');
  });
  it.each(LOCALES)('says how many go without or are left over, never a minus (%s)', (locale) => {
    const tx = PRICE_TEXTS[locale];
    for (const text of [tx.stays(-4), tx.stays(4), tx.now(10, -4), tx.off(12, -2)]) expect(text).not.toMatch(/[-−]\d/);
    expect(tx.stays(4)).not.toBe(tx.stays(-4));
    expect(tx.fits(12, 10)).not.toBe(tx.fits(8, 10).replace('8', '12'));
  });
});
