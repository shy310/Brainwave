// What only the Android app does: Google sign-in in the phone's own browser, and the back button.
// Loaded only inside the app, so the website doesn't download it.
import { App } from '@capacitor/app';
import { Browser } from '@capacitor/browser';
import { createClient } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import { storage } from '@/lib/storage';

/** Where Google sends the student back to: opens the app (AndroidManifest.xml). Must be in Supabase's redirect URLs. */
export const RETURN_URL = 'com.brainwave.app://signin';
/** Set while a sign-in is on its way, so an old or foreign link does nothing. */
const STARTED = 'bw.googleSignIn';

/**
 * Google refuses to sign people in inside an app's web view, so the page opens in the phone's browser.
 * The answer comes back as a one-time code that only works together with a secret kept in this app (PKCE):
 * another app that catches the link can't use it. Emails keep the normal flow, because they may be
 * opened on another device, which is why this is a client of its own.
 */
const google = () => createClient(import.meta.env.VITE_SUPABASE_URL!, import.meta.env.VITE_SUPABASE_ANON_KEY!, {
  auth: { flowType: 'pkce', storageKey: 'bw-google', autoRefreshToken: false, detectSessionInUrl: false },
});
let client: ReturnType<typeof google> | null = null;
let waiting: { done: () => void; fail: (err: unknown) => void } | null = null;

/** Resolves when the student is signed in or closed the browser; rejects when it failed. */
export const googleSignIn = async () => {
  client ??= google();
  const { data, error } = await client.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: RETURN_URL, skipBrowserRedirect: true } });
  if (error) throw error;
  storage.set(STARTED, '1');
  const answer = new Promise<void>((done, fail) => { waiting = { done, fail }; });
  await Browser.open({ url: data.url! });
  await answer;
};

/** The link that brought the student back. */
const finish = async (link: string) => {
  if (!link.startsWith(RETURN_URL) || !storage.get(STARTED)) return;
  storage.remove(STARTED);
  const { done, fail } = waiting ?? { done: () => {}, fail: (err: unknown) => console.error('Google sign-in failed', err) };
  waiting = null;
  try {
    const url = new URL(link);
    const answer = new URLSearchParams(`${url.search.slice(1)}&${url.hash.slice(1)}`);
    if (answer.get('error') === 'access_denied') { done(); return; } // changed their mind
    const code = answer.get('code');
    if (!code) throw new Error(answer.get('error_description') ?? 'No code in the answer');
    client ??= google();
    const { data, error } = await client.auth.exchangeCodeForSession(code);
    if (error) throw error;
    const { access_token, refresh_token } = data.session;
    const signedIn = await supabase!.auth.setSession({ access_token, refresh_token });
    // The app's own client holds the sign-in now; a second copy would only grow old.
    storage.remove('bw-google');
    if (signedIn.error) throw signedIn.error;
    done();
  } catch (err) {
    fail(err);
  } finally {
    void Browser.close().catch(() => {});
  }
};

/** Close what lies on top of the page, as Escape does. False when there was nothing to close. */
const closeTop = async () => {
  const top = [...document.querySelectorAll<HTMLElement>('dialog[open], [role="dialog"]')].at(-1);
  if (!top) return false;
  if (top instanceof HTMLDialogElement) {
    // A dialog that must be answered stays, and the page behind it too.
    if (top.dispatchEvent(new Event('cancel', { cancelable: true }))) top.close();
    return true;
  }
  top.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
  await new Promise((r) => setTimeout(r, 60));
  return !top.isConnected;
};

export const startAndroidApp = async () => {
  await App.addListener('backButton', ({ canGoBack }) => {
    void closeTop().then((closed) => {
      if (closed) return;
      if (canGoBack) window.history.back(); else void App.minimizeApp(); // recording and playing carry on
    });
  });
  if (!supabase) return;
  await App.addListener('appUrlOpen', ({ url }) => { void finish(url); });
  // Closed without an answer. Coming back with one also closes the browser, so give the answer a moment.
  await Browser.addListener('browserFinished', () => {
    const mine = waiting;
    setTimeout(() => { if (mine && waiting === mine) { waiting = null; mine.done(); } }, 1000);
  });
  // Android may have closed the app while the browser was open: the link then started it.
  const launch = await App.getLaunchUrl();
  if (launch?.url) await finish(launch.url);
};
