import { useSyncExternalStore } from 'react';

/**
 * Somebody came from the "forgot password" email. The link signs them in, so without this they would land in
 * the app and still not know a password. Until they chose one (or said no), the app shows that page first.
 */
const KEY = 'bw.newPassword';
/** What an address from one of our emails says. Pure, for tests. */
export const readLink = (address: string): 'recovery' | 'bad' | null => {
  const p = new URLSearchParams(address.replace(/^[?#]/, '').replace(/[?#]/g, '&'));
  if (p.get('error_code') === 'otp_expired') return 'bad';
  return p.get('type') === 'recovery' && p.has('access_token') ? 'recovery' : null;
};

const kept = () => { try { return sessionStorage.getItem(KEY) === '1'; } catch { return false; } };
// Read as the app starts: the sign-in library takes these things out of the address, maybe before the first page is there.
const link = typeof window === 'undefined' ? null : readLink(window.location.search + window.location.hash);
let on = link === 'recovery' || (typeof window !== 'undefined' && kept());
let bad = link === 'bad';
const listeners = new Set<() => void>();

export const recovery = {
  start() { on = true; try { sessionStorage.setItem(KEY, '1'); } catch { /* until the page is closed */ } listeners.forEach((l) => l()); },
  end() { on = false; try { sessionStorage.removeItem(KEY); } catch { /* ignore */ } listeners.forEach((l) => l()); },
  /** The link was used before or is too old. Said once. */
  takeBad: () => { const was = bad; bad = false; return was; },
};
if (link === 'recovery') recovery.start();
export const useRecovery = () => useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, () => on, () => false);
