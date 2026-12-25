import { describe, expect, it } from 'vitest';
import { FAR, READINGS, SECONDS, TRIPS, TRIP_ROUNDS, legsOf, missOf, placeAt, storyOf, tripsFor, mixed, TOP_SPEED, speedMissOf, speedsOf, tripOf } from '../../shared/tripGame';
import { TRIP_TEXTS } from '../../src/features/game/tripTexts';
import { LOCALES } from '../../shared/locales';

const all = TRIPS.flat();
describe('draw the walk', () => {
  it('every walk stays on the path, in whole metres, and has something to notice', () => {
    for (const trip of all) {
      expect(trip).toHaveLength(SECONDS + 1);
      for (const m of trip) { expect(Number.isInteger(m)).toBe(true); expect(m).toBeGreaterThanOrEqual(0); expect(m).toBeLessThanOrEqual(FAR); }
      expect(legsOf(trip).length).toBeGreaterThan(1);
      expect(missOf(trip, trip)).toBeNull();
    }
    expect(READINGS).toHaveLength(TRIP_ROUNDS);
  });

  it('knows the place between two seconds', () => {
    const trip = [0, 2, 4, 4, 4, 2, 0];
    expect([0, 0.5, 2.5, 4.5, 6, 9, -1].map((t) => placeAt(trip, t))).toEqual([0, 1, 4, 3, 0, 0, 0]);
  });

  it('says what a wrong graph means', () => {
    const trip = [0, 2, 4, 4, 4, 2, 0];
    expect(missOf(trip, [4, 2, 4, 4, 4, 2, 0])).toEqual({ kind: 'start', got: 4, want: 0 });
    expect(missOf(trip, [0, 0, 0, 0, 0, 0, 0])).toEqual({ kind: 'away', from: 0, to: 2 });
    expect(missOf(trip, [0, 1, 4, 4, 4, 2, 0])).toEqual({ kind: 'place', at: 1, got: 1, want: 2 });
    expect(missOf(trip, [0, 2, 4, 5, 6, 4, 2])).toEqual({ kind: 'stand', from: 2, to: 4 });
    // On and on, as if the way home were more way.
    expect(missOf(trip, [0, 2, 4, 4, 4, 5, 6])).toEqual({ kind: 'back', from: 4, to: 6 });
    expect(missOf(trip, [0, 2, 4, 4, 4, 2, 1])).toEqual({ kind: 'place', at: 6, got: 1, want: 0 });
  });

  it('exactly one of the three stories is true, and no two read the same, in every language', () => {
    for (const [round, pool] of TRIPS.entries()) for (const trip of pool) for (const locale of LOCALES) {
      const told = READINGS[round].map((r) => TRIP_TEXTS[locale].tell(storyOf(trip, r)));
      expect(new Set(told).size, `${locale} ${trip}`).toBe(3);
    }
    expect(storyOf([0, 1, 2, 3, 6, 6, 6], 'right')).toEqual(['awaySlow', 'awayFast', 'still']);
    expect(storyOf([0, 1, 2, 3, 6, 6, 6], 'swap')).toEqual(['awayFast', 'awaySlow', 'still']);
    expect(storyOf([0, 1, 2, 3, 6, 6, 6], 'speed')).toEqual(['faster', 'same']);
  });

  it('picks one walk for each round, whatever chance says, and mixes without losing any', () => {
    for (const r of [0, 0.5, 0.999999]) tripsFor(() => r).forEach((trip, i) => expect(TRIPS[i]).toContain(trip));
    expect(mixed([1, 2, 3], () => 0.99).sort()).toEqual([1, 2, 3]);
  });
});

describe('the speed of a walk', () => {
  it('and the walk itself say the same, for every walk in the game', () => {
    for (const trip of TRIPS.flat()) {
      const speeds = speedsOf(trip);
      expect(speeds).toHaveLength(SECONDS);
      expect(speeds.every((v) => Math.abs(v) <= TOP_SPEED)).toBe(true); // every bar can be drawn
      expect(tripOf(trip[0], speeds)).toEqual(trip);
      expect(speedMissOf(trip, speeds)).toBeNull();
    }
  });
  it('names what went wrong', () => {
    const trip = [0, 2, 4, 4, 4, 2, 0];
    expect(speedMissOf(trip, [2, 3, 3, 3, 2, 0])).toEqual({ kind: 'copy' }); // as high as the line at the end of each second
    expect(speedMissOf(trip, [0, 2, 3, 3, 3, 2])).toEqual({ kind: 'copy' }); // or at its beginning
    expect(speedMissOf(trip, [2, 2, 1, 0, -2, -2])).toEqual({ kind: 'stand', from: 2, to: 4 });
    expect(speedMissOf(trip, [2, 2, 0, 0, 2, 2])).toEqual({ kind: 'back', from: 4, to: 6 });
    expect(speedMissOf(trip, [2, -2, 0, 0, -2, -2])).toEqual({ kind: 'away', from: 0, to: 2 });
    expect(speedMissOf(trip, [2, 1, 0, 0, -2, -2])).toEqual({ kind: 'size', from: 0, to: 2, want: 2, got: 1 });
  });
});
