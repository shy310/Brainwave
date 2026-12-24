import { describe, expect, it } from 'vitest';
import { HEART_LESSON, PARTS_EXAMPLE } from '../../shared/examples/heart';
import { LESSON_EXAMPLES, fullLesson, type LessonDraft } from '../../shared/examples/lessons';
import { LOCALES } from '../../shared/locales';
import { PARTS, PICTURES, ROUTES, partAfter, partNamed, pictureOf } from '../../shared/parts';
import { prepareLesson, sceneBeats, sceneText, stageAt, type LessonScript } from '../../shared/videoLesson';

describe('the way through a picture', () => {
  it('blood goes round and round, light comes to an end', () => {
    let at = 'vena-cava';
    const round = Array.from({ length: 8 }, () => (at = partAfter('heart', at)!));
    expect(round).toEqual(['right-atrium', 'right-ventricle', 'pulmonary-artery', 'pulmonary-veins', 'left-atrium', 'left-ventricle', 'aorta', 'vena-cava']);
    expect(partAfter('eye', 'retina')).toBe('nerve');
    expect(partAfter('eye', 'nerve')).toBeNull();
    expect(partAfter('animal', 'nucleus')).toBeNull();
  });
  it('no name of a way is the name of a part', () => {
    for (const p of PICTURES) for (const r of ROUTES[p] ?? []) expect(PARTS[p].some((x) => x.id === r.id)).toBe(false);
  });
  it('reads a part in an answer, in every language, with "the" or without', () => {
    for (const p of PICTURES) for (const x of PARTS[p]) for (const l of LOCALES) expect(partNamed(p, x.name[l]), `${p} ${x.name[l]}`).toBe(x.id);
    for (const [said, id] of [['The left ventricle', 'left-ventricle'], ['left ventricle, through the valve', 'left-ventricle'], ['החדר השמאלי', 'left-ventricle'], ['بطين أيسر', 'left-ventricle'], ['the lungs', null], ['ventricle', null]] as const) expect(partNamed('heart', said), said).toBe(id);
    expect(['Nerve cell', 'human heart', 'an animal cell', 'neuron', 'kidney'].map(pictureOf)).toEqual(['neuron', 'heart', 'animal', 'neuron', null]);
  });
});

describe('the lesson about the heart', () => {
  it.each(LOCALES)('has nothing to correct (%s)', (locale) => {
    const { lesson, problems } = prepareLesson(fullLesson(HEART_LESSON[locale]), locale);
    expect(problems).toEqual([]);
    expect(lesson.scenes.map((s) => s.kind)).toEqual(['hook', 'parts', 'parts', 'question', 'parts', 'question', 'bars', 'compare', 'recap']);
    expect(lesson.scenes[1].lang).toBe(locale);
    expect(sceneText(lesson.scenes[1])).toContain(PARTS.heart[0].name[locale]);
    expect(lesson.cards).toHaveLength(3);
  });
  const problems = (change: (s: LessonDraft['scenes']) => void) => {
    const scenes = structuredClone(PARTS_EXAMPLE); change(scenes);
    const base = fullLesson(LESSON_EXAMPLES.en);
    return prepareLesson({ ...base, scenes: [base.scenes[0], ...fullLesson({ ...LESSON_EXAMPLES.en, scenes }).scenes, ...base.scenes.slice(1)] } as LessonScript, 'en').problems.join('\n');
  };
  it('finds what an AI gets wrong', () => {
    expect(problems((s) => { s[1].question!.correctIndex = 2; })).toContain('the next part is the left ventricle');
    expect(problems((s) => { s[1].question!.check = 'after left-lung'; })).toContain('no picture before it has a part');
    expect(problems((s) => { s[0].items = [{ id: 'a', text: 'animal cell' }]; s[0].say = 'An animal cell {wall} has a stiff wall.'; s[1].question!.check = ''; })).toContain('"animal" has only: membrane');
    expect(problems((s) => { s[0].items = [{ id: 'a', text: 'kidney' }]; })).toContain('there is no picture "kidney"');
  });
  it('two pictures next to each other share their names', () => {
    const { lesson } = prepareLesson({ ...fullLesson(LESSON_EXAMPLES.en), scenes: [...fullLesson({ title: 'x', scenes: [{ kind: 'parts', heading: 'Two cells', items: [{ id: 'animal', text: 'animal' }, { id: 'nucleus', text: 'plant cell' }], say: '{animal} One of an animal, {nucleus-2} one of a plant. {nucleus} Both have a nucleus, {wall} but only one has a wall.' }] }).scenes, ...fullLesson(LESSON_EXAMPLES.en).scenes] } as LessonScript, 'en');
    const s = lesson.scenes[0], beats = sceneBeats(s);
    expect(s.items.map((x) => [x.id, x.text])).toEqual([['animal', 'animal'], ['nucleus-2', 'plant']]);
    expect([...stageAt(s, beats, beats.length - 1, 9).shown]).toEqual(['animal', 'nucleus-2', 'nucleus', 'wall']);
  });
});
