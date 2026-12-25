import { describe, expect, it } from 'vitest';
import { missingColumn, nextCall } from '../../src/lib/outbox';
import { isConnectionError } from '../../src/lib/connection';

describe('waiting study activity', () => {
  it('is sent in pieces the database accepts, and nothing is lost', () => {
    let left: Record<string, number> | null = { minutes: 12, cards: 120, quizzes: 1 };
    const sum: Record<string, number> = {};
    let calls = 0;
    while (left) {
      const { call, rest } = nextCall(left);
      expect(call.minutes ?? 0).toBeLessThanOrEqual(5);
      expect(call.cards ?? 0).toBeLessThanOrEqual(50);
      for (const [k, n] of Object.entries(call)) sum[k] = (sum[k] ?? 0) + n;
      left = rest;
      expect(++calls).toBeLessThan(10);
    }
    expect(sum).toEqual({ minutes: 12, cards: 120, quizzes: 1 });
  });
});

describe('no connection or a real answer', () => {
  it('tells them apart', () => {
    expect(isConnectionError(new TypeError('Failed to fetch'))).toBe(true); // Chrome
    expect(isConnectionError({ message: 'TypeError: Load failed', code: '' })).toBe(true); // Safari, through Supabase
    expect(isConnectionError(new TypeError('NetworkError when attempting to fetch resource.'))).toBe(true); // Firefox
    expect(isConnectionError({ message: 'permission denied for table lectures', code: '42501' })).toBe(false);
    expect(isConnectionError(new TypeError("Cannot read properties of undefined (reading 'x')"))).toBe(false);
    expect(isConnectionError(null)).toBe(false);
  });
});

describe('a column the database does not have yet', () => {
  it('is named in the answer of the API and of the database', () => {
    expect(missingColumn({ code: 'PGRST204', message: "Could not find the 'learned' column of 'exams' in the schema cache" })).toBe('learned');
    expect(missingColumn({ code: '42703', message: 'column exams.learned does not exist' })).toBe('learned');
    expect(missingColumn({ code: '42703', message: 'column "learned" does not exist' })).toBe('learned');
    expect(missingColumn({ code: '23505', message: "duplicate key 'x' column" })).toBeUndefined();
    expect(missingColumn(null)).toBeUndefined();
  });
});
