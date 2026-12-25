import { describe, expect, it } from 'vitest';
import { changesAt, guessesFor, judge, SAMPLES, tell, type SampleId } from '../../shared/codeBoard';
import { runTyped } from '../../shared/python';
import { programFacts, ProgramSchema } from '../../shared/workspace';
import { CODE_TEXTS } from '../../src/features/tutor/codeTexts';
import { MOST_CODE, tidyCode } from '../../src/features/tutor/CodeInput';

const walk = (code: string, typed: string[] = []) => { const r = runTyped(code, typed), lines = code.split('\n'); return { ...r, lines, told: r.steps.map((_, i) => tell(r.steps, i, lines)), guesses: guessesFor(r.steps, lines) }; };

describe('a program that a student wrote', () => {
  it('goes as far as it can: until it asks, until something unknown, or until it is clearly endless', () => {
    const asks = runTyped('x = 1\nname = input("Name? ")\nprint("Hi", name)', []);
    expect(asks).toMatchObject({ asks: 'Name? ', asksIn: 2 });
    expect(asks.steps.map((s) => s.line)).toEqual([1]);
    const told = runTyped('x = 1\nname = input("Name? ")\nprint("Hi", name)', ['Noa']);
    expect(told.asks).toBeUndefined();
    expect(told.steps.at(-1)!.out).toBe('Name? Noa\nHi Noa\n');
    const unknown = runTyped('x = 1\nx.bit_length()\ny = 2', []);
    expect(unknown.steps.map((s) => s.line)).toEqual([1]);
    expect(unknown.stop).toMatchObject({ reason: 'unknown', line: 2 });
    const endless = runTyped('n = 5\nwhile n > 0:\n    print(n)', []);
    expect(endless.stop).toMatchObject({ reason: 'long' });
    expect(endless.steps).toHaveLength(400);
  });
  it('input() is always a text, and typing the same again gives the same steps', () => {
    const code = 'a = input()\nb = int(input())\nprint(a * 2, b * 2)';
    expect(runTyped(code, ['7', '7']).steps.at(-1)!.printed).toBe('77 14\n');
    expect(runTyped(code, ['7']).steps).toEqual(runTyped(code, ['7', '7']).steps.slice(0, 1));
    expect(runTyped(code, ['7', 'x']).steps.at(-1)!.error).toMatchObject({ type: 'ValueError' });
  });
  it.each([
    ['for i in range(3)\n    print(i)', 1, 'colon'], ['x = 3\nif x = 3:\n    print(x)', 2, 'equals'], ['x = 1\nprint("a)', 2, 'quote'], ['x = (1 + 2\ny = 3', 1, 'bracket'],
    ['print(1))', 1, 'bracket'], ['for i in range(2):\nprint(i)', 2, 'indent'], ['x = 1\n  y = 2', 2, 'indent'], ['if True:\n    x = 1\n  y = 2', 3, 'indent'],
  ])('says which line can’t be read, and what is missing: %s', (code, line, missing) => {
    expect(runTyped(code, [])).toMatchObject({ steps: [], stop: { reason: 'unreadable', line, missing } });
  });
  it('never calls a program wrong that is only unknown here', () => {
    for (const code of ['x = 1\nimport random', 'x = 1\nclass A:\n    pass', 'x = 1\ny = {1, 2}', 'x = 1\nf = lambda a: a', 'x = 1\ntry:\n    x = 2\nexcept ValueError:\n    x = 3', 'x = 1\nwith open("a") as f:\n    pass', 'x = 1\ny = x @ 2', 'x = 1\ns = r"a"', 'x = 1\nassert x', 'x = 1\ndel x', 'x = 1\ny = 0xff', 'x = 1\ny = {**a}', 'x = [1, 2]\nx[1:] = [3]'])
      expect(runTyped(code, []).stop, code).toMatchObject({ reason: 'unknown', line: 2 });
  });
});

