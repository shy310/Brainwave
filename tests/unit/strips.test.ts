import { describe, expect, it } from 'vitest';
import { HALF_LESSON, STRIPS_EXAMPLE } from '../../shared/examples/half';
import { LESSON_EXAMPLES, fullLesson, type LessonDraft } from '../../shared/examples/lessons';
import { LOCALES } from '../../shared/locales';
import { isAmount, leftOf, lengthOf, longest, parseStrips, readStripsCheck, stripsAnswer, stripsOf, stripsText, stripsTold, tooThin } from '../../shared/strips';
import { prepareLesson, sceneText, type LessonScript } from '../../shared/videoLesson';

const error = (t: string) => { const r = parseStrips(t); return 'error' in r ? r.error : null; };

describe('amounts as strips', () => {
  it('reads a line, writes it back, and adds up', () => {
    for (const t of ['"Price" 40 + 40 gone = 40', '"Before" 50?; "Now" 4x10 + 10? gone = 40; "Percent" 80% + 20% gone of 50 = 80%', '"Lea; and Tom" 2.5 + 1.5 = 4?'])
      expect(stripsText(stripsOf(t))).toBe(t);
    expect(stripsOf('"A" 3x5 + 2 + 4 gone').map(leftOf)).toEqual([17]);
    expect(leftOf(stripsOf('"A" 0.1 + 0.2 = 0.3')[0])).toBe(0.3);
  });
  it('draws true lengths, also in percent', () => {
    const all = stripsOf('"Price" 20 + 60 gone; "Percent" 25% + 75% gone of 80'), most = longest([all]);
    expect(most).toBe(80);
    expect(lengthOf(all[0], 20, most)).toBe(lengthOf(all[1], 25, most));
    expect(lengthOf(all[0], 60, most)).toBe(3 * lengthOf(all[0], 20, most));
    // More than 100% is longer than the whole.
    expect(longest([stripsOf('"Before" 80; "Percent" 100% + 50% of 80')])).toBe(120);
  });
  it('says what is wrong', () => {
    expect(error('"Price" 40 + 40 gone = 80')).toContain('is 40, not 80');
    expect(error('Price 40')).toContain('name in quotes');
    expect(error('"Price" 50% + 50% gone')).toContain('what 100% is');
    expect(error('"Price" 40 of 80')).toContain('strip in percent');
    expect(error('"Price" 40 + 50%')).toContain('100%');
    expect(error('"Price" 40 - 20')).toContain('is not a part');
    expect(error('"Price" 0')).toContain('more than 0');
    expect(error('"A" 1; "A" 2')).toContain('name of its own');
    expect(error('"A" 1; "B" 2; "C" 3; "D" 4')).toContain('at most 3');
    expect(tooThin([stripsOf('"Price" 1000; "Off" 10')])).toBe('10');
    // Every moment is drawn in the same measure: what is small beside a later one is too thin already.
    expect(tooThin([stripsOf('"Price" 10')])).toBeNull();
    expect(tooThin([stripsOf('"Price" 10'), stripsOf('"Price" 1000')])).toBe('10');
  });
  it('knows the answer, and whether it is already in the picture', () => {
    expect(readStripsCheck('next strips "Price"')).toEqual({ next: true, name: 'Price' });
    expect(readStripsCheck('strips ?')).toEqual({ next: false, name: null });
    expect(readStripsCheck('trade coin')).toBeNull();
    const cap = stripsOf('"Before" 50?; "Now" 40 + 10? gone');
    expect(stripsAnswer(cap, 'Before', true)).toBe(50);
    expect(stripsAnswer(cap, null, true)).toEqual({ error: 'more than one number is hidden' });
    expect(stripsAnswer(stripsOf('"A" 3 + 4 = 7?'), null, true)).toBe(7);
    expect(stripsAnswer(stripsOf('"A" 7'), 'A', true)).toHaveProperty('error');
    expect(stripsAnswer(stripsOf('"A" 7'), 'A', false)).toBe(7);
    expect(stripsAnswer(stripsOf('"A" 7'), 'B', false)).toHaveProperty('error');
  });
  it('reads a number from an option', () => {
    for (const x of ['1200', '1,200', '1 200 ₽', '$1,200', '1200.0']) expect(isAmount(x, 1200), x).toBe(true);
    expect([isAmount('2,5 кг', 2.5), isAmount('25%', 25), isAmount('20 or 30', 20), isAmount('nothing', 0), isAmount('12', 120)]).toEqual([true, true, false, false, false]);
  });
  it('tells the tutor what is there, but not what is hidden', () => {
    expect(stripsTold(stripsOf('"Before" 50?; "Now" 4x2.5 + 10? gone = 10'), true)).toBe('Before: ?; Now: 4 × 2,5 + (− ?) = 10');
  });
});

describe('the lesson about percentages', () => {
  it.each(LOCALES)('has nothing to correct (%s)', (locale) => {
    const { lesson, problems } = prepareLesson(fullLesson(HALF_LESSON[locale]), locale);
    expect(problems).toEqual([]);
    expect(lesson.scenes.filter((s) => s.kind === 'question')).toHaveLength(3);
    expect(sceneText(lesson.scenes[9])).not.toMatch(/50|: 10/);
  });
  const problems = (change: (s: LessonDraft['scenes']) => void) => {
    const scenes = structuredClone(STRIPS_EXAMPLE); change(scenes);
    const base = fullLesson(LESSON_EXAMPLES.en);
    return prepareLesson({ ...base, scenes: [base.scenes[0], ...fullLesson({ ...LESSON_EXAMPLES.en, scenes }).scenes, ...base.scenes.slice(1)] } as LessonScript, 'en').problems.join('\n');
  };
  it('finds what an AI gets wrong', () => {
    expect(problems(() => {})).toBe('');
    expect(problems((s) => { s[1].question!.correctIndex = 1; })).toContain('the answer is 20');
    expect(problems((s) => { s[1].question!.options = ['20', '$20', '60']; })).toContain('only one');
    expect(problems((s) => { s[1].question!.check = 'strips "Price"'; })).toContain('already in the picture');
    expect(problems((s) => { s[1].question!.check = 'next strips "Cost"'; })).toContain('no strip "Cost"');
    expect(problems((s) => { s[2].items![1].text = '"Price" 20 + 60 gone = 40'; })).toContain('is 20, not 40');
    expect(problems((s) => { s[0].say = s[0].say.replace('{half}', ''); })).toContain('put the cues of all steps');
    expect(problems((s) => { s[0].items![1].text = '"Price" 79 + 1 gone'; })).toContain('too thin');
  });
});
