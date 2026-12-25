import { describe, expect, it } from 'vitest';
import { circuitText, drawCircuit, isNumber, parseCircuit, readCheck, solve, wrongAbout, type Circuit } from '../../shared/circuit';
import { CIRCUIT_EXAMPLE, LIGHTS_LESSON } from '../../shared/examples/lights';
import { LESSON_EXAMPLES, fullLesson } from '../../shared/examples/lessons';
import { LOCALES } from '../../shared/locales';
import { parseBeats, spoken } from '../../shared/speech';
import { prepareLesson, sceneBeats, stageAt, type LessonScript } from '../../shared/videoLesson';

const read = (text: string): Circuit => { const r = parseCircuit(text); if ('error' in r) throw new Error(r.error); return r.circuit; };
const amps = (text: string) => { const s = solve(read(text)); return { battery: s.amps, ...Object.fromEntries([...s.parts].map(([id, f]) => [id, f.amps])) }; };

describe('reading a circuit', () => {
  it.each([
    ['6V: A', '6V: A=10'], ['6 v : a + b', '6V: a=10 + b=10'], ['9V: R1=100 + A=20 + S open', '9V: R1=100 + A=20 + S open'],
    ['6V: A + (B | C)', '6V: A=10 + (B=10 | C=10)'], ['6V: A + (B + C)', '6V: A=10 + B=10 + C=10'], ['6V: A | B out', '6V: A=10 | B=10 out'],
    ['4.5V: R=10 Ω + A', '4.5V: R=10 + A=10'], ['6V: C + (A | wire)', '6V: C=10 + (A=10 | wire)'],
  ])('%s', (text, again) => {
    expect(circuitText(read(text))).toBe(again);
    expect(read(again)).toEqual(read(text));
  });
  it.each([
    ['A + B', 'battery'], ['0V: A', 'volts'], ['6V: A + B | C', 'brackets'], ['6V: (A + B', 'bracket is not closed'], ['6V: A + A', 'two parts called'], ['6V: A = 0', 'resistance'],
    ['6V: A + B + C + D + E', 'too big'], ['6V: A | B | C | D', 'too big'], ['6V: (A|B) + (C|D) + (E|F) + G', 'more than'], ['6V: A B', "doesn't belong"], ['6V:', 'battery'], ['6V: A + ', 'not a part'], ['6V: 12', 'not a part'],
  ])('says what is wrong with "%s"', (text, why) => {
    const r = parseCircuit(text);
    expect('error' in r && r.error).toContain(why);
  });
});

describe('solving it', () => {
  it('one after the other: the same current everywhere, the voltage is shared', () => {
    const s = solve(read('6V: A=10 + B=20'));
    expect(s.amps).toBeCloseTo(0.2);
    expect([s.parts.get('a')!.volts, s.parts.get('b')!.volts]).toEqual([expect.closeTo(2), expect.closeTo(4)]);
  });
  it('side by side: every branch gets the whole voltage, and the currents add up', () => {
    expect(amps('6V: A=10 | B=30')).toEqual({ battery: expect.closeTo(0.8), a: expect.closeTo(0.6), b: expect.closeTo(0.2) });
  });
  it('both together', () => {
    expect(amps('6V: A=10 + (B=10 | C=10)')).toEqual({ battery: expect.closeTo(0.4), a: expect.closeTo(0.4), b: expect.closeTo(0.2), c: expect.closeTo(0.2) });
  });
  it('a gap stops one path only, and stands under the whole voltage', () => {
    expect(amps('6V: A + S open')).toEqual({ battery: 0, a: 0, s: 0 });
    expect(solve(read('6V: A + S open')).parts.get('s')!.volts).toBe(6);
    expect(solve(read('6V: A + S open')).parts.get('a')!.volts).toBe(0);
    expect(amps('6V: A | B out')).toMatchObject({ a: expect.closeTo(0.6), b: 0 });
    // Two gaps in one path: how they share the voltage can't be said.
    expect(solve(read('6V: A out + B out')).parts.get('a')!.volts).toBeNull();
  });
  it('a bare wire takes the current away from the bulb beside it', () => {
    expect(amps('6V: A=10 + (B=10 | wire)')).toEqual({ battery: expect.closeTo(0.6), a: expect.closeTo(0.6), b: 0, wire: expect.closeTo(0.6) });
    expect(solve(read('6V: A | S closed')).short).toBe(true);
    expect(solve(read('6V: A | S open')).short).toBe(false);
  });
  it('energy is neither made nor lost, in any circuit', () => {
    for (const text of ['6V: A=7 + (B=11 | (C=3 + D=5))', '9V: (A=4 | B=9 | C=2) + R=12', '12V: (A=4 + B=9) | (C=2 + S closed)']) {
      const s = solve(read(text));
      expect([...s.parts.values()].reduce((sum, f) => sum + f.watts, 0)).toBeCloseTo(s.amps * read(text).volts);
    }
  });
});

