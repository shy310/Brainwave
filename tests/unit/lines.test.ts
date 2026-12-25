import { describe, expect, it } from 'vitest';
import { seeded } from '../../shared/numbers';
import { LINE_KINDS, LINE_PARTS, LINE_ROUNDS, codeOf, depthUnder, helpOne, makeLineTask, makeLines, tryOut, type LineKind, type Placed } from '../../shared/lines';

const put = (...lines: string[]): Placed[] => lines.map((l, id) => ({ id, text: l.trim(), depth: (l.length - l.trimStart().length) / 4 }));
const task = (kind: LineKind, seed = 'x') => makeLineTask(kind, seeded(seed));

describe('a program cut into lines', () => {
  it.each(LINE_PARTS)('%s: every task can be solved, and its lines come mixed up', (part) => {
    for (let s = 0; s < 40; s++) {
      const all = makeLines(part, `${part}${s}`);
      expect(all).toHaveLength(LINE_ROUNDS);
      for (const t of all) {
        expect(t.wanted, t.kind).toBeTruthy();
        expect(tryOut(put(...t.solution), t.wanted).outcome).toEqual({ k: 'right' });
        expect(t.tiles).toHaveLength(t.solution.length + (t.extra ? 1 : 0));
        expect(codeOf(t.tiles.map((x) => ({ ...x, depth: 0 })))).not.toBe(t.solution.map((l) => l.trim()).join('\n'));
      }
    }
  });
  it('every line is needed', () => {
    for (const part of LINE_PARTS) for (const kind of LINE_KINDS[part]) for (let s = 0; s < 10; s++) {
      const t = task(kind, String(s));
      for (let i = 0; i < t.solution.length; i++) expect(tryOut(put(...t.solution.filter((_, j) => j !== i)), t.wanted).outcome.k, `${kind} without line ${i + 1}`).not.toBe('right');
    }
  });
  it('any order that prints the right thing is right', () => {
    const t = task('cost'), [count, price, total, print] = t.solution;
    expect(tryOut(put(price, count, total, print), t.wanted).outcome.k).toBe('right');
  });
  it('says what happened', () => {
    const t = task('sum'), [zero, loop, add, print] = t.solution;
    expect(tryOut(put(zero, loop, add, `    ${print}`), t.wanted).outcome).toMatchObject({ k: 'more', want: 1 });
    expect(tryOut(put(loop, `    ${zero}`, add, print), t.wanted).outcome).toEqual({ k: 'other', at: 1 });
    expect(tryOut(put(loop, add, zero, print), t.wanted).outcome).toEqual({ k: 'stopped', line: 2, type: 'NameError' });
    expect(tryOut(put(zero, loop, add), t.wanted).outcome).toEqual({ k: 'nothing' });
    expect(tryOut(put(zero, loop, add.trim(), print), t.wanted).outcome).toEqual({ k: 'unread', line: 2, slip: 'empty' });
    expect(tryOut(put(zero, `    ${loop}`), t.wanted).outcome).toEqual({ k: 'unread', line: 2, slip: 'jump' });
    const f = task('double');
    expect(tryOut(put('return x * 2', ...f.solution), f.wanted).outcome).toEqual({ k: 'unread', line: 1, slip: 'return' });
    expect(tryOut(put(...f.solution.slice(0, 2)), f.wanted).outcome).toEqual({ k: 'nothing' });
    const h = task('halfOrTriple');
    expect(tryOut(put(h.solution[0], 'else:', '    n = n * 3', ...h.solution.slice(1, 3)), h.wanted).outcome).toEqual({ k: 'unread', line: 2, slip: 'else' });
    const r = task('running');
    expect(tryOut(put(...r.solution.slice(0, 3), 'print(total)'), r.wanted).outcome).toMatchObject({ k: 'fewer', got: 1 });
    const d = task('down');
    expect(tryOut(put(d.solution[0], d.solution[1], d.solution[2], 'n = n - 1'), d.wanted).outcome).toEqual({ k: 'endless' });
  });
  it('a line goes inside the one that opens a block', () => {
    expect(depthUnder(undefined)).toBe(0);
    expect(put('for i in range(3):', '    print(i)').map(depthUnder)).toEqual([1, 1]);
  });
  it('help brings one line to its place, and leads to the end from anywhere', () => {
    for (const part of LINE_PARTS) for (const kind of LINE_KINDS[part]) {
      const t = task(kind);
      let now: Placed[] = t.tiles.map((x) => ({ ...x, depth: 0 }));
      for (let i = 0; i < 9 && tryOut(now, t.wanted).outcome.k !== 'right'; i++) {
        now = helpOne(t, now);
        expect(new Set(now.map((p) => p.id)).size).toBe(now.length);
      }
      expect(codeOf(now)).toContain(t.solution[0]);
      expect(tryOut(helpOne(t, now), t.wanted).outcome.k, kind).toBe('right');
    }
  });
});
