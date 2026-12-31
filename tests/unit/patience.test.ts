import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { allRows } from '@/lib/allRows';
import { isConnectionError } from '@/lib/connection';
import { databaseFetch, NoAnswer, patientFetch, within } from '@/lib/patience';

const real = globalThis.fetch;
/** A server that takes the request and says nothing, until somebody gives up. */
const silent = vi.fn((_url: unknown, init?: RequestInit) => new Promise<Response>((_, reject) => { init?.signal?.addEventListener('abort', () => reject(init.signal!.reason)); }));
beforeEach(() => { vi.useFakeTimers(); silent.mockClear(); globalThis.fetch = silent as unknown as typeof fetch; });
afterEach(() => { vi.useRealTimers(); globalThis.fetch = real; });
const caught = (p: Promise<unknown>) => p.then(() => null, (err: unknown) => err);

it('gives up on a server that never answers, and that counts as no connection', async () => {
  const err = caught(patientFetch('https://x.test', {}, 1_000));
  await vi.advanceTimersByTimeAsync(1_001);
  expect(await err).toBeInstanceOf(NoAnswer);
  expect(isConnectionError(await err)).toBe(true);
});
it('leaving the page is not the same as no answer', async () => {
  const leave = new AbortController(), err = caught(patientFetch('https://x.test', { signal: leave.signal }, 1_000));
  leave.abort();
  expect(await err).not.toBeInstanceOf(NoAnswer);
  expect((await err as Error).name).toBe('AbortError');
});
it('an answer in time is just the answer', async () => {
  globalThis.fetch = (async () => new Response('yes')) as typeof fetch;
  expect(await (await patientFetch('https://x.test', {}, 1_000)).text()).toBe('yes');
});
it('a recording may take as long as it takes; a read of the database may not', async () => {
  void caught(databaseFetch('https://x.test/storage/v1/object/a', { method: 'POST' }));
  expect(silent.mock.calls[0][1]?.signal).toBeUndefined();
  const err = caught(databaseFetch('https://x.test/rest/v1/lectures'));
  await vi.advanceTimersByTimeAsync(20_001);
  expect(await err).toBeInstanceOf(NoAnswer);
});
it('waits for a piece of work, but not forever', async () => {
  expect(await within(Promise.resolve(7), 100)).toBe(7);
  const err = caught(within(new Promise(() => {}), 100));
  await vi.advanceTimersByTimeAsync(101);
  expect(await err).toBeInstanceOf(NoAnswer);
});

it('gets every row, also past the thousand that come at once', async () => {
  const all = Array.from({ length: 2_345 }, (_, i) => i), asked: [number, number][] = [];
  const answer = await allRows<number>(async (from, to) => { asked.push([from, to]); return { data: all.slice(from, to + 1), error: null }; });
  expect(answer.data).toEqual(all);
  expect(asked).toEqual([[0, 999], [1000, 1999], [2000, 2999]]);
});
it('one failed portion fails it all, so a part never looks like everything', async () => {
  const answer = await allRows<number>(async (from) => (from ? { data: null, error: { message: 'gone' } } : { data: Array(1_000).fill(1), error: null }));
  expect(answer).toEqual({ data: null, error: { message: 'gone' } });
});
