import { describe, expect, it } from 'vitest';
import { changeOf, filmLength, forcesNow, forcesText, isNewtons, momentAt, netOf, parseForces, readForcesCheck, scaleFor, sumText, wrongForces, type Pushed } from '../../shared/forces';
import { LESSON_EXAMPLES, fullLesson } from '../../shared/examples/lessons';
import { FORCES_EXAMPLE, PUSH_LESSON } from '../../shared/examples/push';
import { LOCALES } from '../../shared/locales';
import { parseBeats, spoken } from '../../shared/speech';
import { prepareLesson, sceneBeats, stageAt, type LessonScript } from '../../shared/videoLesson';

const read = (text: string): Pushed => { const r = parseForces(text); if ('error' in r) throw new Error(r.error); return r.pushed; };
const error = (text: string) => { const r = parseForces(text); return 'error' in r ? r.error : ''; };
const PUSHED = '10kg on floor moving right: push "Push" 60N right, friction "Friction" 20N left';

describe('reading the forces', () => {
  it('reads what an AI writes, and writes it one way', () => {
    expect(forcesText(read('10 kg on the ground, moving right: push 60 N right, friction "חיכוך" 20N LEFT'.replace(',', '')))).toBe('10kg on floor moving right: push "push" 60N right, friction "חיכוך" 20N left');
    expect(forcesText(read('in space moving up 5 m/s: none'))).toBe('in space moving up 5 m/s: none');
    for (const t of [PUSHED, 'on floor at rest: none', '2kg in air moving right 3 m/s: weight "Weight, or so" 20N down']) expect(forcesText(read(forcesText(read(t))))).toBe(forcesText(read(t)));
  });
  it.each([
    ['push 20N right', 'must start with the thing'],
    ['a red box: push 20N right', "can't be read"],
    ['on floor at rest: push 20N forward', 'is not a force'],
    ['on floor at rest: push 20N right, push 10N right', 'two forces called'],
    ['on floor at rest: push 500N right, wind 20N right', '12 times'],
    ['on floor moving up: none', 'on the floor'],
    ['on floor at rest: weight 20N down', 'sink into the floor'],
    ['5kg in air moving down: weight 500N down', 'weighs about 50 N'],
    ['in air moving up: thrust 20N up', 'its weight is missing'],
    ['on floor moving right: friction 20N right', 'only holds back'],
    ['on floor at rest: push 10N right, friction 20N left', "can't be stronger"],
    ['in air moving right: weight 20N down, air 5N left', 'curved'],
    ['in air moving right: weight 20N down, a 10N up, b 5N up, c 5N up', 'Add some of them together'],
  ])('%s', (text, said) => { expect(error(text)).toContain(said); });
});

describe('adding them up', () => {
  it.each([
    [PUSHED, [40, 0], 'faster', '60 − 20 = 40'],
    ['on floor moving right: push 20N right, friction 20N left', [0, 0], 'steady', '20 − 20 = 0'],
    ['on floor at rest: push 20N right, friction 20N left', [0, 0], 'still', '20 − 20 = 0'],
    ['on floor moving left: brakes 30N right', [30, 0], 'slower', '30'],
    ['80kg in air moving down: weight 800N down, air 800N up', [0, 0], 'steady', '800 − 800 = 0'],
    ['in air moving right: weight 10N down', [0, -10], 'turning', '10'],
    ['in space moving right: none', [0, 0], 'steady', '0'],
    ['in space at rest: a 30N right, b 40N up', [30, 40], 'faster', null],
    ['on floor at rest: dog 0.1N right, cat 0.2N right, boy 0.3N left', [0, 0], 'still', '0.1 + 0.2 − 0.3 = 0'],
  ])('%s', (text, net, change, sum) => {
    const p = read(text as string);
    expect(netOf(p)).toEqual(net);
    expect([changeOf(p), sumText(p)]).toEqual([change, sum]);
  });
});

