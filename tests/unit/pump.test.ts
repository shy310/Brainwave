import { describe, expect, it } from 'vitest';
import { PUMP_EPISODE } from '../../shared/examples/pump';
import { PodcastScriptSchema, preparePodcast, wordRange } from '../../shared/podcast';
import { LOCALES } from '../../shared/locales';
import { EXAMPLE_IDS, isExample, loadExample } from '../../src/features/podcasts/examples';

describe.each(LOCALES)('the pump episode (%s)', (locale) => {
  const script = PUMP_EPISODE[locale];
  it('passes the checks a made episode must pass, with nothing changed', () => {
    const { problems, usable, script: out } = preparePodcast(script, { locale, length: 'short', style: 'story' });
    expect(problems).toEqual([]);
    expect(usable).toBe(true);
    expect(out.lines.map((l) => [l.text, l.tone])).toEqual(script.lines.map((l) => [l.text, l.tone]));
    expect(out.cards).toHaveLength(3);
    expect(PodcastScriptSchema.safeParse(script).success).toBe(true);
  });
  it('is two to four minutes long', () => {
    const n = script.lines.map((l) => l.text).join(' ').split(/\s+/).length;
    expect(n).toBeGreaterThan(wordRange('quick', locale)[1] * 0.9);
    expect(n).toBeLessThan(wordRange('short', locale)[1]);
  });
  it('tells the same story in every language: the same turns, pauses and right answer', () => {
    const shape = (s: typeof script) => s.lines.map((l) => [l.speaker, l.pace, l.tone, Boolean(l.chapter), l.guess?.answer]);
    expect(shape(script)).toEqual(shape(PUMP_EPISODE.en));
  });
  it('every example is found by its id and offers the others', async () => {
    for (const id of EXAMPLE_IDS) {
      const { script: s, others } = await loadExample(id, locale);
      expect(s.lines.length).toBeGreaterThan(10);
      expect(others.map((o) => o.to)).toEqual(EXAMPLE_IDS.filter((x) => x !== id).map((x) => `/podcasts/${x}`));
    }
    expect(isExample('example-nothing')).toBe(false);
  });
});
