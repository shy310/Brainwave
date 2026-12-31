import { describe, expect, it } from 'vitest';
import { focusLogic as f } from '../../src/features/focus/focus';

const MIN = 60_000;

describe('focus timer', () => {
  it('counts down, pauses without losing time, and resumes', () => {
    let s = f.start(25, 0);
    expect(f.left(s, 10 * MIN)).toBe(15 * MIN);
    s = f.pause(s, 10 * MIN);
    expect(f.left(s, 60 * MIN)).toBe(15 * MIN); // paused: time stands still
    s = f.resume(s, 60 * MIN);
    expect(f.left(s, 65 * MIN)).toBe(10 * MIN);
  });

  it('counts each whole focused minute once', () => {
    let s = f.start(25, 0);
    expect(f.newMinutes(s, 2.5 * MIN)).toBe(2);
    s = { ...s, credited: 2 * MIN };
    expect(f.newMinutes(s, 2.9 * MIN)).toBe(0);
    expect(f.newMinutes(s, 3 * MIN)).toBe(1);
    // After the end, at most the session length counts.
    expect(f.newMinutes(f.tick(s, 99 * MIN), 99 * MIN)).toBe(23);
  });

  it('ends the focus phase on time, then runs a 5-minute break', () => {
    let s = f.tick(f.start(25, 0), 25 * MIN - 1);
    expect(s.phase).toBe('focus');
    s = f.tick(s, 25 * MIN);
    expect(s.phase).toBe('focusDone');
    s = f.startBreak(s, 30 * MIN);
    expect(f.left(s, 31 * MIN)).toBe(4 * MIN);
    expect(f.tick(s, 35 * MIN).phase).toBe('breakDone');
  });

  it('goes on for five minutes when somebody is in the middle of something, and counts them', () => {
    let s = f.tick(f.start(25, 0), 25 * MIN);
    s = { ...s, credited: 25 * MIN };
    s = f.more(s, 40 * MIN); // the bell had been ringing for a quarter of an hour
    expect([s.phase, f.left(s, 40 * MIN)]).toEqual(['focus', 5 * MIN]);
    expect(f.newMinutes(s, 40 * MIN)).toBe(0);
    s = f.tick(s, 45 * MIN);
    expect([s.phase, f.newMinutes(s, 45 * MIN)]).toEqual(['focusDone', 5]);
    expect(f.left(f.again(s, 50 * MIN), 50 * MIN)).toBe(25 * MIN); // the next round is as long as the first
  });

  it('without an end: stops when the student says so, with the time that was really spent', () => {
    let s = f.start(90, 0, { open: true, task: 'Essay' });
    s = f.pause(s, 30 * MIN);
    s = f.stop(s, 60 * MIN); // paused for half an hour
    expect([s.phase, f.focused(s, 99 * MIN), f.newMinutes(s, 99 * MIN)]).toEqual(['focusDone', 30 * MIN, 30]);
    s = f.again(f.startBreak(s, 60 * MIN), 65 * MIN);
    expect([s.open, s.task, s.credited, f.left(s, 65 * MIN)]).toEqual([true, 'Essay', 0, 90 * MIN]);
  });

  it('a timer that was running when the app was updated can be repeated too', () => {
    const { chosen: _, ...old } = f.start(50, 0);
    expect(f.left(f.again(f.tick(old, 50 * MIN), 60 * MIN), 60 * MIN)).toBe(50 * MIN);
  });
});

describe('ending early', () => {
  it('knows that the student stopped, so nobody says the time is up', () => {
    const s = f.stop(f.start(25, 0), 6 * MIN);
    expect(s).toMatchObject({ phase: 'focusDone', stopped: true, focusMs: 6 * MIN });
    expect(f.more(s, 6 * MIN).stopped).toBeUndefined();
    expect(f.tick(f.start(25, 0), 25 * MIN).stopped).toBeUndefined();
  });
});