describe('the film', () => {
  const film = (text: string) => { const p = read(text), scale = scaleFor([p]); return { p, scale, at: (t: number) => momentAt(p, scale, t), length: filmLength(p, scale) }; };
  it('steady means equal ways in equal times, and faster means growing ones', () => {
    const steady = film('in space moving right: none'), faster = film(PUSHED);
    const steps = (f: typeof steady) => [1, 2, 3].map((t) => f.at(t).at[0] - f.at(t - 1).at[0]);
    const [a, b, c] = steps(steady), [x, y, z] = steps(faster);
    expect([b, c]).toEqual([expect.closeTo(a), expect.closeTo(a)]);
    // Newton: the way grows by the same amount every second.
    expect(y).toBeGreaterThan(x + 1);
    expect(z - y).toBeCloseTo(y - x);
    expect([steady.length, Number.isFinite(faster.length)]).toEqual([Infinity, true]);
  });
  it('friction stops a thing and then does nothing: it never pushes it back', () => {
    const f = film('10kg on floor moving right: friction 20N left');
    expect(f.at(1).v[0]).toBeGreaterThan(0);
    expect(f.at(20).v).toEqual([0, 0]);
    expect(f.at(20).at[0]).toBeCloseTo(f.at(40).at[0]);
    expect(forcesNow(f.p, f.at(20).hold).forces).toEqual([]);
    // Something still pushes, but too weakly: friction holds exactly against it.
    const held = film('10kg on floor moving right: push 10N right, friction 20N left'), end = held.at(30);
    expect([end.v[0], netOf(forcesNow(held.p, end.hold))]).toEqual([0, [0, 0]]);
  });
  it('a ball thrown up turns round, and with air the air turns round too', () => {
    const f = film('1kg in air moving up 10 m/s: weight 10N down');
    expect(f.at(0.5).v[1]).toBeGreaterThan(0);
    expect(f.at(f.length).v[1]).toBeLessThan(0);
    const air = film('1kg in air moving up 10 m/s: weight 10N down, air 5N down'), late = air.at(air.length);
    expect(late.v[1]).toBeLessThan(0);
    expect(forcesNow(air.p, late.hold).forces.find((x) => x.id === 'air')!.way).toBe('up');
  });
  it('is a true film: one second of it is always the same time, and what is twice as fast goes twice as far', () => {
    const slow = read('10kg on floor moving right 2 m/s: none'), fast = read('10kg on floor moving right 4 m/s: none'), scale = scaleFor([slow, fast]);
    expect(momentAt(fast, scale, 1).at[0]).toBeCloseTo(2 * momentAt(slow, scale, 1).at[0]);
    // A thrown ball: 10 m/s against 10 m/s² is at the top after one real second, and five metres up.
    const ball = read('1kg in air moving up 10 m/s: weight 10N down'), s = scaleFor([ball]);
    expect(momentAt(ball, s, 1 / s[2]).v[1]).toBeCloseTo(0);
    expect(momentAt(ball, s, 1 / s[2]).at[1] / s[1]).toBeCloseTo(5);
  });
});

describe('checking what is said', () => {
  const p = read(PUSHED), stops = read('on floor moving right: friction 20N left'), up = read('1kg in air moving up: weight 10N down');
  it.each([['net', '40 right'], ['net', '40N right'], ['net', 'right'], ['speed', 'faster']])('%s=%s is true', (what, claim) => { expect(wrongForces(p, what, claim)).toBeNull(); });
  it.each([['net', '80 right', '40 N right'], ['net', '40 left', '40 N right'], ['net', '0', '40 N right'], ['net', 'strong', "can't be read"], ['speed', 'steady', '"faster"'], ['speed', 'quick', "can't be read"], ['speed', 'stops', '"faster"']])('%s=%s is not', (what, claim, said) => { expect(wrongForces(p, what, claim)).toContain(said); });
  it('knows what stops from what turns round', () => {
    expect([wrongForces(stops, 'speed', 'stops'), wrongForces(stops, 'speed', 'slower'), wrongForces(up, 'speed', 'slower')]).toEqual([null, null, null]);
    expect(wrongForces(up, 'speed', 'stops')).toContain('turns round');
  });
  it('reads the check of a question', () => {
    expect(readForcesCheck('next speed=steady')).toEqual({ next: true, what: 'speed', claim: 'steady' });
    expect(readForcesCheck('net')).toEqual({ next: false, what: 'net', claim: '' });
    expect([readForcesCheck('3*4 = 12'), readForcesCheck('slope(x) = 4'), readForcesCheck('next amps a=1')]).toEqual([null, null, null]);
    expect([isNewtons('40 N', p), isNewtons('40 ניוטון', p), isNewtons('$40\\,\\mathrm{N}$', p), isNewtons('80 N', p)]).toEqual([true, true, true, false]);
  });
  it('the cues are heard as stage directions, never spoken', () => {
    expect(spoken('Look. {net=40 right} Forty are left. {speed=faster} It goes.')).toBe('Look. Forty are left. It goes.');
    expect(parseBeats('{net = 0} Nothing.')[0].cues[0]).toMatchObject({ id: 'net', do: 'show', claim: '0' });
    // On a graph or a board such names are still just things.
    expect(parseBeats('{speed} x')[0].cues[0]).toEqual({ id: 'speed', do: 'show', at: 0 });
  });
});