describe('drawing it', () => {
  it.each(['6V: A', '6V: A + B + C + D', '6V: A | B | C', '6V: (A|B) + (C|D) + E', '6V: A + (B | (C + D))', '6V: ((A | B) + C) | D'])('%s stays on the board, without anything on top of anything', (text) => {
    const d = drawCircuit(read(text)), points = d.wires.flatMap((w) => w.at);
    for (const [x, y] of points) { expect(x).toBeGreaterThanOrEqual(4); expect(x).toBeLessThanOrEqual(96); expect(y).toBeGreaterThanOrEqual(5); expect(y).toBeLessThanOrEqual(45); }
    for (const [i, a] of d.parts.entries()) for (const b of d.parts.slice(i + 1)) expect(Math.abs(a.x - b.x) >= 20 || Math.abs(a.y - b.y) >= 12).toBe(true);
    // Wires only run across or down.
    for (const w of d.wires) w.at.slice(1).forEach(([x, y], i) => expect(Math.min(Math.abs(x - w.at[i][0]), Math.abs(y - w.at[i][1]))).toBeLessThan(0.01));
  });
  it('what flows into a joint flows out of it', () => {
    const d = drawCircuit(read('6V: A=10 + (B=10 | C=40)')), from = (x: number, y: number) => d.wires.filter((w) => w.at[0][0] === x && w.at[0][1] === y).reduce((s, w) => s + w.amps, 0);
    expect(from(...d.joints[0])).toBeCloseTo(solve(read('6V: A=10 + (B=10 | C=40)')).amps);
  });
});

describe('checking what is said', () => {
  const mixed = read('6V: A=10 + (B=10 | C=10)'), alone = read('6V: A=10'), row = read('6V: A=10 + B=10');
  it.each([['amps', 'a=0.4, b=0.2'], ['amps', 'a>b=c'], ['amps', 'battery=400mA'], ['volts', 'a=4, b=2, battery=6'], ['shine', 'a>b, b=c'], ['amps', 'a = b']])('%s %s', (what, claim) => {
    expect(wrongAbout(mixed, what, claim) === null).toBe(claim !== 'a = b');
  });
  it('compares with the circuit before', () => {
    expect(wrongAbout(row, 'shine', 'a<before', alone)).toBeNull();
    expect(wrongAbout(read('6V: A | B'), 'shine', 'a=before', alone)).toBeNull();
    expect(wrongAbout(row, 'amps', 'battery=before', alone)).toContain('battery has 0.3 A');
    expect(wrongAbout(row, 'shine', 'a<before')).toContain('no circuit before');
  });
  it('does not accept what it cannot read', () => {
    expect(wrongAbout(row, 'amps', 'x=0.3')).toContain('"x" is not a part');
    expect(wrongAbout(row, 'amps', 'half')).toContain("can't be read");
  });
  it('knows a number with its unit', () => {
    expect(readCheck('next amps battery')).toEqual({ next: true, what: 'amps', rest: 'battery', asks: true });
    expect(readCheck('3*4 = 12')).toBeNull();
    expect([isNumber('0.3 A', 0.3), isNumber('300 mA', 0.3), isNumber('0,3 А', 0.3), isNumber('$0.3\\,\\mathrm{A}$', 0.3), isNumber('0.6 A', 0.3), isNumber('none', 0)]).toEqual([true, true, true, true, false, false]);
  });
  it('the cues are heard as stage directions, never spoken', () => {
    expect(spoken('Both glow. {shine a<before, a=b} {amps battery=0.3} Half flows. {volts} Three each.')).toBe('Both glow. Half flows. Three each.');
    expect(parseBeats('{amps a=0.5, b=0.5} So much.')[0].cues[0]).toMatchObject({ id: 'amps', do: 'show', claim: 'a=0.5, b=0.5' });
    expect(parseBeats('{amps>3} x')[0].cues[0]).toMatchObject({ id: 'amps', do: 'move' });
  });
});

