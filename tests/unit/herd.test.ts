import { describe, expect, it } from 'vitest';
import { LESSON_EXAMPLES, fullLesson, type LessonDraft } from '../../shared/examples/lessons';
import { HERD_EXAMPLE, PILL_LESSON } from '../../shared/examples/pill';
import { countAt, herdOf, herdText, isHerdCount, membersAt, parseHerd, readHerdCheck, wrongHerd } from '../../shared/herd';
import { LOCALES } from '../../shared/locales';
import { prepareLesson, sceneBeats, sceneText, stageAt, type LessonScript } from '../../shared/videoLesson';

const one = herdOf('N "ordinary" 11, R "resistant" 1; left N 2, R 1');

describe('a group in which some are left', () => {
  it('counts the next group, and goes on from it', () => {
    expect((['start', 'left', 'young'] as const).map((s) => countAt(one, s))).toEqual([[11, 1], [2, 1], [8, 4]]);
    const r = parseHerd('left N 2, R 4', one);
    expect('herd' in r && herdText(r.herd)).toBe('N "ordinary" 8, R "resistant" 4; left N 2, R 4');
    expect('herd' in r && countAt(r.herd, 'young')).toEqual([4, 8]);
    // Who isn't named is gone.
    expect(countAt(herdOf('A "a" 6, B "b" 6; left B 3'), 'young')).toEqual([0, 12]);
  });
  it('says what is wrong', () => {
    const no = (text: string) => { const r = parseHerd(text); return 'error' in r ? r.error : null; };
    expect(no('left N 2')).toContain('first group');
    expect(no('N "a" 11, R "b" 1')).toContain('left N 2, R 1');
    expect(no('N "a" 11, R "b" 1; left N 4, R 1')).toContain('divides 12');
    expect(no('N "a" 11, R "b" 1; left N 2, R 2')).toContain('only 1');
    expect(no('N "a" 11, R "b" 1; left X 2')).toContain('same letters');
    expect(no('N "a" 2, R "b" 2; left R 2')).toContain('members');
    expect(no('N "a" 11, N "b" 1; left N 2')).toContain('letter of its own');
  });
  it('nobody changes its kind: whoever is left is the same one, and the young are like the parent', () => {
    const two = herdOf('N "a" 8, R "b" 4; left N 2, R 4');
    const born = membersAt([one, two], 0, 'young'), next = membersAt([one, two], 1, 'start'), left = membersAt([one, two], 1, 'left');
    expect(next.map((m) => [m.id, m.look])).toEqual(born.map((m) => [m.id, m.look]));
    expect(left.filter((m) => !m.gone).map((m) => m.look).sort()).toEqual([0, 0, 1, 1, 1, 1]);
    for (const m of born) { const parent = born.find((x) => x.id === m.id.split('.')[0])!; expect(m.look).toBe(parent.look); }
    expect(new Set(membersAt([one, two], 1, 'young').map((m) => m.id)).size).toBe(12);
  });
  it('checks what is said and asked', () => {
    expect(wrongHerd(one, 'left', 'N=2, R=1')).toBeNull();
    expect(wrongHerd(one, 'young', 'N=9')).toContain('8 N, not 9');
    expect(readHerdCheck('next herd r')).toEqual({ next: true, key: 'R' });
    expect(readHerdCheck('genes r')).toBeNull();
    expect([isHerdCount('4', 4, 12), isHerdCount('4 of 12', 4, 12), isHerdCount('3 of 4', 4, 12)]).toEqual([true, true, false]);
  });
});

describe('the lesson about the medicine', () => {
  it.each(LOCALES)('has nothing to correct (%s)', (locale) => {
    const { lesson, problems } = prepareLesson(fullLesson(PILL_LESSON[locale]), locale);
    expect(problems).toEqual([]);
    expect(lesson.scenes.map((s) => s.kind)).toEqual(['hook', 'herd', 'question', 'herd', 'question', 'flow', 'herd', 'compare', 'list', 'recap']);
    const [first, second] = lesson.scenes.filter((s) => s.kind === 'herd');
    // Beside the question the young haven't come yet.
    const beats = sceneBeats(first);
    expect([...stageAt(first, beats, beats.length - 1, 99).shown]).toEqual(['one', 'left']);
    const later = sceneBeats(second);
    expect([...stageAt(second, later, 1, 99).shown]).toEqual(['one', 'left', 'young']);
    expect([...stageAt(second, later, later.length - 1, 99).shown]).toEqual(['one', 'two', 'left', 'young']);
    expect(sceneText(second)).toContain(': 8');
  });
  const problems = (change: (s: LessonDraft['scenes']) => void) => {
    const scenes = structuredClone(HERD_EXAMPLE); change(scenes);
    const base = fullLesson(LESSON_EXAMPLES.en);
    return prepareLesson({ ...base, scenes: [base.scenes[0], ...fullLesson({ ...LESSON_EXAMPLES.en, scenes }).scenes, ...base.scenes.slice(1)] } as LessonScript, 'en').problems.join('\n');
  };
  it('finds what an AI gets wrong', () => {
    expect(problems(() => {})).toBe('');
    expect(problems((s) => { s[1].question!.correctIndex = 1; })).toContain('the answer is 4');
    expect(problems((s) => { s[0].say = s[0].say.replace('R=1}', 'R=0}'); })).toContain('there are 1 R, not 0');
    expect(problems((s) => { s[0].say += ' {young N=8, R=4} And they grow.'; })).toContain('already in the picture');
    expect(problems((s) => { s[2].say = s[2].say.replace('{young N=8, R=4}', ''); })).toContain('Between two groups');
    expect(problems((s) => { s[2].items![1].text = 'N "ordinary" 6, R "resistant" 6; left N 2, R 4'; })).toContain("doesn't go on");
    expect(problems((s) => { s[0].items![0].text = 'twelve bacteria'; })).toContain("can't be drawn");
  });
});
