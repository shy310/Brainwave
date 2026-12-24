import { describe, expect, it } from 'vitest';
import { whatStuck } from '../../shared/stuck';
import { review, type CardState } from '../../shared/srs';
import type { Mistake } from '../../shared/mistakes';

const DAY = 86_400_000, now = Date.UTC(2026, 10, 20, 12);
const card = (key: string, lectureId = 'a') => ({ key, lectureId });
/** A card answered at these days before now: true = knew it. */
const answered = (key: string, answers: [number, boolean][]) =>
  answers.reduce<CardState | undefined>((s, [ago, ok]) => review(s, ok ? 'good' : 'again', now - ago * DAY, key, 'a'), undefined)!;
const run = (list: [string, [number, boolean][]][], mistakes: Mistake[] = []) =>
  whatStuck(list.map(([k]) => card(k)), new Map(list.filter(([, a]) => a.length).map(([k, a]) => [k, answered(k, a)])), mistakes, now);
const missed = (lectureId: string | null, resolved: boolean) => ({ key: `${lectureId}${resolved}`, lectureId, resolved, wrong: 1, streak: resolved ? 2 : 0, lastWrong: now } as Mistake);

describe('what stuck', () => {
  it('counts a card known again days after the first time, and names the oldest', () => {
    const s = run([['old', [[24, true], [20, true], [2, true]]], ['newer', [[9, true], [1, true]]]]);
    expect(s).toMatchObject({ kept: 2, fresh: 0, oldest: { card: { key: 'old' }, days: 22 } });
  });

  it('does not count what cannot be proved', () => {
    const s = run([
      ['forgotten', [[20, true], [10, true], [1, false]]],
      ['once more after forgetting', [[20, true], [1, false], [1, true]]],
      ['same day', [[1, true], [1, true]]],
      ['not this week', [[30, true], [10, true]]],
      ['never seen', []],
    ]);
    expect(s).toMatchObject({ kept: 0, oldest: null, fresh: 1 });
  });

  it('counts fixed questions, and points to the lecture with most left', () => {
    const cards = [card('x', 'a'), card('y', 'b')];
    const s = whatStuck(cards, new Map(), [missed('a', true), missed('b', false), missed(null, false), missed('deleted', false)], now);
    expect(s).toMatchObject({ fixed: 1, look: 'b' });
    expect(whatStuck(cards, new Map(), [], now)).toEqual({ kept: 0, oldest: null, fresh: 0, fixed: 0, look: null });
  });
});
