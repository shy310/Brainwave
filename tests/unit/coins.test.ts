import { describe, expect, it } from 'vitest';
import { COINS, COIN_PARTS, COIN_ROUNDS, PURSE, fewest, makeTasks, moreSlip, total } from '@shared/coins';
import { LOCALES } from '@shared/locales';
import { money, spokenMoney } from '@/features/game/coinTexts';

describe("Wave's shop", () => {
  it('pays every price with the coins in the purse, and never with more coins than needed', () => {
    for (const l of LOCALES) {
      const purse = PURSE[l];
      for (let n = 1; n <= total(purse); n++) { const f = fewest(n, [], purse); expect(f && total(f), `${l} ${n}`).toBe(n); }
      const values = COINS[l].map((c) => c.value);
      for (const v of purse) expect(values).toContain(v);
    }
    expect(fewest(30, [1, 10, 25])).toEqual([10, 10, 10]); // not 25 and five ones
    expect(fewest(8, [], [5, 1, 1])).toBeNull();
  });

  it('makes tasks that work out, in every language', () => {
    for (const l of LOCALES) for (const part of COIN_PARTS) for (let n = 0; n < 200; n++) {
      const tasks = makeTasks(part, l);
      expect(tasks).toHaveLength(COIN_ROUNDS);
      for (const x of tasks) {
        if (x.part === 'more') { const a = total(x.left), b = total(x.right); expect(x.answer).toBe(a > b ? 'left' : a < b ? 'right' : 'same'); }
        else if (x.part === 'pay') expect(x.price).toBeLessThanOrEqual(total(PURSE[l]));
        else {
          const back = total(x.paid) - x.price;
          expect(back).toBeGreaterThan(0);
          // Nobody gives a coin that wasn't needed.
          expect(x.price).toBeGreaterThan(total(x.paid) - Math.min(...x.paid));
          expect(fewest(back, COINS[l].map((c) => c.value))!.length).toBeLessThanOrEqual(7);
        }
      }
      if (part === 'more') { expect(tasks.filter((x) => x.part === 'more' && x.answer === 'same')).toHaveLength(1); }
    }
  });

  it('starts with a smaller coin that is worth more, and knows why a side was picked', () => {
    for (const l of LOCALES) {
      const [first] = makeTasks('more', l, () => 0.1);
      if (first.part !== 'more') throw new Error();
      expect(moreSlip(first, first.answer === 'left' ? 'right' : 'left', l), l).toBe('size');
    }
    const task = (left: number[], right: number[], answer: 'left' | 'right' | 'same') => ({ part: 'more' as const, left, right, answer });
    expect(moreSlip(task([5], [1, 1, 1, 1], 'left'), 'right', 'he')).toBe('many');
    expect(moreSlip(task([2, 2, 2], [5], 'left'), 'right', 'he')).toBe('number');
    expect(moreSlip(task([5, 5], [10], 'same'), 'right', 'he')).toBe('same');
    expect(moreSlip(task([5], [10], 'right'), 'same', 'he')).toBe('count');
    expect(moreSlip(task([5], [10], 'right'), 'right', 'he')).toBeNull();
  });

  it('writes and says amounts', () => {
    expect(money(7, 'en')).toBe('7¢');
    expect([1, 2, 5, 11, 21].map((n) => spokenMoney(n, 'ru'))).toEqual(['1 рубль', '2 рубля', '5 рублей', '11 рублей', '21 рубль']);
    expect(spokenMoney(1, 'he')).toBe('שקל אחד');
  });
});
