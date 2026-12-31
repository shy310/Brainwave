import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { supabase, isDemo } from '@/lib/supabase';
import { unsubscribePush } from '@/features/schedule/webPush';
import { storage } from '@/lib/storage';
import { isNativeApp, publicUrl } from '@/lib/platform';
import { setAiContext } from '@/lib/api';
import { isConnectionError, isOffline } from '@/lib/connection';
import { useI18n } from '@/i18n';
import { pasteDraft } from '@/features/lectures/pasteDraft';
import { knownAccount, rememberAccount } from '@/lib/account';
import { leaveDevice, welcomeBack } from '@/lib/wipe';
import { forgetChats } from '@/features/tutor/chats';
import { flush } from '@/lib/outbox';
import { profileRepo } from './profileRepo';
import { setVisitor } from './visitor';
import { ageRepo } from './ageRepo';
import { recovery } from './recovery';
import { AGE_NEWS, postApi } from '@/lib/api';
import { ageForSignUp, GROWN, type MyAge } from '@shared/age';
import type { Profile, ProfileUpdate } from '@shared/profile';
import type { Locale } from '@shared/locales';

interface AuthUser { id: string; email: string | null }

interface AuthState {
  user: AuthUser | null;
  profile: Profile | null;
  loading: boolean;
  /** The server couldn't be reached, and this device doesn't know the student yet: ask to try again. */
  unreachable: boolean;
  retry: () => void;
  demo: boolean;
  /** What we know about the student's age. null: not known yet, on a bad connection. */
  age: MyAge | null;
  /** A child under 13: no sharing, no groups, and the name stays. */
  child: boolean;
  /** Ask again, for example whether a parent has said yes. Throws without an answer. */
  refreshAge: () => Promise<void>;
  setAge: (age: MyAge) => void;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, birth: string, parent: string) => Promise<{ needsConfirmation: boolean; /** The parent of a child has been written to. */ asked?: boolean }>;
  signInWithGoogle: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  startDemo: () => void;
  signOut: () => Promise<void>;
  updateProfile: (patch: ProfileUpdate) => Promise<void>;
}

const Ctx = createContext<AuthState | null>(null);

/**
 * Supabase doesn't reveal that an email is taken: "sign up" with an existing
 * email looks successful but returns a user with no identities and sends no
 * email. Detect that, so the student is told to sign in instead of waiting
 * for an email that never comes.
 */
export const alreadyRegistered = (user: { identities?: unknown[] | null } | null | undefined) =>
  !!user && Array.isArray(user.identities) && user.identities.length === 0;
