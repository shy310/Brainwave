import { describe, expect, it } from 'vitest';
import { EVENT_IDS, LEAST, ROUND, WHEN_LEVELS, clearOrder, dealRound, isAbout, placeOf, yearOf } from '../../shared/timeline';
import { LOCALES } from '../../shared/locales';
import { WHEN_TEXTS, gapText, yearText } from '../../src/features/game/whenTexts';

// Small seeds start with small numbers, so the first few are thrown away.
const seeded = (seed: number) => { const next = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; next(); next(); next(); return next; };

describe('"Which came first?"', () => {
  it('every round is full, and nobody can argue about its order', () => {
    for (const level of WHEN_LEVELS) for (let s = 1; s <= 300; s++) {
      const round = dealRound(level, s % 2 ? [] : ['titanic', 'ww1', 'gravity', 'gutenberg', 'istanbul'], seeded(s));
      expect(round).toHaveLength(ROUND + 1);
      expect(new Set(round).size).toBe(round.length);
      for (const a of round) for (const b of round) if (a !== b) expect(clearOrder(a, b, LEAST[level]), `${a} and ${b}`).toBe(true);
      // The first card isn't at an end.
      const place = placeOf(round, round[0]);
      expect(place).toBeGreaterThan(1); expect(place).toBeLessThan(ROUND - 1);
    }
  });
  it('rough years keep a safe distance', () => {
    expect(clearOrder('gutenberg', 'istanbul', 0)).toBe(false);
    expect(clearOrder('machu', 'columbus', 2)).toBe(true);
    expect(clearOrder('writing', 'pyramid', 2)).toBe(true);
  });
  it('what went wrong comes back, and rounds differ', () => {
    for (let s = 1; s <= 50; s++) expect(dealRound('easy', ['plague'], seeded(s))).toContain('plague');
    expect(new Set(Array.from({ length: 20 }, (_, s) => dealRound('easy', [], seeded(s + 1)).join())).size).toBe(20);
    const harder = Array.from({ length: 200 }, (_, s) => dealRound('hard', [], seeded(s + 1))).flat();
    expect(new Set(harder).size).toBe(EVENT_IDS.length); // every event can come up
  });
  it('finds the place on the line', () => {
    expect(placeOf(['columbus', 'moon'], 'pyramid')).toBe(0);
    expect(placeOf(['columbus', 'moon'], 'plane')).toBe(1);
    expect(placeOf(['columbus', 'moon'], 'web')).toBe(2);
  });
  it('says years and distances', () => {
    const en = WHEN_TEXTS.en;
    expect(yearText(en, 'moon', 'en')).toBe('1969');
    expect(yearText(en, 'pyramid', 'en')).toBe('about 2560 BC');
    expect(yearText(en, 'cave', 'en')).toBe('about 18,000 BC');
    expect(gapText(en, 'plane', 'moon', 'en')).toBe('66 years');
    // There was no year 0: from 44 BC to 79 is 122 years.
    expect(gapText(en, 'caesar', 'pompeii', 'en')).toBe('122 years');
    expect(gapText(en, 'pyramid', 'caesar', 'en')).toBe('about 2500 years');
    expect(gapText(WHEN_TEXTS.ru, 'ww1', 'ww2', 'ru')).toBe('31 год');
    expect(gapText(WHEN_TEXTS.ar, 'moon', 'mobile', 'ar')).toBe('4 سنوات');
  });
  it('tells every event in every language, without giving the year away', () => {
    for (const l of LOCALES) for (const id of EVENT_IDS) {
      const [name, fact] = WHEN_TEXTS[l].events[id];
      expect(name.length, `${l} ${id}`).toBeGreaterThan(5); expect(name.length, `${l} ${id}`).toBeLessThan(60);
      expect(fact.length, `${l} ${id}`).toBeLessThan(120);
      expect(name, `${l} ${id}`).not.toContain(String(Math.abs(yearOf(id))));
      expect(/\d{3}/.test(name), `${l} ${id}`).toBe(false);
    }
  });
  it('the distances told in the facts are right', () => {
    expect(yearOf('moon') - yearOf('plane')).toBe(66);
    expect(yearOf('wall') - 1961).toBe(28);
    expect(isAbout('pyramid') && 1311 - yearOf('pyramid')).toBeGreaterThan(3500); // Lincoln Cathedral became taller around 1311
  });
});
