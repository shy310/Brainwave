import { useSyncExternalStore } from 'react';

/**
 * AI work that keeps going while the student moves around the app (a YouTube
 * lecture being read, notes being written…). It lives outside any page, so
 * leaving the page doesn't stop it; a chip in the corner lists it until it's seen.
 * A reload still stops it, as any request in the browser.
 */
export type JobKind = 'youtube' | 'notes' | 'quiz' | 'cards' | 'video' | 'podcast';

export interface Job {
  key: string;
  kind: JobKind;
  title: string;
  /** Where to see the result (or the work in progress). */
  href: string;
  state: 'running' | 'done' | 'error';
  error?: string;
  startedAt: number;
}

let jobs: Job[] = [];
const running = new Map<string, Promise<unknown>>();
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const put = (job: Job) => { jobs = [job, ...jobs.filter((j) => j.key !== job.key)].slice(0, 8); emit(); };

/**
 * Run `work` as a job. The same key while it's still running returns the same
 * promise (so opening the page again doesn't start the work twice).
 * `hrefOf` can point the finished job somewhere new (the lecture just made).
 */
export const runJob = <T>(key: string, meta: Pick<Job, 'kind' | 'title' | 'href'>, work: () => Promise<T>, hrefOf?: (result: T) => string): Promise<T> => {
  const busy = running.get(key);
  if (busy) return busy as Promise<T>;
  put({ key, ...meta, state: 'running', startedAt: Date.now() });
  const mine = owner;
  const p = work().then(
    (result) => { if (mine === owner) put({ ...current(key, meta), state: 'done', href: hrefOf?.(result) ?? meta.href }); return result; },
    (err: unknown) => { if (mine === owner) put({ ...current(key, meta), state: 'error', error: err instanceof Error ? err.message : String(err) }); throw err; },
  ).finally(() => { if (running.get(key) === p) running.delete(key); });
  running.set(key, p);
  return p;
};

const current = (key: string, meta: Pick<Job, 'kind' | 'title' | 'href'>): Job =>
  jobs.find((j) => j.key === key) ?? { key, ...meta, state: 'running', startedAt: Date.now() };

/** Forget a finished job (it was opened or dismissed). */
export const dismissJob = (key: string) => { jobs = jobs.filter((j) => j.key !== key || j.state === 'running'); emit(); };

/** Signing out: the list belongs to whoever started them. Work on its way ends without a word. */
let owner = 0;
export const forgetJobs = () => { owner++; jobs = []; running.clear(); emit(); };

const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export const useJobs = () => useSyncExternalStore(subscribe, () => jobs, () => jobs);
