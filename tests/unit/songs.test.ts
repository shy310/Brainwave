import { describe, expect, it } from 'vitest';
import { podcastScriptOp } from '../../server/ai/ops/podcast';
import { SONGS_EPISODE } from '../../shared/examples/songs';
import { LOCALES } from '../../shared/locales';
import { PodcastScriptSchema, preparePodcast, wordRange } from '../../shared/podcast';

describe.each(LOCALES)('the debate about music while studying (%s)', (locale) => {
  const script = SONGS_EPISODE[locale];
  it('passes the checks a made episode must pass, with nothing changed', () => {
    const { problems, usable, script: out } = preparePodcast(PodcastScriptSchema.parse(script), { locale, length: 'short', style: 'debate' });
    expect(problems).toEqual([]);
    expect(usable).toBe(true);
    expect(out.lines.map((l) => [l.text, l.tone])).toEqual(script.lines.map((l) => [l.text, l.tone]));
    expect(out.stand).toEqual(script.stand);
    const n = script.lines.map((l) => l.text).join(' ').split(/\s+/).length;
    expect(n).toBeGreaterThan(wordRange('quick', locale)[1]);
    expect(n).toBeLessThan(wordRange('short', locale)[1]);
  });
  it('is the same in every language', () => {
    const shape = (s: typeof script) => s.lines.map((l) => [l.speaker, l.pace, l.tone, Boolean(l.chapter), l.guess && s.lines.length]);
    expect(shape(script)).toEqual(shape(SONGS_EPISODE.en));
    expect(script.lines.find((l) => l.guess)!.guess!.answer).toBe(1);
  });
  it('is what the AI learns from when a debate is asked for, but not for the youngest', () => {
    const prompt = (style: 'chat' | 'debate', grade: '1' | '8' | '12') => podcastScriptOp.build(podcastScriptOp.input.parse({ source: { prompt: 'zoos' }, length: 'short', style }), { userId: 'u', demo: true, locale, grade }).map((m) => String(m.content)).join('\n');
    expect(prompt('debate', '8')).toContain(script.stand!.sides[0]);
    expect(prompt('debate', '12')).toContain('"stand"');
    for (const other of [prompt('chat', '8'), prompt('debate', '1')]) expect(other).not.toContain(script.stand!.sides[0]);
  });
});

it('a question before the debate with a part missing is left out, and the episode stays', () => {
  const good = SONGS_EPISODE.en, stand = good.stand!;
  for (const bad of [{ ...stand, sides: ['Yes'] }, { ...stand, best: ['Only one'] }, { ...stand, sides: ['Yes.', 'yes'] }, { ...stand, question: ' ' }]) {
    const { script, problems, usable } = preparePodcast(PodcastScriptSchema.parse({ ...good, stand: bad }), { locale: 'en', length: 'short', style: 'debate' });
    expect(script).not.toHaveProperty('stand');
    expect([problems, usable]).toEqual([[], true]);
  }
  expect(PodcastScriptSchema.parse({ ...good, stand: 'nonsense' }).stand).toBeNull();
});
