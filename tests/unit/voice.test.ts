import { describe, expect, it } from 'vitest';
import { SILENCE, hear, listenTo, missing, startOf, taskOf, type Reading, type Task } from '../../shared/voice';

/** A voice has overtones, often stronger than its own tone. */
const voice = (hz: number, rate = 48_000, loud = 0.2, over = [1, 0.7, 0.9, 0.3]) => Float32Array.from({ length: 4096 }, (_, i) => over.reduce((v, a, k) => v + a * Math.sin((2 * Math.PI * hz * (k + 1) * i) / rate + k), 0) * loud * 0.5);

describe('how high a sound is', () => {
  it.each([[85, 48_000], [110, 44_100], [230, 48_000], [440, 16_000], [523.25, 48_000], [1000, 44_100], [1500, 48_000]])('hears %d Hz (%d values a second)', (hz, rate) => {
    expect(Math.abs(listenTo(voice(hz, rate), rate).hz / hz - 1)).toBeLessThan(0.015);
    expect(Math.abs(listenTo(voice(hz, rate, 0.1, [1]), rate).hz / hz - 1)).toBeLessThan(0.015);
  });
  it('hears a tone whose own swing is missing, as small microphones give it', () => {
    expect(listenTo(voice(130, 48_000, 0.2, [0.05, 1, 0.8, 0.6]), 48_000).hz).toBeCloseTo(130, 0);
  });
  it('takes neither noise nor a quiet room for a tone', () => {
    let s = 7;
    const noise = Float32Array.from({ length: 4096 }, () => { s = (s * 16807) % 2147483647; return (s / 2147483647 - 0.5) * 0.5; });
    expect(listenTo(noise, 48_000).hz).toBe(0);
    expect(listenTo(noise.map((x) => x * 0.01), 48_000).hz).toBe(0);
    expect(listenTo(new Float32Array(4096), 48_000)).toEqual({ hz: 0, level: 0 });
  });
  it('twice as strong is twice the level', () => {
    expect(listenTo(voice(200, 48_000, 0.4), 48_000).level / listenTo(voice(200, 48_000, 0.2), 48_000).level).toBeCloseTo(2, 2);
  });
  it('the line starts at the same point of the swing every time', () => {
    const all = voice(200), at = [0, 40, 77, 130].map((off) => { const part = all.slice(off, off + 3200), i = startOf(part, 960); return (((off + i) % 240) + 240) % 240; });
    expect(Math.max(...at) - Math.min(...at)).toBeLessThan(3);
  });
});

describe('the four steps', () => {
  const base: Reading = { hz: 200, level: 0.1 };
  const sing = (t: Task, readings: Reading[]) => readings.reduce((s, r) => hear(s, r, 100), t);
  const long = (r: Reading, n = 12) => Array.from({ length: n }, () => r);
  it('says what is missing', () => {
    expect(missing('louder', base, { hz: 205, level: 0.2 })).toBeNull();
    expect(missing('louder', base, { hz: 205, level: 0.12 })).toBe('louder');
    // The usual mistake: louder and higher at once.
    expect(missing('louder', base, { hz: 260, level: 0.3 })).toBe('slipUp');
    expect(missing('louder', base, { hz: 150, level: 0.3 })).toBe('slipDown');
    expect(missing('higher', base, { hz: 220, level: 0.1 })).toBe('higher');
    expect(missing('higher', base, { hz: 300, level: 0.01 })).toBeNull();
    expect([350, 395, 412, 460].map((hz) => missing('double', base, { hz, level: 0.1 }))).toEqual(['higher', null, null, 'lower']);
    expect(missing('double', base, SILENCE)).toBe('silent');
  });
  it('a tone has to be held, and becomes the one to compare with', () => {
    expect(sing(taskOf('hold'), long(base, 5)).done).toBe(false);
    const done = sing(taskOf('hold'), long(base));
    expect(done).toMatchObject({ done: true, base });
    // Speech goes up and down.
    const talk = sing(taskOf('hold'), Array.from({ length: 30 }, (_, i) => ({ hz: 150 + (i % 5) * 25, level: 0.1 })));
    expect(talk.done).toBe(false);
  });
  it('one lost moment is forgiven, two are not', () => {
    expect(sing(taskOf('hold'), [...long(base, 6), SILENCE, ...long(base, 5)]).done).toBe(true);
    expect(sing(taskOf('hold'), [...long(base, 6), SILENCE, SILENCE, ...long(base, 5)]).done).toBe(false);
  });
});