describe('in a lesson', () => {
  it.each(LOCALES)('the example has nothing to correct (%s)', (locale) => {
    const { lesson, problems } = prepareLesson(fullLesson(LIGHTS_LESSON[locale]), locale);
    expect(problems).toEqual([]);
    expect(lesson.scenes).toHaveLength(8);
    // One measure for all of them: the bulb alone is as bright as each of the two side by side.
    expect(lesson.scenes.filter((s) => s.kind === 'circuit').every((s) => s.most![0] === 1.2)).toBe(true);
  });
  const base = LESSON_EXAMPLES.en;
  const withCircuit = (change: (s: typeof CIRCUIT_EXAMPLE) => void) => {
    const scenes = structuredClone(CIRCUIT_EXAMPLE);
    change(scenes);
    return prepareLesson(fullLesson({ ...base, scenes: [base.scenes[0], ...scenes, ...base.scenes.slice(1)] }) as LessonScript, 'en');
  };
  it('a false sentence about the current is sent back', () => {
    const { problems } = withCircuit((s) => { s[0].say = s[0].say!.replace('battery=0.3', 'battery=0.6'); });
    expect(problems[0]).toContain('battery has 0.3 A, 0.6 (it is 0.3 A)');
    expect(withCircuit((s) => { s[0].say = s[0].say!.replace('a=b', 'a>b'); }).problems[0]).toContain('"a>b" is not true');
  });
  it('a question whose answer is wrong is taken out', () => {
    const { problems, lesson } = withCircuit((s) => { s[1].question!.check = 'next shine a=before'; });
    expect(problems[0]).toContain('worked out by a program');
    expect(lesson.scenes.some((x) => x.question?.prompt.includes('How bright'))).toBe(false);
    expect(withCircuit((s) => { s[1].question = { prompt: 'How much flows?', options: ['0.3 A', '0.6 A', '1.2 A'], replies: ['a', 'b', 'c'], correctIndex: 2, check: 'next amps battery' }; }).problems).toEqual([]);
    expect(withCircuit((s) => { s[1].question = { prompt: 'How much flows?', options: ['0.3 A', '0.6 A', '1.2 A'], replies: ['a', 'b', 'c'], correctIndex: 1, check: 'next amps battery' }; }).problems[0]).toContain('the answer is 1.2');
  });
  it('a short circuit is never drawn as if it were fine', () => {
    const { problems, lesson } = withCircuit((s) => { s[0].items![1].text = '6V: A | wire'; });
    expect(problems.join()).toContain('short circuit');
    expect(lesson.scenes[1].items.map((x) => x.text)).toEqual(['6V: A=10']);
  });
  it('the numbers appear when they are said', () => {
    const s = prepareLesson(fullLesson(LIGHTS_LESSON.en), 'en').lesson.scenes[2], beats = sceneBeats(s);
    expect(stageAt(s, beats, 1, 1).shown).toEqual(new Set(['alone', 'row']));
    expect(stageAt(s, beats, beats.length - 1, 9).shown).toEqual(new Set(['alone', 'row', 'shine', 'amps', 'volts']));
  });
});
