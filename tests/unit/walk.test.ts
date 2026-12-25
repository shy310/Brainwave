import { describe, expect, it } from 'vitest';
import { WALK_EXAMPLE, WALK_LESSON } from '../../shared/examples/walk';
import { LESSON_EXAMPLES, fullLesson, type LessonDraft } from '../../shared/examples/lessons';
import { LOCALES } from '../../shared/locales';
import { prepareLesson, sceneBeats, sceneText, stageAt, type LessonScript } from '../../shared/videoLesson';
import { momentAt, parseWalk, readWalkCheck, topOf, whereAt, wrongWalk } from '../../shared/walk';

describe('a walk', () => {
  it('reads metres second by second, and knows every moment', () => {
    const w = parseWalk('0, 1 2;3 3 3 0')!;
    expect(w).toEqual([0, 1, 2, 3, 3, 3, 0]);
    expect([0, 0.5, 3, 4.2, 5.5, 6, 9, -1].map((t) => whereAt(w, t))).toEqual([0, 0.5, 3, 3, 1.5, 0, 0, 0]);
    for (const no of ['0 1', '0 1 2 11', '0 1.5 2', 'home tree', '0 1 -2', '0 1 2 3 4 5 6 7 8 9']) expect(parseWalk(no), no).toBeNull();
    expect(['s0', 's6', 's7', 'go', 'x'].map((id) => momentAt(id, w))).toEqual([0, 6, null, 6, null]);
    expect(topOf([[0, 1, 1]])).toBe(4);
  });
  it('checks what a question says about it', () => {
    const two = [{ id: 'w', name: 'Wave', walk: [0, 2, 4, 6, 8] }, { id: 'm', name: 'Mia', walk: [2, 3, 4, 5, 6] }];
    const ask = (check: string, options: string[], right = 0, walkers = two) => wrongWalk(readWalkCheck(check)!, walkers, options, right);
    expect(ask('walk faster 0-2', ['Wave', 'Mia', 'Both'])).toBeNull();
    expect(ask('walk faster 0-2', ['Wave', 'Mia', 'Both'], 1)).toContain('Wave is faster');
    expect(ask('walk faster 0-2', ['Wave', 'Mia'], 0, [two[0], { ...two[1], walk: [2, 4, 6, 8, 8] }])).toContain('equally fast');
    expect(ask('walk speed 0-4 m', ['1 m', '6 m', '4 m'])).toBeNull();
    expect(ask('walk speed 0-4', ['1 m', '6 m', '4 m'])).toContain('say whose walk');
    expect(ask('walk at 3 w', ['5 m', '6 m'])).toContain('the answer is 6');
    expect(ask('walk at 7 w', ['5 m', '6 m'])).toContain('second 0 to 4');
    // The way home has a speed too, and half metres are written with a comma in some languages.
    expect(ask('walk speed 0-2', ['1,5 м/с', '3 м/с'], 0, [{ id: 'a', name: 'A', walk: [3, 2, 0] }])).toBeNull();
    expect(['walk', 'walk speed 3', 'run l4', 'after noon'].map(readWalkCheck)).toEqual([null, null, null, null]);
  });
});

describe('the lesson about the hill that is none', () => {
  it.each(LOCALES)('has nothing to correct (%s)', (locale) => {
    const { lesson, problems } = prepareLesson(fullLesson(WALK_LESSON[locale]), locale);
    expect(problems).toEqual([]);
    expect(lesson.scenes.map((s) => s.kind)).toEqual(['hook', 'walk', 'question', 'walk', 'walk', 'question', 'walk', 'question', 'compare', 'recap']);
    expect(lesson.scenes.filter((s) => s.kind === 'question').every((s) => s.keep)).toBe(true);
    expect(sceneText(lesson.scenes[1])).toContain('(Wave)');
    // The picture beside the first question stops before the way home: it must not show the answer.
    const beats = sceneBeats(lesson.scenes[1]);
    expect([...stageAt(lesson.scenes[1], beats, beats.length - 1, 99).shown]).toEqual(['w', 's3', 's5']);
  });
  const problems = (change: (s: LessonDraft['scenes']) => void) => {
    const scenes = structuredClone(WALK_EXAMPLE); change(scenes);
    const base = fullLesson(LESSON_EXAMPLES.en);
    return prepareLesson({ ...base, scenes: [base.scenes[0], ...fullLesson({ ...LESSON_EXAMPLES.en, scenes }).scenes, ...base.scenes.slice(1)] } as LessonScript, 'en').problems.join('\n');
  };
  it('finds what an AI gets wrong', () => {
    expect(problems((s) => { s[1].question!.correctIndex = 1; })).toContain('Wave is faster there (2 m against 1 m)');
    expect(problems((s) => { s[0].items![0].text = '0 5 20'; })).toContain('is no walk');
    expect(problems((s) => { s[0].items![1].text = '0 1 2'; })).toContain('equally long');
    expect(problems((s) => { s[0].say = '{w} {m} Off they go {s9} now.'; })).toContain("{s9} isn't in this walk");
    expect(problems((s) => { s[0].say = '{w} {m} Off they go now.'; })).toContain('nobody walks');
  });
  it('a walk without a cue goes by itself', () => {
    const { lesson } = prepareLesson({ ...fullLesson(LESSON_EXAMPLES.en), scenes: fullLesson({ ...LESSON_EXAMPLES.en, scenes: [{ kind: 'walk', heading: 'x', items: [{ id: 's1', text: '0 1 2' }], say: 'One walk. And nothing else.' }] }).scenes } as LessonScript, 'en');
    const s = lesson.scenes[0], beats = sceneBeats(s);
    expect(s.items[0].id).toBe('walker-1');
    expect([...stageAt(s, beats, beats.length - 1, 99).shown]).toEqual(['walker-1', 'go']);
  });
});
