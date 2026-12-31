/**
 * A server that never answers must not leave somebody looking at a turning wheel: after a while it counts as
 * no connection, and the page offers to try again.
 */
export class NoAnswer extends TypeError {
  override name = 'NoAnswer';
  /** For the database library: don't ask three more times. */
  code = 'ABORT_ERR';
  // Reads like the browser's own message, so everything that knows a lost connection knows this one (connection.ts).
  constructor() { super('Failed to fetch: no answer in time'); }
}

/** fetch that gives up when no answer has begun after `ms`, and when its end is still not there `bodyMs` later (null: as long as it takes). */
export const patientFetch = async (input: RequestInfo | URL, init: RequestInit = {}, ms = 20_000, bodyMs: number | null = 60_000): Promise<Response> => {
  const stop = new AbortController(), given = init.signal;
  let late = false;
  const forward = () => stop.abort(given?.reason);
  if (given?.aborted) forward(); else given?.addEventListener('abort', forward, { once: true });
  const arm = (after: number) => setTimeout(() => { late = true; stop.abort(new NoAnswer()); }, after);
  const timer = arm(ms);
  try {
    const res = await fetch(input, { ...init, signal: stop.signal });
    if (bodyMs !== null) arm(bodyMs);
    return res;
  } catch (err) { throw late ? new NoAnswer() : err; } finally { clearTimeout(timer); }
};

/** For the database and the sign-in: reading is quick, sending a whole lecture on a bad connection isn't, and a recording takes as long as it takes. */
export const databaseFetch = (input: RequestInfo | URL, init: RequestInit = {}): Promise<Response> => {
  const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
  if (url.includes('/storage/v1/')) return fetch(input, init);
  return patientFetch(input, init, url.includes('/auth/v1/') || !init.method || init.method === 'GET' || init.method === 'HEAD' ? 20_000 : 45_000);
};

/** Wait for this, but not forever. */
export const within = <T,>(work: Promise<T>, ms: number): Promise<T> => {
  let timer: ReturnType<typeof setTimeout>;
  return Promise.race([work, new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new NoAnswer()), ms); })]).finally(() => clearTimeout(timer));
};