const DEMO_USER_KEY = 'bw.demoUser';
/** Signing out goes on without an answer after this long. */
const soon = <T,>(work: Promise<T>): Promise<T | undefined> => Promise.race([work.catch(() => undefined), new Promise<undefined>((resolve) => { setTimeout(resolve, 4_000); })]);
/** How long the start of the app waits for the server: short for a student this device knows. */
const KNOWN_WAIT_MS = 1_500, UNKNOWN_WAIT_MS = 10_000;

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const { locale, setLocale } = useI18n();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [age, setAgeState] = useState<MyAge | null>(null);
  const [loading, setLoading] = useState(true);
  const [unreachable, setUnreachable] = useState(false);
  const [attempt, setAttempt] = useState(0);

  /** Whose profile is wanted now, so a slow answer for someone who signed out isn't used. */
  const current = useRef<string | null>(null);
  const loadProfile = useCallback(async (u: AuthUser | null) => {
    const same = current.current !== null && current.current === u?.id;
    current.current = u?.id ?? null;
    if (!u) { setProfile(null); setAgeState(null); return; }
    if (supabase) welcomeBack(u.id);
    const known = supabase ? knownAccount() : null;
    /** Kept on this device, so it's also known without a connection. */
    const fetchAge = async () => {
      const a = supabase ? await ageRepo.get() : GROWN;
      if (current.current !== u.id) return;
      setAgeState(a);
      if (supabase) ageRepo.remember(u.id, a);
    };
    setAgeState((a) => (!supabase ? GROWN : same && a ? a : ageRepo.known(u.id)));
    const fetchProfile = async () => {
      try {
        // For a new student both are needed: without the age the app doesn't know what to show.
        const [p] = await Promise.all([profileRepo.get(u.id), known?.id === u.id ? null : fetchAge()]);
        if (current.current !== u.id) return;
        setProfile(p);
        setUnreachable(false);
        if (p?.onboarded) setLocale(p.locale);
        if (supabase && p?.onboarded) { rememberAccount({ ...u, profile: p }); void flush(); }
      } catch (err) {
        // Not knowing the profile is not the same as having none: a student must never be sent
        // back to the first-time questions (which would overwrite their settings).
        console.error('Could not load profile', err);
        if (current.current === u.id && knownAccount()?.id !== u.id) setUnreachable(true);
      }
    };
    // A student this device knows gets in at once; what changed elsewhere follows when it arrives.
    if (known?.id === u.id) {
      setProfile((p) => (p?.id === u.id ? p : known.profile));
      setLocale(known.profile.locale); // it may have been picked without a connection
      setUnreachable(false);
      void fetchProfile();
      void fetchAge().catch((err) => console.error('Could not load the age', err));
    } else await fetchProfile();
  }, [setLocale]);

  useEffect(() => {
    let active = true;
    if (!supabase) {
      const id = storage.get(DEMO_USER_KEY);
      const u = id ? { id, email: null } : null;
      setUser(u);
      loadProfile(u).finally(() => active && setLoading(false));
      return () => { active = false; };
    }
    setUnreachable(false);
    const known = knownAccount();
    // No answer about the sign-in (it ran out, and renewing it needs a connection). It's still a sign-in.
    const withoutAnswer = () => {
      if (!active) return;
      if (known) { setUser({ id: known.id, email: known.email }); setProfile(known.profile); setLocale(known.profile.locale); } else setUnreachable(true);
      setLoading(false);
    };
    const waited = setTimeout(withoutAnswer, known ? (isOffline() ? 0 : KNOWN_WAIT_MS) : UNKNOWN_WAIT_MS);
    supabase.auth.getSession().then(async ({ data, error }) => {
      clearTimeout(waited);
      const u = data.session ? { id: data.session.user.id, email: data.session.user.email ?? null } : null;
      if (!active) return;
      if (!u && error && isConnectionError(error)) { withoutAnswer(); return; }
      if (u) setUnreachable(false);
      setUser((prev) => (prev?.id === u?.id ? prev : u));
      await loadProfile(u);
      if (active) setLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session ? { id: session.user.id, email: session.user.email ?? null } : null;
      if (!u && _event !== 'SIGNED_OUT') return; // no answer yet, or no connection (handled above)
      if (_event === 'PASSWORD_RECOVERY') recovery.start();
      setUser(prev => (prev?.id === u?.id ? prev : u));
      if (_event === 'SIGNED_IN' || _event === 'PASSWORD_RECOVERY' || _event === 'SIGNED_OUT' || _event === 'TOKEN_REFRESHED') loadProfile(u);
    });
    return () => { active = false; clearTimeout(waited); sub.subscription.unsubscribe(); };
  }, [loadProfile, attempt, setLocale]);

  const refreshAge = useCallback(async () => {
    const id = current.current;
    if (!supabase || !id) return;
    const a = await ageRepo.get();
    if (current.current !== id) return;
    setAgeState(a);
    ageRepo.remember(id, a);
  }, []);
  const setAge = useCallback((a: MyAge) => { setAgeState(a); if (supabase && current.current) ageRepo.remember(current.current, a); }, []);
  // The server said no because of the age: this page was open since before a parent's yes was needed.
  useEffect(() => {
    const ask = () => void refreshAge().catch(() => {});
    window.addEventListener(AGE_NEWS, ask);
    return () => window.removeEventListener(AGE_NEWS, ask);
  }, [refreshAge]);

  const retry = useCallback(() => { setLoading(true); setAttempt((n) => n + 1); }, []);
  // The connection came back: try again without being asked.
  useEffect(() => {
    if (!unreachable) return;
    window.addEventListener('online', retry);
    return () => window.removeEventListener('online', retry);
  }, [unreachable, retry]);

  // Keep the AI context (language + level) in sync with the profile.
  useEffect(() => {
    if (profile) setAiContext({ locale: profile.notes_language ?? profile.locale, grade: profile.grade });
  }, [profile]);

  // Said while rendering: the pages below ask for it in their first effects.
  setVisitor(!loading && !user);

  const value = useMemo<AuthState>(() => ({
    user, profile, loading, unreachable, retry, demo: isDemo, age, child: Boolean(age?.child), refreshAge, setAge,
    async signIn(email, password) {
      if (!supabase) return;
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
    },
    async signUp(email, password, birth, parent) {
      if (!supabase) return { needsConfirmation: false };
      const { data, error } = await supabase.auth.signUp({
        email, password, options: { emailRedirectTo: publicUrl('/'), data: ageForSignUp(birth, parent) },
      });
      if (error) throw error;
      if (alreadyRegistered(data.user)) throw new Error('User already registered');
      // A child can't be signed in before they confirm their own address, but the parent can already be asked. When this fails, the app asks after signing in.
      if (parent && !data.session && data.user) {
        const { mailed } = await postApi<{ mailed: boolean }>('/api/account/ask-parent', { user: data.user.id, locale }).catch(() => ({ mailed: false }));
        return { needsConfirmation: true, asked: mailed };
      }
      return { needsConfirmation: !data.session };
    },
    async signInWithGoogle() {
      if (!supabase) return;
      if (isNativeApp()) { await (await import('@/app/androidApp')).googleSignIn(); return; }
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google', options: { redirectTo: `${window.location.origin}/` },
      });
      if (error) throw error;
    },
    async resetPassword(email) {
      if (!supabase) return;
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: publicUrl('/settings') });
      if (error) throw error;
    },
    startDemo() {
      const id = storage.get(DEMO_USER_KEY) ?? `demo-${crypto.randomUUID?.() ?? Date.now()}`;
      storage.set(DEMO_USER_KEY, id);
      const u = { id, email: null };
      setUser(u);
      loadProfile(u);
    },
    async signOut() {
      if (!supabase) {
        forgetChats();
        pasteDraft.set('');
        storage.remove('bw.examTicks');
        storage.remove('bw.likes');
        storage.remove(DEMO_USER_KEY);
      } else {
        recovery.end();
        // This device shouldn't keep getting this student's reminders. What isn't sent yet gets a moment, and stays for next time if that isn't enough.
        await soon(unsubscribePush());
        await soon(flush());
        await soon(import('@/features/essay/plans').then((m) => m.essays.leave()));
        forgetChats();
        await leaveDevice(user?.id ?? knownAccount()?.id ?? null);
        // Without an answer from the server the sign-in would stay on this device, and a reload would open the account again.
        const { error } = await soon(supabase.auth.signOut()) ?? { error: true };
        if (error) await soon(supabase.auth.signOut({ scope: 'local' }));
      }
      setUser(null);
      setProfile(null);
    },
    async updateProfile(patch) {
      if (!user) return;
      const known = supabase && profile?.onboarded && knownAccount()?.id === user.id;
      const use = (p: Profile, locale?: Locale) => {
        setProfile(p);
        if (supabase && p.onboarded) rememberAccount({ ...user, profile: p });
        if (locale) setLocale(locale);
      };
      if (!known) { use(await profileRepo.update(user.id, patch), patch.locale); return; }
      // Shown right away, also on a slow connection; taken back when the server says no.
      use({ ...profile, ...patch }, patch.locale);
      try { await profileRepo.change(user.id, patch); } catch (err) { use(profile, patch.locale && profile.locale); throw err; }
    },
  }), [user, profile, age, loading, unreachable, retry, refreshAge, setAge, loadProfile, locale, setLocale]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
