import { env } from './env.js';

/** The database with the server's own key. New-style keys (sb_secret_…) are not JWTs and go only in `apikey`. */
export const serviceHeaders = () => {
  const key = env.supabaseServiceKey;
  return { apikey: key, 'Content-Type': 'application/json', ...(key.startsWith('sb_') ? {} : { Authorization: `Bearer ${key}` }) };
};
export const service = (path: string, init: RequestInit = {}) =>
  fetch(`${env.supabaseUrl}${path}`, { signal: AbortSignal.timeout(15_000), ...init, headers: { ...serviceHeaders(), ...(init.headers as Record<string, string> | undefined) } });

/** Call one of the database's functions; anything but an answer is an error. */
export const serviceRpc = async <T,>(fn: string, args: Record<string, unknown> = {}): Promise<T> => {
  const res = await service(`/rest/v1/rpc/${fn}`, { method: 'POST', body: JSON.stringify(args) });
  if (!res.ok) throw new Error(`${fn} failed: ${res.status} ${await res.text().catch(() => '')}`);
  const text = await res.text(); // a function that returns nothing answers with an empty page
  return (text ? JSON.parse(text) : null) as T;
};
