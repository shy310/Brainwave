import { describe, expect, it } from 'vitest';
import { podcastScriptOp } from '../../server/ai/ops/podcast';
import { tooLongToHear } from '../../server/ai/ops/media';
import { PODCAST_EXAMPLES } from '../../shared/examples/podcasts';
import { PUDDLE_EPISODE } from '../../shared/examples/puddle';
import type { Grade } from '../../shared/grades';
import { LOCALES } from '../../shared/locales';
import { PodcastScriptSchema, preparePodcast, wordRange } from '../../shared/podcast';

describe.each(LOCALES)('the puddle episode, for ages five to eight (%s)', (locale) => {
  const script = PUDDLE_EPISODE[locale];
  const input = podcastScriptOp.input.parse({ source: { prompt: 'why do leaves fall' }, length: 'quick', style: 'chat' });
  const ctx = (grade: Grade) => ({ userId: 'u', demo: true, locale, grade });
  it('passes the checks a made episode must pass, with nothing changed', () => {
    const { problems, usable, script: out } = preparePodcast(script, { locale, length: 'quick', style: 'chat' });
    expect(problems).toEqual([]);
    expect(usable).toBe(true);
    expect(out.lines.map((l) => [l.text, l.tone])).toEqual(script.lines.map((l) => [l.text, l.tone]));
    expect(PodcastScriptSchema.safeParse(script).success).toBe(true);
    const n = script.lines.map((l) => l.text).join(' ').split(/\s+/).length;
    expect(n).toBeLessThan(wordRange('quick', locale)[1] * 1.1);
  });
  it('has sentences a small child can hold on to', () => {
    expect(tooLongToHear(script.lines.map((l) => l.text))).toEqual([]);
    for (const s of script.lines.flatMap((l) => l.text.split(/[.!?…:؟]+\s*/))) expect(s.split(/\s+/).length, s).toBeLessThanOrEqual(15);
  });
  it('is the same in every language: the same turns, pauses and right answer', () => {
    const shape = (s: typeof script) => s.lines.map((l) => [l.speaker, l.pace, l.tone, Boolean(l.chapter), l.guess?.answer]);
    expect(shape(script)).toEqual(shape(PUDDLE_EPISODE.en));
  });
  it('is what the AI learns from for a young child, and only then', () => {
    const prompt = (g: Grade) => podcastScriptOp.build(input, ctx(g)).map((m) => String(m.content)).join('\n');
    expect(prompt('1')).toContain(script.title);
    expect(prompt('1')).toContain('5 TO 8 YEARS OLD');
    expect(prompt('1')).not.toContain(PODCAST_EXAMPLES[locale].title);
    expect(prompt('4')).toContain(PODCAST_EXAMPLES[locale].title);
    expect(prompt('4')).not.toContain('5 TO 8 YEARS OLD');
    const read = (g: Grade, s = script) => (podcastScriptOp.review!(s as never, input, ctx(g)) as { problems: string[] }).problems.join('\n');
    expect(read('1')).toBe('');
    const long = { ...script, lines: script.lines.map((l, i) => (i === 9 ? { ...l, text: `${'a very long line that goes on and on '.repeat(3)}here.` } : l)) };
    expect(read('1', long)).toContain('too long');
    expect(read('7', long)).not.toContain('too long');
  });
});