describe('what a step did, and what to ask before it', () => {
  it('tells a value from where it came', () => {
    const { told } = walk('a = 1\na = a + 1\nif a > 5:\n    a = 0\nfor i in [7]:\n    print(i)');
    expect(told).toEqual([
      [{ k: 'set', change: { name: 'a', now: '1' } }], [{ k: 'set', change: { name: 'a', old: '1', now: '2' } }], [{ k: 'test', yes: false }],
      [{ k: 'round', changes: [{ name: 'i', now: '7' }] }], [{ k: 'print', text: '7' }], [{ k: 'over' }],
    ]);
  });
  it('a line that gives a value it already had is told and asked too', () => {
    const { told, guesses } = walk(SAMPLES.swap);
    expect(told[3]).toEqual([{ k: 'keeps', name: 'b', value: '2' }]);
    expect(guesses.get(3)).toEqual({ ask: 'value', name: 'b', right: '2' });
    expect(walk('a = 1\na = 1\na += 0\nprint').guesses.size).toBe(1);
  });
  it('a list with two names changes once', () => {
    const { steps, told } = walk(SAMPLES.twoNames);
    expect(told[1]).toEqual([{ k: 'set', change: { name: 'b', now: '[1, 2]', same: 'a' } }]);
    expect(changesAt(steps, 2)).toEqual([{ name: 'a', old: '[1, 2]', now: '[1, 2, 3]' }]);
  });
  it('a function that starts, and what it gives back', () => {
    const { told } = walk(SAMPLES.itself);
    expect(told[0]).toEqual([{ k: 'call', name: 'digits(705)' }]);
    expect(told.flat().filter((x) => x.k === 'back')).toEqual(['1', '2', '3'].map((value) => ({ k: 'back', name: 'digits', value })));
  });
  it('asks nothing that is written there already', () => {
    expect(walk('a = 1\nb = "x"\nc = [1, "a", -2]\nd = {"a": 1}\nprint("hi")\ne = None\nwhile True:\n    break').guesses.size).toBe(0);
    expect([...walk('a = 1\nb = a + 1\nprint(b)').guesses]).toEqual([[1, { ask: 'value', name: 'b', right: '2' }], [2, { ask: 'print', right: '2' }]]);
  });
  it('asks about a loop when it is new and at its end, not every time', () => {
    const { guesses, steps } = walk('t = 0\nfor i in range(20):\n    t = t + i');
    expect(guesses.size).toBe(6);
    expect(guesses.get(steps.length - 1)).toEqual({ ask: 'round', name: 'i', right: null });
  });
  it('never gives the answer away in the question', () => {
    for (const code of Object.values(SAMPLES)) for (const g of walk(code, ['14']).guesses.values()) if (g.ask === 'test') expect(g.what).not.toMatch(/True|False/);
  });
  it('judges like a person, but keeps 6 and 6.0 apart', () => {
    const v = (right: string, said: string) => judge({ ask: 'value', name: 'x', right }, said);
    expect(v("'Ada'", 'Ada')).toBe('right');
    expect(v("['a', 'b']", '["a","b"]')).toBe('right');
    expect(v('12', ' ١٢ ')).toBe('right');
    expect(v('-3', '−3')).toBe('right');
    expect(v('6.0', '6')).toBe('nearly');
    expect(v('6', '7')).toBe('wrong');
    expect(v('None', 'none')).toBe('wrong');
    expect(judge({ ask: 'round', name: 'i', right: null }, null)).toBe('right');
    expect(judge({ ask: 'round', name: 'i', right: '3' }, null)).toBe('wrong');
    expect(judge({ ask: 'round', name: 'i', right: null }, '3')).toBe('wrong');
    expect(judge({ ask: 'test', what: 'x', right: false }, false)).toBe('right');
  });
});

describe('the ready-made programs', () => {
  const last = (code: string, typed: string[] = []) => walk(code, typed).steps.at(-1)!;
  it('do what their title promises', () => {
    expect(last(SAMPLES.swap).out).toBe('2 2\n');
    expect(last(SAMPLES.adding).out).toBe('11\n');
    expect(last(SAMPLES.twoNames).out).toBe('[1, 2, 3]\n');
    expect(last(SAMPLES.giveBack).out).toBe('10\nNone\n');
    expect(last(SAMPLES.typed, ['14']).printed).toBe('1414\n');
    expect(last(SAMPLES.downToOne).out).toBe('6\n');
    expect(last(SAMPLES.itself).out).toBe('3\n');
    expect(last(SAMPLES.broken).error).toMatchObject({ type: 'IndexError' });
  });
  it('and the task after each one can be done here, with the result it hints at', () => {
    expect(last('a = 1\nb = 2\nc = a\na = b\nb = c\nprint(a, b)').out).toBe('2 1\n');
    expect(last('total = 0\nfor n in [4, 7, 2]:\n    if n > 3:\n        total += n\n    print(total)').out).toBe('4\n11\n11\n');
    expect(last(SAMPLES.twoNames.replace('b = a', 'b = a.copy()')).out).toBe('[1, 2]\n');
    expect(last(SAMPLES.giveBack.replace('print(x * 2)', 'return x * 2')).out).toBe('10\n');
    expect(last(SAMPLES.typed.replace('input("Age: ")', 'int(input("Age: "))'), ['14']).printed).toBe('28\n');
    expect(last(SAMPLES.downToOne.replace('10', '7')).out).toBe('16\n');
    const endless = runTyped(SAMPLES.itself.split('\n').filter((_, i) => i !== 1 && i !== 2).join('\n'), []);
    expect(endless.stop).toMatchObject({ reason: 'long' });
    expect(endless.steps.length).toBeGreaterThan(20);
    expect(last(SAMPLES.broken.replace('<=', '<')).out).toBe('Ada\nLin\nSam\n');
  });
  it('have a title and a task in every language', () => {
    for (const tx of Object.values(CODE_TEXTS)) {
      expect(Object.keys(tx.samples).sort()).toEqual(Object.keys(SAMPLES).sort());
      expect(Object.keys(tx.errors).sort()).toEqual(Object.keys(CODE_TEXTS.en.errors).sort());
      for (const id of Object.keys(SAMPLES) as SampleId[]) expect(tx.samples[id].dare).toBeTruthy();
    }
    expect(JSON.stringify(CODE_TEXTS.ru)).not.toMatch(/(?<![а-яё])(ты|твой|твоя|тебя|тебе)(?![а-яё])/i);
  });
});

describe('around it', () => {
  it('cleans up what comes from a phone, a document or a chat', () => {
    expect(tidyCode('```python\nprint(“hi”)\n```')).toBe('print("hi")');
    expect(tidyCode('>>> x = 1\n>>> for i in [1]:\n...     print(i)\n1\n')).toBe('x = 1\nfor i in [1]:\n    print(i)');
    expect(tidyCode('\n\nif x:\r\n\ty = 1  \r\n')).toBe('if x:\n    y = 1');
  });
  it('the tutor gets the real values of the step', () => {
    const facts = programFacts(ProgramSchema.parse({ code: 'x = 1\ny = x + 1', line: 1, next: 2, vars: ['x = 1'], printed: '' }));
    expect(facts).toContain(' 2  y = x + 1');
    expect(facts).toContain('Line 1 has just run.');
    expect(facts).toContain('Variables now: x = 1');
    expect(ProgramSchema.safeParse({ code: 'x'.repeat(MOST_CODE), vars: [], printed: '' }).success).toBe(true);
  });
});