describe('in a lesson', () => {
  it.each(LOCALES)('the example has nothing to correct (%s)', (locale) => {
    const { lesson, problems } = prepareLesson(fullLesson(PUSH_LESSON[locale]), locale);
    expect(problems).toEqual([]);
    expect(lesson.scenes).toHaveLength(9);
    const forces = lesson.scenes.filter((s) => s.kind === 'forces');
    // The box and the probe share one scale; beside eight hundred newtons its arrows couldn't be seen.
    expect(forces.map((s) => JSON.stringify(s.scale) === JSON.stringify(forces[0].scale))).toEqual([true, true, true, false]);
    for (const s of forces) for (const it of s.items) for (const f of read(it.text).forces) expect(f.n * s.scale![0]).toBeGreaterThan(2);
  });
  const base = LESSON_EXAMPLES.en;
  const withForces = (change: (s: typeof FORCES_EXAMPLE) => void) => {
    const scenes = structuredClone(FORCES_EXAMPLE);
    change(scenes);
    return prepareLesson(fullLesson({ ...base, scenes: [base.scenes[0], ...scenes, ...base.scenes.slice(1)] }) as LessonScript, 'en');
  };
  it('the wrong idea itself is sent back: "no force left, so it stops"', () => {
    const { problems } = withForces((s) => { s[2].say = s[2].say!.replace('{speed=steady}', '{speed=slower}'); });
    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain('"speed=slower" is not true: with these forces it is "steady"');
    expect(withForces((s) => { s[0].say = s[0].say!.replace('net=40', 'net=80'); }).problems[0]).toContain('40 N right');
  });
  it('a question whose answer is wrong is taken out', () => {
    const { problems, lesson } = withForces((s) => { s[1].question!.check = 'next speed=slower'; });
    expect(problems[0]).toContain('worked out by a program');
    expect(lesson.scenes.some((x) => x.question?.prompt.includes('The box is moving'))).toBe(false);
    const ask = (correctIndex: number) => withForces((s) => { s[1].question = { prompt: 'How strong are they together?', options: ['60 N', '40 N', '80 N'], replies: ['a', 'b', 'c'], correctIndex, check: 'net' }; }).problems;
    expect(ask(1)).toEqual([]);
    expect(ask(2)[0]).toContain('the answer is 40 N');
  });
  it('forces that can’t be are not drawn', () => {
    const { problems, lesson } = withForces((s) => { s[2].items![1].text = '10kg on floor moving right: friction "Friction" 20N right'; });
    expect(problems.join()).toContain('only holds back');
    expect(lesson.scenes.find((x) => x.heading === 'Twenty against twenty')!.items).toHaveLength(1);
  });
  it('a new state stands still until the voice lets it go', () => {
    const s = prepareLesson(fullLesson(PUSH_LESSON.en), 'en').lesson.scenes[3], beats = sceneBeats(s);
    const steady = beats.findIndex((b) => b.text.startsWith('And the box goes on')), alone = beats.findIndex((b) => b.text.startsWith('And now you let go'));
    expect(stageAt(s, beats, steady, 1).shown).toEqual(new Set(['even', 'net', 'speed']));
    expect(stageAt(s, beats, alone, 1).shown).toEqual(new Set(['even', 'alone']));
    expect(stageAt(s, beats, beats.length - 1, 9).shown).toEqual(new Set(['even', 'alone', 'net', 'speed']));
  });
});
