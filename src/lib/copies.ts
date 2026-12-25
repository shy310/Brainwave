import { knownAccount } from './account';
import { isConnectionError, isOffline } from './connection';

/**
 * Copies of what the student opened, kept on this device (IndexedDB), so it can be read again without
 * internet. The server is always asked first; a copy is only used when it can't be reached or is very
 * slow. Copies belong to one account and are deleted when signing out.
 */
const DB = 'bw-copies', STORE = 'copies';
/** A connection this slow might as well be none, if there's a copy to show. */
const SLOW_MS = 5_000;
/** Whole lectures, and videos and podcasts, kept: newest opened first. */
const MAX_KEPT: Record<string, { most: number; list: string }> = { lecture: { most: 40, list: 'recent' }, medium: { most: 40, list: 'recent:medium' } };

let opening: Promise<IDBDatabase> | null = null;
const open = () => (opening ??= new Promise<IDBDatabase>((resolve, reject) => {
  const req = indexedDB.open(DB, 1);
  req.onupgradeneeded = () => req.result.createObjectStore(STORE);
  req.onsuccess = () => { req.result.onversionchange = () => { req.result.close(); opening = null; }; resolve(req.result); };
  req.onerror = () => { opening = null; reject(req.error ?? new Error('IndexedDB failed')); };
}));
const run = async <T,>(mode: IDBTransactionMode, work: (s: IDBObjectStore) => IDBRequest<T>) => {
  const store = (await open()).transaction(STORE, mode).objectStore(STORE);
  return new Promise<T>((resolve, reject) => {
    const r = work(store);
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error ?? new Error('IndexedDB failed'));
  });
};
const available = () => typeof indexedDB !== 'undefined';

const read = async <T,>(user: string, name: string): Promise<T | undefined> => {
  if (!available()) return undefined;
  try { return await run('readonly', (s) => s.get(`${user}|${name}`)) as T | undefined; } catch { return undefined; }
};
const write = async (user: string, name: string, value: unknown) => {
  if (!available()) return;
  try {
    // Signed out while this was loading: keep nothing.
    if (knownAccount()?.id !== user) return;
    await run('readwrite', (s) => s.put(value, `${user}|${name}`));
    const kept = MAX_KEPT[name.split(':')[0]];
    if (!kept) return;
    const recent = [name, ...((await read<string[]>(user, kept.list)) ?? []).filter((n) => n !== name)];
    for (const old of recent.slice(kept.most)) await run('readwrite', (s) => s.delete(`${user}|${old}`));
    await run('readwrite', (s) => s.put(recent.slice(0, kept.most), `${user}|${kept.list}`));
  } catch (err) { console.warn('Could not keep a copy on this device', err); }
};

/** Load from the server and keep a copy; without a connection, give the copy (or the error, if there is none). */
export const withCopy = async <T,>(name: string, load: () => Promise<T>): Promise<T> => {
  const user = knownAccount()?.id;
  if (!user) return load();
  if (isOffline()) {
    const copy = await read<T>(user, name);
    if (copy !== undefined) return copy;
    throw new TypeError('Failed to fetch'); // the same as a request would give, without the wait
  }
  const fresh = load().then((value) => { void write(user, name, value); return value; });
  const answer = fresh.then((value) => ({ value }), (error: unknown) => ({ error }));
  const slow = new Promise<null>((resolve) => { setTimeout(() => resolve(null), SLOW_MS); });
  const first = await Promise.race([answer, slow]);
  if (first && 'value' in first) return first.value;
  if (first && !isConnectionError(first.error)) throw first.error;
  const copy = await read<T>(user, name);
  return copy !== undefined ? copy : fresh;
};

/** Which of these aren't on this device yet. */
export const missingCopies = async (names: string[]): Promise<string[]> => {
  const user = knownAccount()?.id;
  if (!user || !available()) return [];
  try {
    const have = new Set((await run('readonly', (s) => s.getAllKeys())).map(String));
    return names.filter((n) => !have.has(`${user}|${n}`));
  } catch { return []; }
};

/** Delete every copy (signing out, deleting the account). */
export const clearCopies = async () => {
  if (!available()) return;
  try { await run('readwrite', (s) => s.clear()); } catch { /* nothing was kept */ }
};
