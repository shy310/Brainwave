import { describe, expect, it } from 'vitest';
import { COLUMN_PARTS, COLUMN_ROUNDS, expected, firstWrong, makeColumns, needsTen, nextPlace, openTen, resultOf, slipAt, spoil, startBoard, waysTo, write, type Board, type Sum } from '../../shared/columns';

/** Does the whole sum the way the page asks for it, and says what was written where. */
const solve = (sum: Sum) => {
  let b: Board = startBoard(sum);
  const wrote: string[] = [];
  for (let i = 0; i < 60; i++) {
    const p = nextPlace(b);
    if (!p) return { b, wrote };
    if (needsTen(b)) { b = openTen(b)!; wrote.push('open'); continue; }
    const n = expected(b)!;
    expect(n).toBeGreaterThanOrEqual(0);
    expect(n).toBeLessThan(10);
    wrote.push(`${p.kind}${p.col}=${n}`);
    b = write(b, n);
  }
  throw new Error('never done');
};
const value = (b: Board) => b.out.reduce((s: number, d, i) => s + (d ?? 0) * 10 ** i, 0);
const until = (sum: Sum, steps: number) => { let b = startBoard(sum); for (let i = 0; i < steps; i++) b = needsTen(b) ? openTen(b)! : write(b, expected(b)!); return b; };

describe('written sums', () => {
  it('are done in the order of paper', () => {
    expect(solve({ part: 'add', a: 57, b: 68 }).wrote).toEqual(['digit0=5', 'over1=1', 'digit1=2', 'digit2=1']);
    expect(solve({ part: 'add', a: 957, b: 68 }).wrote).toEqual(['digit0=5', 'over1=1', 'digit1=2', 'over2=1', 'digit2=0', 'digit3=1']);
    expect(solve({ part: 'take', a: 302, b: 147 }).wrote).toEqual(['open', 'digit0=5', 'digit1=5', 'digit2=1']);
    expect(solve({ part: 'take', a: 104, b: 97 }).wrote).toEqual(['open', 'digit0=7']);
    expect(solve({ part: 'times', a: 47, b: 6 }).wrote).toEqual(['digit0=2', 'over1=4', 'digit1=8', 'digit2=2']);
    expect(solve({ part: 'divide', a: 412, b: 4 }).wrote).toEqual(['digit2=1', 'left2=0', 'digit1=0', 'left1=1', 'digit0=3', 'left0=0']);
    expect(solve({ part: 'divide', a: 137, b: 5 }).b.shares.map((s) => [s.n, s.fits, s.left])).toEqual([[13, 2, 3], [37, 7, 2]]);
  });
  it('come out right for every game', () => {
    for (const part of COLUMN_PARTS) for (let i = 0; i < 60; i++) {
      const tasks = makeColumns(part, `${part}${i}`);
      expect(tasks).toHaveLength(COLUMN_ROUNDS);
      expect(new Set(tasks.map((t) => `${t.sum.a} ${t.sum.b}`)).size).toBe(COLUMN_ROUNDS);
      for (const { sum, said, bug } of tasks) {
        const { b, wrote } = solve(sum);
        expect(value(b), `${sum.a} ${part} ${sum.b}`).toBe(resultOf(sum));
        if (part === 'divide') expect(b.shares.at(-1)!.left).toBe(sum.a % sum.b);
        if (part === 'take') expect(wrote).toContain('open');
        if (said === undefined) continue;
        expect(said).not.toBe(resultOf(sum));
        expect(waysTo(sum, said)).toEqual([bug]);
      }
      expect(tasks.filter((t) => t.said !== undefined)).toHaveLength(part === 'divide' ? 0 : 1);
    }
  });
  it('a wrong digit has a reason', () => {
    const add = { part: 'add', a: 57, b: 68 } as const, times = { part: 'times', a: 47, b: 6 } as const, take = { part: 'take', a: 52, b: 27 } as const, share = { part: 'divide', a: 412, b: 4 } as const;
    expect(slipAt(until(add, 0), 1)).toBe('swapTens');
    expect(slipAt(until(add, 1), 5)).toBe('overOnes');
    expect(slipAt(until(add, 2), 1)).toBe('forgotOver');
    expect(slipAt(until(add, 0), 4)).toBe('count');
    expect(slipAt(until(add, 0), 5)).toBeNull();
    // 4 · 6 = 24 and 4 more is 28; (4 + 4) · 6 = 48 gives an 8 too, so another number shows it.
    expect(slipAt(until({ part: 'times', a: 36, b: 4 }, 2), 0)).toBe('overFirst');
    expect(slipAt(until(times, 2), 4)).toBe('forgotOver');
    expect(slipAt(until(take, 0), 5)).toBe('upside');
    expect(slipAt(until(take, 0), 0)).toBe('zero');
    expect(slipAt(until(take, 0), 3)).toBe('closed');
    expect(slipAt(until(take, 2), 3)).toBe('stillOld');
    expect(openTen(until(take, 1))).toBeNull();
    expect(slipAt(until(share, 0), 2)).toBe('tooMany');
    expect(slipAt(until(share, 2), 3)).toBe('noZero');
    expect(slipAt(until(share, 4), 2)).toBe('fitsMore');
    expect(slipAt(until({ part: 'divide', a: 137, b: 5 }, 1), 8)).toBe('leftBig');
  });
  it('knows the way to a wrong result', () => {
    expect(waysTo({ part: 'take', a: 53, b: 27 }, 34)).toEqual(['upside']);
    expect(waysTo({ part: 'take', a: 53, b: 27 }, 35)).toEqual([]);
    expect(waysTo({ part: 'take', a: 352, b: 127 }, 235)).toEqual(['upside', 'stillOld']);
    expect(waysTo({ part: 'take', a: 354, b: 127 }, 237)).toEqual(['stillOld']);
    expect(waysTo({ part: 'add', a: 57, b: 68 }, 115)).toEqual(['forgotOver']);
    expect(waysTo({ part: 'times', a: 47, b: 6 }, 242)).toEqual(['forgotOver']);
    expect(waysTo({ part: 'divide', a: 412, b: 4 }, 13)).toEqual(['lostZero']);
    expect(waysTo({ part: 'take', a: 52, b: 27 }, 25)).toEqual([]);
    expect(waysTo({ part: 'take', a: 27, b: 52 }, 35)).toEqual([]);
    expect(waysTo({ part: 'add', a: 2.5, b: 68 }, 115)).toEqual([]);
    expect(waysTo({ part: 'add', a: 3, b: 4 }, 8)).toEqual([]);
    expect(firstWrong(115, 125)).toBe(1);
    expect(spoil({ part: 'add', a: 57, b: 68 }, 'forgotOver')).toBe(115);
  });
});
