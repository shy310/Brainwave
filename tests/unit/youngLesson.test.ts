import { describe, expect, it } from 'vitest';
import { tooLongToHear, videoScriptOp } from '../../server/ai/ops/media';
import { LESSON_EXAMPLES, fullLesson } from '../../shared/examples/lessons';
import { NIGHT_LESSON } from '../../shared/examples/night';
import { LOCALES, type Locale } from '../../shared/locales';
import type { Grade } from '../../shared/grades';

const ctx = (grade: Grade, locale: Locale) => ({ userId: 'u', demo: true, locale, grade });
const input = { source: { prompt: 'why cats purr' }, length: 'short' as const };
const prompt = (grade: Grade, locale: Locale) => videoScriptOp.build(videoScriptOp.input.parse(input), ctx(grade, locale)).map((m) => String(m.content)).join('\n');

describe('a video lesson for a child of five to eight', () => {
  it.each(LOCALES)('is asked for with a lesson for that age as the model (%s)', (locale) => {
    for (const grade of ['k', '1', '3'] as const) {
      expect(prompt(grade, locale)).toContain(NIGHT_LESSON[locale].title);
      expect(prompt(grade, locale)).toContain('5 TO 8 YEARS OLD');
      expect(prompt(grade, locale)).not.toContain(LESSON_EXAMPLES[locale].title);
    }
    expect(prompt('4', locale)).toContain(LESSON_EXAMPLES[locale].title);
    expect(prompt('4', locale)).not.toContain('5 TO 8 YEARS OLD');
  });
  it.each(LOCALES)('our own passes the check for long sentences, and one for older students doesn’t have to (%s)', (locale) => {
    const read = (grade: Grade) => videoScriptOp.review!(fullLesson(NIGHT_LESSON[locale]) as never, videoScriptOp.input.parse(input), ctx(grade, locale)) as { problems: string[]; usable: boolean };
    expect(read('1')).toMatchObject({ problems: [], usable: true });
  });
  it('long sentences come back to the model, without their stage directions', () => {
    const long = 'The Earth, {earth} which is a really very large ball made of rock and water and air, turns around once in every twenty-four hours.';
    expect(tooLongToHear([long])[0]).toContain('"The Earth, which is');
    expect(tooLongToHear(['The Earth turns. {a} You turn too!'])).toEqual([]);
    const lesson = fullLesson(NIGHT_LESSON.en); lesson.scenes[2].say = long;
    const at = (grade: Grade) => (videoScriptOp.review!(lesson as never, videoScriptOp.input.parse(input), ctx(grade, 'en')) as { problems: string[] }).problems.join('\n');
    expect(at('2')).toContain('too long');
    expect(at('8')).not.toContain('too long');
  });
});
