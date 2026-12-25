import { describe, expect, it } from 'vitest';
import { FIFTEEN_EPISODE } from '../../shared/examples/fifteen';
import { LOCALES } from '../../shared/locales';
import { PodcastScriptSchema, preparePodcast, wordRange } from '../../shared/podcast';

describe.each(LOCALES)('the episode about paying in parts (%s)', (locale) => {
  const script = FIFTEEN_EPISODE[locale];
  it('passes the checks a made episode must pass, with nothing changed', () => {
    const { problems, usable, script: out } = preparePodcast(PodcastScriptSchema.parse(script), { locale, length: 'short', style: 'chat' });
    expect(problems).toEqual([]);
    expect(usable).toBe(true);
    expect(out.lines.map((l) => [l.text, l.tone])).toEqual(script.lines.map((l) => [l.text, l.tone]));
    const n = script.lines.map((l) => l.text).join(' ').split(/\s+/).length;
    expect(n).toBeGreaterThan(wordRange('quick', locale)[1]);
    expect(n).toBeLessThan(wordRange('short', locale)[1]);
  });
  it('is the same in every language, and its sums are right', () => {
    const shape = (s: typeof script) => s.lines.map((l) => [l.speaker, l.pace, l.tone, Boolean(l.chapter), Boolean(l.check), l.guess?.answer]);
    expect(shape(script)).toEqual(shape(FIFTEEN_EPISODE.en));
    const sums = [...script.lines, ...script.cards!].map((l) => l.check).filter(Boolean) as string[];
    expect(sums).toHaveLength(6);
    for (const s of sums) { const [left, right] = s.split('='); expect(left.split(/([+*-])/).map((x) => x.trim()).reduce((a, x, i, all) => (i % 2 ? a : i === 0 ? Number(x) : all[i - 1] === '+' ? a + Number(x) : all[i - 1] === '-' ? a - Number(x) : a * Number(x)), 0)).toBe(Number(right)); }
  });
});
