import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { env } from '../../server/env';
import { backupAllows, forgetCeiling, roomForAll, spent } from '../../server/ceiling';
import { consumeQuota, quota } from '../../server/usage';

const before = { ...env }, realFetch = globalThis.fetch;
const rows = (...units: number[]) => vi.fn(async (_url: string) => Response.json(units.map((n) => ({ units: n, chars: n }))));
beforeEach(() => { forgetCeiling(); Object.assign(env, { supabaseUrl: 'https://db.test', supabaseServiceKey: 'service', appDailyLimit: 100, appTtsDailyChars: 1_000, backupHourlyLimit: 5 }); vi.spyOn(console, 'error').mockImplementation(() => {}); });
afterEach(() => { Object.assign(env, before); globalThis.fetch = realFetch; vi.restoreAllMocks(); });

describe('the ceiling for all students together', () => {
  it('stops at the limit, counts what this server spends, and asks the database once a minute', async () => {
    const db = rows(60, 30); globalThis.fetch = db as unknown as typeof fetch;
    expect(await roomForAll('ai_usage', 2)).toBe(true);
    spent('ai_usage', 9);
    expect(await roomForAll('ai_usage', 1)).toBe(true);
    expect(await roomForAll('ai_usage', 2)).toBe(false);
    expect(db).toHaveBeenCalledTimes(1);
    expect(db.mock.calls[0][0]).toContain(`day=eq.${new Date().toISOString().slice(0, 10)}`);
  });
  it('lets requests through that cost nothing, without a ceiling, and when the sum is not known', async () => {
    globalThis.fetch = rows(500) as unknown as typeof fetch;
    expect(await roomForAll('ai_usage', 0)).toBe(true);
    env.appDailyLimit = 0;
    expect(await roomForAll('ai_usage', 2)).toBe(true);
    forgetCeiling(); env.appDailyLimit = 100;
    globalThis.fetch = (() => Promise.reject(new TypeError('fetch failed'))) as typeof fetch;
    expect(await roomForAll('ai_usage', 2)).toBe(true);
  });
  it('tells the app why, so the student reads the right thing', async () => {
    globalThis.fetch = rows(100) as unknown as typeof fetch;
    const res = { status: vi.fn(() => res), json: vi.fn() } as never as { status: ReturnType<typeof vi.fn>; json: ReturnType<typeof vi.fn> }, next = vi.fn();
    await quota('tutor', 1)({ userId: 'a' } as never, res as never, next);
    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(429);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ code: 'everybody' }));
  });
  it('has its own limit for voices', async () => {
    globalThis.fetch = rows(990) as unknown as typeof fetch;
    expect(await roomForAll('tts_usage', 10)).toBe(true);
    expect(await roomForAll('tts_usage', 11)).toBe(false);
  });
});

describe('when nobody can count', () => {
  it('a student gets a few requests an hour, and all together get ten times that', () => {
    expect([1, 2, 3, 4, 5, 6].map(() => backupAllows('a', 1, 1e9))).toEqual([true, true, true, true, true, false]);
    expect(backupAllows('b', 1, 1e9)).toBe(true);
    for (let i = 0; i < 100; i++) backupAllows(`c${i}`, 1, 1e9);
    expect(backupAllows('new', 1, 1e9)).toBe(false);
    expect(backupAllows('a', 1, 1e9 + 3_600_001)).toBe(true); // an hour later
  });
  it('a database that is down never opens the AI without a limit', async () => {
    globalThis.fetch = (async () => new Response('down', { status: 500 })) as typeof fetch;
    const answers = [];
    for (let i = 0; i < 7; i++) answers.push(await consumeQuota('a', 'tutor', 1));
    expect(answers).toEqual([true, true, true, true, true, false, false]);
  });
  it('the live site without the key has that limit too; a computer at home has none', async () => {
    env.supabaseServiceKey = '';
    for (let i = 0; i < 9; i++) expect(await consumeQuota('a', 'tutor', 1)).toBe(true);
    env.isProduction = true;
    const answers = [];
    for (let i = 0; i < 6; i++) answers.push(await consumeQuota('a', 'tutor', 1));
    expect(answers.at(-1)).toBe(false);
  });
});
