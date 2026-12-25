import { describe, expect, it } from 'vitest';
import { followBy } from '../../src/features/tutor/useFollow';

describe('following an answer', () => {
  it('scrolls until the end of a short answer is above the message box', () => {
    expect(followBy({ questionTop: 400, end: 700, top: 80, bottom: 560 })).toBe(140);
  });
  it('stops when the question reaches the top, so a long answer is read from its start', () => {
    expect(followBy({ questionTop: 400, end: 2000, top: 80, bottom: 560 })).toBe(320);
  });
  it('never scrolls back up', () => {
    expect(followBy({ questionTop: 60, end: 2000, top: 80, bottom: 560 })).toBe(0);
    expect(followBy({ questionTop: 200, end: 300, top: 80, bottom: 560 })).toBe(0);
  });
});
