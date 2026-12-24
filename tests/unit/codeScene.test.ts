import { describe, expect, it } from 'vitest';
import { askedValue, claimsOf, isAsked, programOf, runTo, wrongClaim } from '../../shared/codeScene';
import { LESSON_EXAMPLES, fullLesson, type LessonDraft } from '../../shared/examples/lessons';
import { CODE_EXAMPLE, LOOP_LESSON } from '../../shared/examples/loop';
import { parseBeats, spoken } from '../../shared/speech';
import { prepareLesson, sceneBeats, stageAt, toVideoLesson, type LessonScene } from '../../shared/videoLesson';

const SUM = 'total = 0\nfor i in range(1, 4):\n    total = total + i\nprint(total)';
type Draft = LessonDraft['scenes'][number];
const code = (say: string, more: Partial<Draft> = {}): Draft => ({ kind: 'code', heading: 'Adding up', code: SUM, say, ...more });
/** A good lesson with these scenes put into it. */
const lesson = (...scenes: Draft[]) => {
  const en = LESSON_EXAMPLES.en;
  const { lesson: out, problems } = prepareLesson(fullLesson({ ...en, scenes: [...en.scenes.slice(0, 4), ...scenes, ...en.scenes.slice(4)] }), 'en');
  return { out, problems: problems.join('\n'), code: out.scenes.filter((s) => s.kind === 'code') };
};
/** What the student sees after the last cue: the line, and the variables of the program itself. */
const end = (s: LessonScene) => { const beats = sceneBeats(s), stage = stageAt(s, beats, beats.length - 1, beats.at(-1)!.cues.length); const step = programOf(s.code).steps![stage.ran - 1]; return { ran: stage.ran, line: step?.line, vars: Object.fromEntries((step?.frames[0].vars ?? []).map((v) => [v.name, v.text])) }; };

describe('running a program inside narration', () => {
  it('reads the cue however it is written, and never says it', () => {
    const say = 'Now {run l3 total=6} it adds. {RUN line 4: print = 6} And {run end} done {l2} here.';
    expect(parseBeats(say).flatMap((b) => b.cues).map(({ at: _at, ...c }) => c)).toEqual([
      { id: 'l3', do: 'run', claim: 'total=6' }, { id: 'l4', do: 'run', claim: 'print = 6' }, { id: 'end', do: 'run' }, { id: 'l2', do: 'show' }]);
    expect(spoken(say)).toBe('Now it adds. And done here.');
    // A thing that is simply called "run" still works.
    expect(parseBeats('{run} It runs. {run>3,4} There.').flatMap((b) => b.cues).map((c) => c.do)).toEqual(['show', 'move']);
  });
  it('goes on to the next time a line has run', () => {
    const { steps } = programOf(SUM);
    const first = runTo(steps!, 0, 'l3')!, second = runTo(steps!, first, 'l3')!;
    expect([steps![first - 1], steps![second - 1]].map((s) => s.frames[0].vars.find((v) => v.name === 'total')!.text)).toEqual(['1', '3']);
    expect(runTo(steps!, steps!.length, 'l3')).toBeNull();
    expect(runTo(steps!, 0, 'end')).toBe(steps!.length);
  });
  it('reads claims, also about lists, and compares them exactly', () => {
    expect(claimsOf('xs=[1, 2], i = 3, print=a b')).toEqual([['xs', '[1, 2]'], ['i', '3'], ['print', 'a b']]);
    const last = programOf('xs = [1, 2]\nname = "Ada"\nhalf = 1 / 2 * 4\nprint(half)\nprint(name)').steps!.at(-1);
    for (const right of ['xs=[1, 2]', 'xs=[1,  2]', 'name=Ada', "name='Ada'", 'name="Ada"', 'half=2.0', 'print=Ada', 'error=none']) expect(wrongClaim(last, claimsOf(right)[0]), right).toBeNull();
    expect(wrongClaim(last, ['half', '2'])).toBe('"half" is 2.0, not 2');
    expect(wrongClaim(last, ['x', '2'])).toContain('has no value yet');
  });
  it('answers a question about what comes next', () => {
    expect(askedValue(SUM, 0, 'run l3 total')).toEqual(['1']);
    expect(askedValue(SUM, 0, 'run end print')).toEqual(['6']);
    expect(askedValue(SUM, 0, 'run l9 total')).toBeNull();
    expect(askedValue(SUM, 0, '2*3')).toBeNull();
    expect([isAsked('$6$', ['6']), isAsked('`6`', ['6']), isAsked('6.0', ['6'])]).toEqual([true, true, false]);
  });
});

