import { describe, expect, it } from 'vitest';
import { LATE_MS, lineMeant, passage } from '../../shared/moments';
import { PODCAST_EXAMPLES } from '../../shared/examples/podcasts';
import { MOMENT_TEXTS } from '../../src/features/podcasts/momentTexts';

describe('marking a moment', () => {
  it('a tap right after a line began means the line before', () => {
    expect(lineMeant(4, 300)).toBe(3);
    expect(lineMeant(4, LATE_MS)).toBe(4);
    expect(lineMeant(0, 300)).toBe(0);
  });
  it('plays the line before it too, the answer of a question, and stays in its chapter', () => {
    const lines = [{ chapter: 'A' }, { chapter: '' }, { chapter: '' }, { chapter: '', pace: 'think' as const }, { chapter: 'B' }];
    expect(passage(lines, 0)).toEqual([0]);
    expect(passage(lines, 1)).toEqual([0, 1]);
    expect(passage(lines, 2)).toEqual([1, 2, 3]);
    expect(passage(lines, 4)).toEqual([4]);
    for (const { lines: all } of Object.values(PODCAST_EXAMPLES)) all.forEach((_, i) => expect(passage(all, i).every((n) => all[n])).toBe(true));
  });
  it('counts right in Arabic and Russian', () => {
    expect([1, 2, 3, 11].map(MOMENT_TEXTS.ar.title)).toEqual(['علّمت لحظة واحدة', 'علّمت لحظتين', 'علّمت 3 لحظات', 'علّمت 11 لحظة']);
    expect([1, 2, 5, 11, 21, 22].map((n) => MOMENT_TEXTS.ru.title(n).split(' ').at(-1))).toEqual(['момент', 'момента', 'моментов', 'моментов', 'момент', 'момента']);
  });
});
