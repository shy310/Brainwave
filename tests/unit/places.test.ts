import { describe, expect, it } from 'vitest';
import { inCountry } from '../../server/places';
import { kmBetween } from '../../shared/geo';
import { LOCALES } from '../../shared/locales';
import { MISSED, PER_DAY, PLACES, PLACE_LEVELS, areaView, bothView, cityName, compare, countryName, dailyPlaces, factAbout, fromBoard, hintView, morePlaces, placeOf, pointsFor, poolOf, straightWay, toBoard, worldView } from '../../shared/places';

const place = (id: string) => placeOf(id)!;

describe('the list of places', () => {
  it('every city lies in its country, by a second source', () => {
    for (const p of PLACES) expect(inCountry(countryName(p, 'en').replace('DR Congo', 'Dem. Rep. Congo').replace('’', "'"), p.x, p.y), p.id).not.toBe(false);
    // The check really knows most of these countries.
    expect(PLACES.filter((p) => inCountry(countryName(p, 'en'), p.x, p.y)).length).toBeGreaterThan(110);
    // And Natural Earth agrees with well-known distances.
    expect(kmBetween(place('london'), place('paris'))).toBeGreaterThan(330);
    expect(kmBetween(place('london'), place('paris'))).toBeLessThan(350);
  });
  it('has a name in every language, in its own letters, and no name twice', () => {
    const script = { en: /^[\p{Script=Latin}\p{P}\s]+$/u, he: /^[\p{Script=Hebrew}\p{P}\s]+$/u, ar: /^[\p{Script=Arabic}\p{P}\p{M}\s]+$/u, ru: /^[\p{Script=Cyrillic}\p{P}\s]+$/u };
    for (const l of LOCALES) {
      for (const p of PLACES) { expect(cityName(p, l), p.id).toMatch(script[l]); expect(countryName(p, l), p.cc).toMatch(script[l]); }
      expect(new Set(PLACES.map((p) => cityName(p, l))).size).toBe(PLACES.length);
    }
    expect(new Set(PLACES.map((p) => p.id)).size).toBe(PLACES.length);
  });
});

describe('what is asked', () => {
  it('five a day, the same for everyone, and nothing twice until all have been asked', () => {
    for (const level of PLACE_LEVELS) {
      expect(dailyPlaces('2027-01-15', level)).toEqual(dailyPlaces('2027-01-15', level));
      const rounds = Math.floor(poolOf(level).length / PER_DAY), n0 = Math.ceil(Date.parse('2027-01-01') / 864e5 / rounds) * rounds;
      const seen = Array.from({ length: rounds }, (_, i) => dailyPlaces(new Date((n0 + i) * 864e5).toISOString().slice(0, 10), level)).flat();
      expect(seen).toHaveLength(rounds * PER_DAY);
      expect(new Set(seen).size).toBe(seen.length);
    }
  });
  it('more places bring back what went wrong, but not what was just asked', () => {
    const just = dailyPlaces('2027-01-15', 'easy'), missed = poolOf('easy').filter((p) => !just.includes(p.id)).slice(0, 2).map((p) => p.id);
    for (let i = 0; i < 30; i++) {
      const five = morePlaces('easy', [...missed, just[0]], just);
      expect(new Set(five).size).toBe(5);
      expect(five).toEqual(expect.arrayContaining(missed));
      expect(five.some((id) => just.includes(id))).toBe(false);
    }
  });
});

describe('how good a guess is', () => {
  it('says how far and on which side, also across the Pacific', () => {
    expect(compare({ x: 0, y: 48.87 }, place('paris'))).toMatchObject({ side: 'w' });
    expect(compare({ x: 2.33, y: 60 }, place('paris'))).toMatchObject({ side: 'n' });
    expect(compare({ x: -170, y: -36.87 }, place('auckland'))).toMatchObject({ side: 'e' });
    expect(compare({ x: -170, y: -36.87 }, place('auckland')).km).toBeLessThan(1400);
    expect(compare(place('paris'), place('paris')).km).toBe(0);
  });
  it('close is as good as right, and points only go down with distance', () => {
    for (const level of PLACE_LEVELS) {
      expect(pointsFor(200, level)).toBe(100);
      for (let km = 0; km < 20000; km += 250) expect(pointsFor(km + 250, level)).toBeLessThanOrEqual(pointsFor(km, level));
      expect(pointsFor(12000, level)).toBeLessThan(MISSED);
    }
    expect(pointsFor(1500, 'easy')).toBeGreaterThan(pointsFor(1500, 'hard'));
  });
  it('the facts are true', () => {
    expect(factAbout(place('new-york'))).toEqual({ kind: 'north', other: place('madrid') });
    expect(factAbout(place('nairobi'))).toEqual({ kind: 'equator' });
    for (const p of PLACES) {
      const f = factAbout(p);
      if (!f || f.kind === 'equator') continue;
      expect(Math.abs(f.other.y - p.y), p.id).toBeLessThan(1.2);
      expect(f.kind === 'north').toBe(p.y > 0 && f.other.y > 0);
    }
  });
});

describe('the map', () => {
  it('a tap gives the spot that is drawn there', () => {
    for (const height of [50, 67]) for (const view of [worldView(), areaView(place('auckland'), height), areaView(place('reykjavik'), height)]) for (const p of [{ x: 10, y: 10 }, { x: 88, y: height - 6 }, { x: 50, y: height / 2 }]) {
      const back = toBoard(view, height, fromBoard(view, height, p));
      expect(back.x).toBeCloseTo(p.x, 5); expect(back.y).toBeCloseTo(p.y, 5);
    }
  });
  it('every place is on the world map, inside its hint, and beside any guess afterwards', () => {
    const inside = (v: number[], h: number, p: { x: number; y: number }, edge: number) => { const b = toBoard(v, h, p); return b.x > edge && b.x < 100 - edge && b.y > edge && b.y < h - edge; };
    for (const height of [50, 67]) for (const p of PLACES) {
      expect(inside(worldView(), height, p, 0.5), p.id).toBe(true);
      expect(inside(hintView(p, height), height, p, 6), `hint ${p.id}`).toBe(true);
      for (const guess of [{ x: p.x + 1, y: p.y }, { x: ((p.x + 220) % 360) - 180, y: p.y - 12 }, { x: 0, y: 0 }, { x: -100, y: 45 }]) {
        const v = bothView(guess, p, height);
        expect(inside(v, height, p, 1) || v[2] < 0.3, `${p.id} ${guess.x}`).toBe(true);
        expect(inside(v, height, guess, 1) || v[2] < 0.3, `${p.id} ${guess.x}`).toBe(true);
      }
    }
  });
  it('the straight way starts and ends at the two places and never jumps', () => {
    const way = straightWay(place('tokyo'), place('los-angeles'));
    expect(way[0].x).toBeCloseTo(139.74, 1);
    expect(way.at(-1)!.x).toBeCloseTo(-118.24 + 360, 1);
    for (let i = 1; i < way.length; i++) expect(Math.abs(way[i].x - way[i - 1].x)).toBeLessThan(10);
  });
});