describe('"code" scenes in a lesson', () => {
  it('run, and jumping back and forth is exact', () => {
    const { code: [s], problems } = lesson(code('{run l1 total=0} It starts at zero. {run l3 total=1} One comes on top. {run l3 i=2, total=3} Then two. {run end print=6} And in the end, six.'));
    expect(problems).toBe('');
    expect(end(s)).toMatchObject({ ran: 9, line: 4, vars: { total: '6', i: '3' } });
    const beats = sceneBeats(s);
    expect([0, 1, 2, 3, 1, 0].map((b) => stageAt(s, beats, b, 9).ran)).toEqual([1, 3, 5, 9, 3, 1]);
  });
  it('are left out when what is said about them is wrong, and the AI hears why', () => {
    const { code: left, problems } = lesson(code('{run l3 total=1} One. {run l3 total=4} Now it is four.'));
    expect(left).toEqual([]);
    expect(problems).toMatch(/Scene 5: a program ran it, and at \{run l3 total=4\} "total" is 3, not 4\. Correct everything/);
  });
  it('a line that never comes again is a mistake too', () => {
    const { code: left, problems } = lesson(code('{run l4 print=6} It prints. {run l3} And adds again.'));
    expect(left).toEqual([]);
    expect(problems).toContain("doesn't run any more; the program is already finished");
  });
  it('an error has to be the point of the lesson', () => {
    const broken = 'xs = [4, 7]\nprint(xs[2])';
    expect(lesson(code('{run l1} Two numbers. {run end} It stops.', { code: broken })).problems).toMatch(/stops in line 2 with "IndexError: list index out of range"/);
    const meant = lesson(code('{run l1} Two numbers. {run end error=IndexError} It stops, because counting starts at zero.', { code: broken }));
    expect(meant.problems).toBe('');
    expect(meant.code).toHaveLength(1);
  });
  it('a program this reader does not know still lights up line by line', () => {
    const { code: [s], problems } = lesson(code('{run l1} First this. {run l2} Then that.', { code: 'import random\nprint(random.random())' }));
    expect(problems).toMatch(/can't be run here because of "import random"/);
    const beats = sceneBeats(s);
    expect(stageAt(s, beats, 1, 9)).toMatchObject({ focus: 'l2', ran: 0 });
  });
  it('code in another language is fine, and a Python program that could run but doesn’t gets a hint', () => {
    expect(lesson(code('{l1} A box. {l2} And it is shown.', { code: 'let x = 5;\nconsole.log(x);' })).problems).toBe('');
    expect(lesson(code('{l1} Zero. {l3} And it adds.')).problems).toMatch(/this program can run/);
  });
  const ask = (check: string, options: string[], correctIndex = 1): Draft => ({ kind: 'question', heading: 'Next', keep: true, say: 'What comes now?', question: { prompt: 'What is total after the next round?', options, correctIndex, check, replies: ['That forgets something.', 'Yes, it grows.', 'That is one round too many.'] } });
  it('a question can go before the line, and the program goes on after it', () => {
    const { out, code: [first, second], problems } = lesson(code('{run l3 total=1} One.'), ask('run l3 total', ['2', '3', '6']), code('{run l3 total=3} Three. {run end print=6} Six.', { keep: true, code: '' }));
    expect(problems).toBe('');
    const q = out.scenes[out.scenes.indexOf(first) + 1];
    expect([q.kind, q.keep, q.question!.check]).toEqual(['question', true, '']);
    expect(second).toMatchObject({ keep: true, code: SUM, ran: 3 });
    expect(end(second)).toMatchObject({ line: 4, vars: { total: '6' } });
  });
  it('a question whose answer is not what the program gives is left out', () => {
    for (const [q, why] of [[ask('run l3 total', ['2', '4', '6']), 'gives 3. Exactly that must be the right option'], [ask('run l3 total', ['3', '4', '6']), 'gives 3'], [ask('run l3 total', ['3', '3', '6']), 'gives 3'], [ask('run l9 total', ['2', '3', '6']), "can't be run"]] as const) {
      const { out, problems } = lesson(code('{run l3 total=1} One.'), q);
      expect(out.scenes.filter((s) => s.question?.prompt.startsWith('What is total'))).toEqual([]);
      expect(problems).toContain(why);
    }
  });
  it('is the same after saving', () => {
    const { out } = lesson(code('{run l3 total=1} One.'), ask('run l3 total', ['2', '3', '6']), code('{run end print=6} Six.', { keep: true }));
    expect(toVideoLesson(JSON.parse(JSON.stringify(out)))).toEqual(out);
  });
});

describe('the lesson about the loop', () => {
  it.each(['en', 'he', 'ar', 'ru'] as const)('has nothing to correct (%s)', (locale) => {
    const { lesson: l, problems } = prepareLesson(fullLesson(LOOP_LESSON[locale]), locale);
    expect(problems).toEqual([]);
    expect(l.scenes.map((s) => s.kind)).toEqual(['hook', 'code', 'code', 'question', 'code', 'compare', 'code', 'recap']);
    expect(end(l.scenes[4])).toMatchObject({ vars: { total: '10' } });
    expect(end(l.scenes[6])).toMatchObject({ vars: { total: '2' } });
    expect(l.cards).toHaveLength(4);
  });
  it('is what the AI is shown', () => { expect(CODE_EXAMPLE.map((s) => s.kind)).toEqual(['code', 'code', 'question', 'code']); });
});
