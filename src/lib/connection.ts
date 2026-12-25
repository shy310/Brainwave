import { useSyncExternalStore } from 'react';

/** True for the errors browsers and Supabase give when the server can't be reached (as opposed to an answer that says no). */
export const isConnectionError = (err: unknown): boolean => {
  if (!err || typeof err !== 'object') return false;
  const { name = '', message = '' } = err as { name?: string; message?: string };
  return name === 'AuthRetryableFetchError'
    || /Failed to fetch|NetworkError when attempting|Load failed|fetch failed|network connection was lost|The Internet connection appears to be offline/i.test(message);
};

/** The device itself says it has no connection. (It can also say "online" on Wi-Fi that leads nowhere.) */
export const isOffline = () => typeof navigator !== 'undefined' && navigator.onLine === false;

const subscribe = (changed: () => void) => {
  window.addEventListener('online', changed);
  window.addEventListener('offline', changed);
  return () => { window.removeEventListener('online', changed); window.removeEventListener('offline', changed); };
};
export const useOffline = () => useSyncExternalStore(subscribe, isOffline, () => false);

/** The database doesn't have this table (yet): a migration that hasn't been run, not a failed request. */
export const isMissingTable = (error: { code?: string } | null | undefined): boolean => error?.code === '42P01' || error?.code === 'PGRST205';
/** The same for a function. */
export const isMissingFunction = (error: { code?: string } | null | undefined): boolean => error?.code === '42883' || error?.code === 'PGRST202';
