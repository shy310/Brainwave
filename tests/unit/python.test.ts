import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { runPython } from '../../shared/python';
import { differs, type Case } from './python/compare';

// Written by the real Python 3.13 (scripts/python-cases.py).
const cases = JSON.parse(readFileSync(new URL('./python/cases.json', import.meta.url), 'utf8')) as Case[];
const ran = (code: string) => { const r = runPython(code); if (r.why !== undefined) throw new Error(r.why); return r.steps; };
const vars = (code: string) => Object.fromEntries(ran(code).at(-1)!.frames[0].vars.map((v) => [v.name, v.text]));

describe('small Python programs, step by step', () => {
  it.each(cases.map((c) => [c.code.trim().split('\n').slice(0, 2).join(' ⏎ '), c] as const))('does what Python does: %s', (_name, c) => {
    expect(differs(c) || '').toBe('');
  });
  it('knows almost all of these programs, and refuses the rest with a reason', () => {
    const refused = cases.filter((c) => differs(c) === null).map((c) => runPython(c.code).why);
    expect(refused).toHaveLength(7);
    for (const why of refused) expect(why).toBeTruthy();
  });

  it('stops at endless and huge programs instead of freezing', () => {
    for (const code of ['while True:\n    x = 1', 'xs = [1]\nfor x in xs:\n    xs.append(x)', 'def f():\n    return f()\nf()', 'x = 9 ** 9 ** 9', 's = "a" * 10 ** 9', 'xs = list(range(10 ** 9))', 'x = sum(range(10 ** 9))',
      's = "\'"\nfor i in range(40):\n    s = f"{s!r}"', 'xs = []\nfor i in range(40):\n    xs = [xs, xs]', 'x = 7\nfor i in range(60):\n    x = x * x']) {
      const from = Date.now();
      expect(runPython(code).why, code).toBeTruthy();
      expect(Date.now() - from, code).toBeLessThan(1500);
    }
  });
  it('refuses what is not Python, or not a program', () => {
    for (const code of ['let x = 5;', 'int x = 5;', 'for (let i = 0; i < 3; i++) {\n  console.log(i);\n}', 'SELECT * FROM users', '<b>hi</b>', '', '# nothing', 'if x = 5:\n    pass', 'def f(:\n  pass', 'x = (1', 'x = "a', '  x = 1', 'if True:\nx = 1', 'while', 'x ==', '{', ')'])
      expect(runPython(code).why, code).toBeTruthy();
  });

  it('shows when two names are the same list', () => {
    const shown = ran('a = [1, 2]\nb = a\nc = [1, 2]\nb.append(3)').at(-1)!.frames[0].vars;
    expect(shown).toEqual([{ name: 'a', text: '[1, 2, 3]', cells: ['1', '2', '3'], brackets: '[]' }, { name: 'b', text: '[1, 2, 3]', cells: ['1', '2', '3'], brackets: '[]', same: 'a' }, { name: 'c', text: '[1, 2]', cells: ['1', '2'], brackets: '[]' }]);
  });
  it('shows every function that is running, with what it was called with', () => {
    const steps = ran('def fact(n):\n    if n <= 1:\n        return 1\n    return n * fact(n - 1)\nx = fact(3)');
    expect(Math.max(...steps.map((s) => s.frames.length))).toBe(4);
    expect(steps.find((s) => s.frames.length === 4)!.frames.map((f) => f.name)).toEqual(['', 'fact(3)', 'fact(2)', 'fact(1)']);
    expect(steps.filter((s) => s.ret).map((s) => s.ret)).toEqual(['1', '2', '6']);
  });
  it('says what a condition decided, and what each line printed', () => {
    const steps = ran('for i in range(2):\n    if i > 0:\n        print("big", i)');
    expect(steps.map((s) => [s.line, s.test])).toEqual([[1, true], [2, false], [1, true], [2, true], [3, undefined], [1, false]]);
    expect(steps.map((s) => s.printed).filter(Boolean)).toEqual(['big 1\n']);
  });
  it('keeps names and texts in every language', () => {
    expect(vars('שם = "נועה"\nимя = "Аня"\nx = len(שם)')).toEqual({ שם: "'נועה'", имя: "'Аня'", x: '4' });
  });
});
