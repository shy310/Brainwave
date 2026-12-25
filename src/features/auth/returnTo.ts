import { knownAccount } from '@/lib/account';
import { storage } from '@/lib/storage';
import { supabase } from '@/lib/supabase';
import { openToVisitors } from './visitor';

const RETURN_KEY = 'bw.returnTo';
/** Where to go after signing in (and onboarding): the page the visitor asked for. */
export const takeReturnTo = (): string => {
  try {
    const to = sessionStorage.getItem(RETURN_KEY);
    sessionStorage.removeItem(RETURN_KEY);
    return to && to.startsWith('/') && !to.startsWith('//') ? to : '/';
  } catch { return '/'; }
};
export const rememberReturnTo = (path: string) => {
  try { if (path !== '/' && path !== '/signin') sessionStorage.setItem(RETURN_KEY, path); } catch { /* ignore */ }
};

/** Pages anyone can open. */
const OPEN = /^\/(signin|privacy|parent$|delete-account|s\/|design)/;
/** A link from an email or from Google: it carries the session, so the address must stay as it is. */
const CARRIES_SESSION = /[?&#](code|access_token|refresh_token|token_hash|error|error_code)=/;

/** Does this device hold a session? "Don't know" counts as yes: then the server is asked, as always. */
const mayBeSignedIn = () => {
  if (!supabase) return Boolean(storage.get('bw.demoUser'));
  if (knownAccount()) return true;
  try { return Object.keys(localStorage).some((k) => /^sb-.*-auth-token/.test(k)); } catch { return true; }
};

/**
 * A new visitor starts at the sign-in page itself. Without this the app first downloads Home,
 * finds out there is nobody to show it to, and only then downloads the sign-in page: two waits
 * on slow internet instead of one. Runs before the router reads the address.
 */
export const startAtSignIn = () => {
  const { pathname, search, hash } = window.location;
  if (OPEN.test(pathname) || openToVisitors(pathname, search) || CARRIES_SESSION.test(search + hash) || mayBeSignedIn()) return;
  rememberReturnTo(pathname + search);
  window.history.replaceState(null, '', '/signin');
};
