import { describe, expect, it } from 'vitest';
import { podcastScriptOp } from '../../server/ai/ops/podcast';
import { POSITIVE_EPISODE } from '../../shared/examples/positive';
import { PODCAST_EXAMPLES } from '../../shared/examples/podcasts';
import type { Grade } from '../../shared/grades';
import { PodcastScriptSchema, preparePodcast, wordRange } from '../../shared/podcast';
import { LOCALES } from '../../shared/locales';

describe.each(LOCALES)('the episode about a positive test, for the last school years and later (%s)', (locale) => {
  const script = POSITIVE_EPISODE[locale];
  it('passes the checks a made episode must pass, with nothing changed', () => {
    const { problems, usable, script: out } = preparePodcast(script, { locale, length: 'short', style: 'debate' });
    expect(problems).toEqual([]);
    expect(usable).toBe(true);
    expect(out.lines.map((l) => [l.text, l.tone])).toEqual(script.lines.map((l) => [l.text, l.tone]));
    // Its sums are looked at: a wrong one is found.
    const wrong = { ...script, lines: script.lines.map((l) => (l.check === '9 * 5 = 45' ? { ...l, check: '9 * 5 = 54' } : l)) };
    expect(preparePodcast(wrong, { locale, length: 'short', style: 'debate' }).problems).not.toEqual([]);
    expect(out.cards).toHaveLength(3);
    expect(PodcastScriptSchema.safeParse(script).success).toBe(true);
    const n = script.lines.map((l) => l.text).join(' ').split(/\s+/).length;
    expect(n).toBeGreaterThan(wordRange('quick', locale)[1] * 0.9);
    expect(n).toBeLessThan(wordRange('short', locale)[1]);
  });
  it('is the same in every language: the same turns, pauses, sums and right answer', () => {
    const shape = (s: typeof script) => s.lines.map((l) => [l.speaker, l.pace, l.tone, l.check, Boolean(l.chapter), l.guess?.answer]);
    expect(shape(script)).toEqual(shape(POSITIVE_EPISODE.en));
  });
  it('is what the AI learns from for older students, and only for them', () => {
    const input = podcastScriptOp.input.parse({ source: { prompt: 'why do leaves fall' }, length: 'short', style: 'chat' });
    const prompt = (grade: Grade) => podcastScriptOp.build(input, { userId: 'u', demo: true, locale, grade }).map((m) => String(m.content)).join('\n');
    for (const g of ['11', '12', 'college'] as const) { expect(prompt(g)).toContain(script.hosts[1].role); expect(prompt(g)).not.toContain(PODCAST_EXAMPLES[locale].title); }
    for (const g of ['1', '5', '10'] as const) expect(prompt(g)).not.toContain(script.hosts[1].role);
  });
});

it('the numbers said in it are right when each hall is counted exactly', () => {
  const hall = (ill: number, all = 1000) => { const alarms = (all - ill) * 0.05; return { yes: ill + alarms, chance: ill / (ill + alarms) }; };
  const rare = hall(1), symptoms = hall(100);
  expect(Math.round(rare.yes)).toBe(51);
  expect(Math.round(rare.chance * 100)).toBe(2);
  expect(Math.round(rare.chance / (1 / 1000))).toBe(20);
  expect(symptoms.yes).toBe(145);
  expect(symptoms.chance).toBeGreaterThan(0.5);
});
