import { describe, expect, it } from 'vitest';
import { LOCALES } from '../../shared/locales';
import { seeded } from '../../shared/numbers';
import { STORY_KINDS, STORY_PARTS, STORY_ROUNDS, makeStories, makeStory, piecesOf, plain, planOf, storyLine, sumFor, type Pic, type Tag } from '../../shared/story';
import { FIRST, STORY_TEXTS } from '../../src/features/game/storyTexts';

/** Does the picture hold with these numbers? Worked out here once more, without `sumFor`. */
const holds = (p: Pic, v: Record<Tag, number>) => (p.shape === 'parts' ? v[p.whole] === v[p.parts[0]] + v[p.parts[1]] : p.shape === 'compare' ? v[p.long] === v[p.short] + v[p.gap]
  : p.shape === 'groups' ? v[p.total] === v[p.count] * v[p.each] : v[p.many] === v[p.one] * v[p.times]);

describe('stories in bars', () => {
  const random = seeded('stories');
  it('makes numbers that fit the right picture and none of the wrong ones', () => {
    for (const kind of STORY_KINDS) for (const small of [true, false]) for (let i = 0; i < 200; i++) {
      const t = makeStory(kind, small, random), plan = planOf(kind), v = t.values;
      expect(holds(plan.right, v), kind).toBe(true);
      expect(sumFor(plan.right, v).value).toBe(v['?']);
      expect(plain(v.a) && plain(v.b) && Number.isInteger(v['?']) && v['?'] >= 3).toBe(true);
      if (small) expect(Math.max(...Object.values(v))).toBeLessThanOrEqual(25);
      expect(t.sums.filter((s) => s.value === v['?'])).toHaveLength(1);
      expect(new Set(t.sums.map((s) => s.op)).size).toBe(t.sums.length);
      expect(t.sums.every((s) => Number.isInteger(s.value) && s.value >= 0)).toBe(true);
      expect(t.pics.filter((p) => !p.slip)).toHaveLength(1);
      expect(new Set(t.pics.map((p) => JSON.stringify(p.pic))).size).toBe(3);
      // Nobody is told "wrong" for the same thing drawn differently: the numbers don't fit, or the difference stands under somebody's name.
      for (const { pic, slip } of t.pics) if (slip) expect(!holds(pic, v) || (slip === 'onlyGap' && pic.shape === 'compare' && pic.gap === '?'), `${kind} ${slip}`).toBe(true);
    }
  });
  it('six stories in every part, each kind once', () => {
    for (const part of STORY_PARTS) expect(new Set(makeStories(part, false, 'x').map((t) => t.kind)).size).toBe(STORY_ROUNDS);
    expect(STORY_PARTS.length * STORY_ROUNDS).toBe(STORY_KINDS.length);
  });
  it('tells every story in every language with both numbers once, in the order in which they are named', () => {
    for (const l of LOCALES) for (const kind of STORY_KINDS) {
      expect(STORY_TEXTS[l].stories[kind]).toHaveLength(2);
      for (const text of STORY_TEXTS[l].stories[kind]) {
        const tags = piecesOf(text, null, l).flatMap((p) => p.tag ?? []);
        expect(tags, `${l} ${kind}`).toEqual(['a', 'b']);
        expect(text).toMatch(/[?؟]$/);
        expect(storyLine(text, { a: 12, b: 5, '?': 7 }, l, 'x')).not.toMatch(/[{}|]/);
      }
      const plan = planOf(kind);
      if (plan.right.shape === 'compare' || plan.right.shape === 'times') expect(FIRST[kind]).toHaveLength(2);
    }
  });
  it('the noun fits the number', () => {
    const say = (l: 'ru' | 'ar', a: number) => storyLine(STORY_TEXTS[l].stories.moreThan[0], { a, b: 5, '?': 0 }, l, '…');
    expect(say('ru', 4)).toContain('4 ракушки.'); expect(say('ru', 12)).toContain('12 ракушек.'); expect(say('ru', 23)).toContain('23 ракушки.'); expect(say('ru', 40)).toContain('40 ракушек.');
    expect(say('ar', 7)).toContain('7 صدفات.'); expect(say('ar', 23)).toContain('23 صدفة.');
    expect(storyLine(STORY_TEXTS.ru.stories.timesMore[0], null, 'ru', 'несколько')).toContain('в несколько раз больше');
    expect(storyLine(STORY_TEXTS.ar.stories.moreThan[0], null, 'ar', 'عدة')).toContain('عدة صدفات');
  });
});
