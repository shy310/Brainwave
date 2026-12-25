import { describe, expect, it } from 'vitest';
import { HUM_LESSON, SOUND_EXAMPLE } from '../../shared/examples/hum';
import { LESSON_EXAMPLES, fullLesson, type LessonDraft } from '../../shared/examples/lessons';
import { LOCALES } from '../../shared/locales';
import { parseTone, readSoundCheck, wavesIn, wrongSound } from '../../shared/sound';
import { prepareLesson, sceneBeats, sceneText, stageAt, type LessonScript } from '../../shared/videoLesson';

describe('a tone', () => {
  it('is read, and has as many waves as its line shows', () => {
    expect(parseTone('440 Hz, loud')).toEqual({ hz: 440, loud: 'loud' });
    expect(parseTone('500')).toEqual({ hz: 500, loud: 'medium' });
    expect(wavesIn(parseTone('700 quiet')!)).toBeCloseTo(7);
    for (const no of ['100 loud', '1200', 'A4', '440.5', '440 huge', '']) expect(parseTone(no), no).toBeNull();
  });
  it('checks what a question says about it', () => {
    const two = [{ id: 'a', name: 'First', tone: parseTone('300 loud')! }, { id: 'b', name: 'Second', tone: parseTone('600 quiet')! }];
    const ask = (check: string, options: string[], right = 0, tones = two) => wrongSound(readSoundCheck(check)!, tones, options, right);
    expect(ask('sound higher', ['First', 'Second', 'Both'], 1)).toBeNull();
    expect(ask('sound higher', ['First', 'Second', 'Both'])).toContain('Second is higher');
    expect(ask('sound louder', ['First', 'Second'])).toBeNull();
    expect(ask('sound louder', ['First', 'Second', 'Both the same'], 2, [two[0], { ...two[1], tone: parseTone('600 loud')! }])).toBeNull();
    expect(ask('sound hz b', ['600 times', '300 times'])).toBeNull();
    expect(ask('sound hz', ['600', '300'])).toContain('say which tone');
    expect(ask('sound hz a', ['600', '300'])).toContain('300 Hz');
    expect(ask('sound higher', ['First', 'Second'], 0, [])).toContain('no sound before');
    expect(['sound', 'sound of music', 'walk at 3'].map(readSoundCheck)).toEqual([null, null, null]);
  });
});

describe('the lesson about the bee and the mosquito', () => {
  it.each(LOCALES)('has nothing to correct (%s)', (locale) => {
    const { lesson, problems } = prepareLesson(fullLesson(HUM_LESSON[locale]), locale);
    expect(problems).toEqual([]);
    expect(lesson.scenes.map((s) => s.kind)).toEqual(['hook', 'sound', 'question', 'sound', 'sound', 'sound', 'question', 'sound', 'question', 'compare', 'recap']);
    expect(lesson.scenes.filter((s) => s.kind === 'question').every((s) => s.keep)).toBe(true);
    expect(sceneText(lesson.scenes[1])).toContain('230');
    // Each tone has a sentence of its own, so it is heard on its own.
    for (const s of lesson.scenes.filter((x) => x.kind === 'sound')) for (const b of sceneBeats(s)) expect(b.cues.filter((c) => c.id !== 'dot').length).toBeLessThan(2);
  });
  const problems = (change: (s: LessonDraft['scenes']) => void) => {
    const scenes = structuredClone(SOUND_EXAMPLE); change(scenes);
    const base = fullLesson(LESSON_EXAMPLES.en);
    return prepareLesson({ ...base, scenes: [base.scenes[0], ...fullLesson({ ...LESSON_EXAMPLES.en, scenes }).scenes, ...base.scenes.slice(1)] } as LessonScript, 'en').problems.join('\n');
  };
  it('finds what an AI gets wrong', () => {
    expect(problems((s) => { s[1].question!.correctIndex = 0; })).toContain('Second is higher');
    expect(problems((s) => { s[0].items![0].text = '50 loud'; })).toContain('is no tone the app can play');
    expect(problems((s) => { s[0].items![0].note = ''; })).toContain('give each of the two tones a short name');
    expect(problems((s) => { s[0].say = '{a} And {b} listen to both.'; })).toContain('two tones start in one sentence');
  });
  it('a tone nobody points at still comes', () => {
    const { lesson } = prepareLesson(fullLesson({ ...LESSON_EXAMPLES.en, scenes: [{ kind: 'sound', heading: 'x', items: [{ id: 'dot', text: '440' }], say: 'One tone. Nothing else.' }] }), 'en');
    const s = lesson.scenes[0], beats = sceneBeats(s);
    expect([...stageAt(s, beats, beats.length - 1, 99).shown]).toEqual(['tone-1']);
  });
});
