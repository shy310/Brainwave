import { lazy, Suspense, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { HUES, type Hue } from '@/ui/tools';
import { useLocation } from 'react-router';
import { ArrowDown, Hand, Mic } from '@/ui/icons';
import { useAuth } from './AuthProvider';
import { useI18n, useT } from '@/i18n';
import { cn } from '@/lib/cn';
import { Button } from '@/ui/Button';
import { Field, Input } from '@/ui/Field';
import { Alert } from '@/ui/Alert';
import { Logo } from '@/ui/Logo';
import { LanguageToggle } from '@/app/LanguageToggle';
import { SUBJECTS } from '@shared/subjects';
import { SubjectArt } from '@/features/learn/SubjectArt';
import { SUBJECT_META } from '@/features/learn/subjects';
import { HostFace } from '@/features/podcasts/HostFace';
import { BirthDate, birthOf, NO_BIRTH, ParentEmail } from './BirthDate';
import { AGE_TEXTS } from './ageTexts';
import { saidBirth } from './saidBirth';
import { isEmail, isUnder13 } from '@shared/age';
import { LandingHero } from './LandingHero';
import { TRY_TEXTS } from './tryTexts';
import { PASSWORD_TEXTS } from './passwordTexts';
import { recovery } from './recovery';
import { isConnectionError } from '@/lib/connection';

/** Below the first screen, so its pictures don't hold the first screen up. */
const TryNow = lazy(() => import('./TryNow'));

/** Ask Supabase whether Google sign-in is switched on, so the button only shows when it works. */
const useGoogleEnabled = () => {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    const url = import.meta.env.VITE_SUPABASE_URL;
    const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
    if (!url || !key) return;
    let alive = true;
    fetch(`${url}/auth/v1/settings`, { headers: { apikey: key } })
      .then(r => (r.ok ? r.json() : null))
      .then((s: { external?: { google?: boolean } } | null) => { if (alive) setEnabled(Boolean(s?.external?.google)); })
      .catch(() => {});
    return () => { alive = false; };
  }, []);
  return enabled;
};

const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
    <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.6 3.8-5.5 3.8-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.2 14.6 2.2 12 2.2 6.6 2.2 2.2 6.6 2.2 12s4.4 9.8 9.8 9.8c5.7 0 9.4-4 9.4-9.6 0-.6-.1-1.1-.2-1.6H12z" />
  </svg>
);

export default function SignInPage() {
  const { t, locale } = useI18n();
  const tx = TRY_TEXTS[locale];
  const auth = useAuth();
  const googleEnabled = useGoogleEnabled();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  // A new account starts with the date of birth; what comes next depends on it, and it isn't asked twice.
  const ax = AGE_TEXTS[locale];
  const [birth, setBirth] = useState(NO_BIRTH);
  const [born, setBorn] = useState(saidBirth.get);
  const [parent, setParent] = useState('');
  const [wrong, setWrong] = useState(false);
  const asking = mode === 'signup' && !born, child = mode === 'signup' && born !== null && isUnder13(born);
  const [busy, setBusy] = useState(false);
  const px = PASSWORD_TEXTS[locale];
  const [error, setError] = useState<string | null>(() => (recovery.takeBad() ? px.badLink : null));
  /** What is wrong with the two fields, said under them. */
  const [bad, setBad] = useState<{ email?: string; password?: string }>({});
  // After deleting an account, say it worked.
  const [notice, setNotice] = useState<string | null>(() => {
    try {
      if (!sessionStorage.getItem('bw.accountDeleted')) return null;
      sessionStorage.removeItem('bw.accountDeleted');
      return t.account.deleted;
    } catch { return null; }
  });

  const friendly = (err: unknown) => {
    const { code = '' } = (err ?? {}) as { code?: string };
    if (isConnectionError(err)) return t.errors.offline;
    if (code === 'email_not_confirmed') return px.notConfirmed;
    if (/rate_limit/.test(code)) return px.tooOften;
    if (code === 'weak_password') return px.weak;
    if (code === 'email_address_invalid') return px.emailCheck;
    const msg = (err as { message?: string })?.message?.toLowerCase() ?? '';
    if (msg.includes('invalid login')) return t.auth.errors.invalid;
    if (msg.includes('already registered') || msg.includes('already exists')) return t.auth.errors.emailTaken;
    if (msg.includes('password')) return t.auth.errors.weakPassword;
    return t.auth.errors.generic;
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null); setNotice(null);
    if (asking) {
      const day = birthOf(birth);
      setWrong(!day);
      if (day) { saidBirth.set(day); setBorn(day); }
      return;
    }
    const no = {
      email: isEmail(email) ? undefined : email.trim() ? px.emailCheck : px.emailFirst,
      password: !password ? px.passwordFirst : mode !== 'signup' ? undefined : !password.trim() ? px.notSpaces : password.length < 8 ? t.auth.errors.weakPassword : undefined,
    };
    setBad(no);
    if (no.email || no.password) { panel.current?.querySelector<HTMLElement>(`input[type="${no.email ? 'email' : 'password'}"]`)?.focus(); return; }
    if (child && !isEmail(parent)) { setWrong(true); return; }
    if (child && parent.trim().toLowerCase() === email.trim().toLowerCase()) { setError(ax.own); return; }
    setWrong(false);
    setBusy(true);
    try {
      if (mode === 'signin') await auth.signIn(email.trim(), password);
      else {
        const { needsConfirmation, asked } = await auth.signUp(email.trim(), password, born!, parent.trim());
        saidBirth.clear(); setBorn(null); setBirth(NO_BIRTH); setParent('');
        if (needsConfirmation) { setNotice(asked ? `${t.auth.checkEmail} ${ax.asked}` : t.auth.checkEmail); setMode('signin'); }
      }
    } catch (err) {
      const message = friendly(err);
      setError(message);
      // The email already has an account: switch to signing in, keeping what was typed.
      if (message === t.auth.errors.emailTaken) setMode('signin');
    } finally { setBusy(false); }
  };

  const forgot = async () => {
    setError(null); setNotice(null);
    const no = isEmail(email) ? undefined : email.trim() ? px.emailCheck : px.emailFirst;
    setBad({ email: no });
    if (no) { panel.current?.querySelector<HTMLElement>('input[type="email"]')?.focus(); return; }
    try { await auth.resetPassword(email.trim()); setNotice(t.auth.resetSent); } catch (err) { setError(friendly(err)); }
  };

  const panel = useRef<HTMLDivElement>(null);
  // "Create an account" / "Sign in" in the hero open the form in that mode.
  const goTo = (m: 'signin' | 'signup') => {
    setMode(m);
    setError(null); setBad({});
    panel.current?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
    window.setTimeout(() => panel.current?.querySelector<HTMLElement>('input, button')?.focus({ preventScroll: true }), 450);
  };

  // From something they tried: straight to the form, or to more to try.
  const { hash } = useLocation();
  useEffect(() => {
    if (hash === '#start') setMode('signup');
    if (hash === '#start' || hash === '#try') document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'instant', block: 'start' });
  }, [hash]);

  return (
    <div className="min-h-dvh bg-ground">
      {/* What the app is for, and what comes out of it, before anything has to be scrolled. */}
      <div>
        <div className="mx-auto max-w-6xl px-4 pt-5 sm:px-6">
          <header className="flex items-center gap-3">
            <Logo />
            <span className="flex-1" />
            <LanguageToggle />
            {!auth.demo && <button type="button" onClick={() => goTo('signin')} className="hidden h-11 rounded-xl px-4 bg-surface font-semibold hover:bg-surface-2 sm:block">{t.landing.signIn}</button>}
          </header>
          <main className="grid grid-cols-1 items-center gap-2 pb-10 pt-6 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:pb-14 lg:pt-4">
            <div>
              <h1 className="max-w-[14ch] text-[2.6rem] font-extrabold leading-[1.02] tracking-tight sm:text-6xl">{t.landing.title}</h1>
              <p className="mt-5 max-w-[46ch] text-lg leading-relaxed text-muted sm:text-xl">{t.landing.body}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                {auth.demo ? (
                  <Button size="xl" onClick={auth.startDemo}>{t.auth.demoStart}</Button>
                ) : (
                  <>
                    <Button size="xl" onClick={() => goTo('signup')}>{t.landing.start}</Button>
                    <Button size="xl" variant="secondary" className="bg-surface" onClick={() => goTo('signin')}>{t.landing.haveAccount}</Button>
                  </>
                )}
              </div>
              <button type="button" onClick={() => document.getElementById('try')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })}
                className="mt-3 inline-flex min-h-11 items-center gap-2 font-semibold text-link underline decoration-current/40 underline-offset-4 hover:decoration-current">{tx.jump}<ArrowDown className="size-4" aria-hidden="true" /></button>
              {auth.demo && <p className="mt-4 max-w-[46ch] text-sm text-muted">{t.auth.demoBody}</p>}
            </div>
            <div><LandingHero /></div>
          </main>
        </div>
      </div>

      {/* The rest lies on the white sheet, like every page of the app. */}
      <div className="mx-auto max-w-[80rem] rounded-[1.75rem] bg-surface sm:rounded-[2.5rem] xl:w-[calc(100%-3rem)]">
      <div className="mx-auto max-w-6xl space-y-20 px-4 py-12 sm:space-y-24 sm:px-6 sm:py-20">
        <section id="try" aria-labelledby="try-title" className="scroll-mt-6 space-y-6">
          <div>
            <h2 id="try-title" className="text-[2rem] font-extrabold leading-[1.08] tracking-tight sm:text-[2.6rem]">{tx.title}</h2>
            <p className="mt-3 text-lg text-muted">{tx.body}</p>
          </div>
          <Suspense fallback={<div className="min-h-[46rem] lg:min-h-[34rem]" />}><TryNow /></Suspense>
        </section>
        <HowItWorks />
        <Showcase />
        <Subjects />
        <Languages />

        {/* Start: the form to sign in or make an account. */}
        <section id="start" aria-labelledby="start-title" className="scroll-mt-6 rounded-[1.75rem] bg-brand-600 p-4 text-white sm:rounded-[2.25rem] sm:p-10">
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-2 lg:gap-14">
            <div>
              <div>
                <h2 id="start-title" className="text-[2rem] font-extrabold leading-[1.08] tracking-tight sm:text-[2.6rem]">{t.landing.join.title}</h2>
                <p className="mt-2 max-w-md text-lg text-white">{t.landing.join.body}</p>
              </div>
            </div>
            <div ref={panel}>
              <div className="w-full rounded-[1.5rem] bg-surface p-5 text-fg sm:p-7">
                {auth.demo ? (
                  <div className="space-y-4">
                    {notice && <Alert tone="success">{notice}</Alert>}
                    <h2 className="text-xl font-extrabold tracking-tight">{t.auth.demoTitle}</h2>
                    <p className="text-muted">{t.auth.demoBody}</p>
                    <Button block size="lg" onClick={auth.startDemo}>{t.onboarding.finish}</Button>
                  </div>
                ) : (
                  <form onSubmit={submit} className="space-y-4" noValidate>
                    <h2 className="text-xl font-extrabold tracking-tight">{mode === 'signin' ? t.auth.signInTitle : t.auth.signUpTitle}</h2>
                    {googleEnabled && !asking && (
                      <>
                        <Button variant="secondary" block icon={<GoogleIcon />} onClick={() => auth.signInWithGoogle().catch(err => setError(friendly(err)))}>
                          {t.auth.google}
                        </Button>
                        <div className="flex items-center gap-3 text-sm text-muted">
                          <span className="h-px flex-1 bg-line" />{t.common.or}<span className="h-px flex-1 bg-line" />
                        </div>
                      </>
                    )}
                    {error && <Alert tone="error">{error}</Alert>}
                    {notice && <Alert tone="success">{notice}</Alert>}
                    {asking && <BirthDate value={birth} onChange={setBirth} wrong={wrong} />}
                    {!asking && <>
                    <Field label={t.auth.email} error={bad.email}>
                      {(id, d) => <Input id={id} aria-describedby={d} aria-invalid={Boolean(bad.email)} type="email" autoComplete="email" required dir="ltr" value={email} onChange={e => { setEmail(e.target.value); setBad(b => ({ ...b, email: undefined })); }} />}
                    </Field>
                    <Field label={t.auth.password} hint={mode === 'signup' ? t.auth.passwordHint : undefined} error={bad.password}>
                      {(id, d) => <Input id={id} aria-describedby={d} aria-invalid={Boolean(bad.password)} type="password" required dir="ltr" minLength={mode === 'signup' ? 8 : undefined}
                        autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} value={password} onChange={e => { setPassword(e.target.value); setBad(b => ({ ...b, password: undefined })); }} />}
                    </Field>
                    {child && <div className="space-y-2 border-t-[1.5px] border-line pt-4"><p className="text-[0.9375rem] text-muted">{ax.parentBody}</p><ParentEmail value={parent} onChange={setParent} wrong={wrong} /></div>}
                    </>}
                    {mode === 'signin' && (
                      <button type="button" onClick={forgot} className="min-h-11 text-sm font-medium text-link hover:underline ">{t.auth.forgot}</button>
                    )}
                    <Button type="submit" block size="lg" loading={busy}>{mode === 'signin' ? t.auth.signIn : asking ? t.common.continue : t.auth.signUp}</Button>
                    <p className="text-center text-sm text-muted">
                      {mode === 'signin' ? t.auth.noAccount : t.auth.haveAccount}{' '}
                      <button type="button" className="font-medium text-link hover:underline "
                        onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setError(null); setWrong(false); setBad({}); }}>
                        {mode === 'signin' ? t.auth.switchToSignUp : t.auth.switchToSignIn}
                      </button>
                    </p>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>
      </div>
      <footer>
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-6 text-sm text-muted sm:px-6">
          <Logo className="scale-90" />
          <span className="flex-1" />
          <a href="/privacy" className="hover:text-fg hover:underline">{t.landing.privacy}</a>
          <a href="/delete-account" className="hover:text-fg hover:underline">{t.landing.deleteAccount}</a>
        </div>
      </footer>
    </div>
  );
}

const STEP_HUES: Hue[] = ['blue', 'teal', 'grape', 'mint'];

/** A real sequence, so it is numbered: bring the class, get notes, practise, be ready. */
const HowItWorks = () => {
  const th = useT().landing.how;
  return (
    <section aria-labelledby="how" className="space-y-8">
      <h2 id="how" className="max-w-2xl text-[2rem] font-extrabold leading-[1.08] tracking-tight sm:text-[2.6rem]">{th.title}</h2>
      <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
        {th.steps.map((step, i) => (
          <li key={i} className={cn('flex gap-4 rounded-[1.5rem] p-5 lg:block lg:p-6', HUES[STEP_HUES[i % 4]].field)}>
            <span aria-hidden="true" className={cn("flex size-12 shrink-0 items-center justify-center rounded-[1rem] text-xl font-extrabold text-white lg:mb-5 lg:size-14 lg:text-2xl", HUES[STEP_HUES[i % 4]].sign)}>{i + 1}</span>
            <div>
              <h3 className="text-xl font-extrabold tracking-tight">{step.t}</h3>
              <p className="mt-1.5 text-[1.0625rem] text-fg/80">{step.b}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
};

/** Two things BrainWave does that are worth seeing: the tutor (and Talk mode), and podcasts you can interrupt. */
const Showcase = () => {
  const tl = useT().landing;
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <Feature hue="teal" title={tl.tutor.title} body={tl.tutor.body}>
        <p className="ms-auto w-fit max-w-[85%] rounded-xl rounded-ee-sm bg-brand-600 px-4 py-2.5 text-white">{tl.tutor.q}</p>
        <p className="w-fit max-w-[85%] rounded-xl rounded-es-sm bg-surface px-4 py-2.5">{tl.tutor.a}</p>
        <p className="flex items-center gap-2 pt-1 text-sm font-semibold text-link"><Mic className="size-5" />{tl.tutor.talk}</p>
      </Feature>
      <Feature hue="mint" title={tl.podcast.title} body={tl.podcast.body}>
        <div className="space-y-4 rounded-[var(--radius-card)] bg-navy p-5 text-white">
          <div className="flex items-center gap-4">
            <HostFace host={0} talks speaking={false} className="size-14 shrink-0" />
            <div className="min-w-0 flex-1"><p className="text-sm text-on-navy">{tl.podcast.now}</p><p className="text-lg font-extrabold leading-snug tracking-tight">{tl.podcast.ep}</p></div>
            <HostFace host={1} talks={false} speaking={false} className="size-11 shrink-0" />
          </div>
          <div className="h-2.5 overflow-hidden rounded bg-white/25"><div className="h-full w-2/5 bg-accent-400" /></div>
          <p className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 font-semibold"><Hand className="size-5" />{tl.podcast.hand}</p>
        </div>
      </Feature>
    </div>
  );
};

const Feature = ({ hue, title, body, children }: { hue: Hue; title: string; body: string; children: ReactNode }) => (
  <section className={cn('flex min-w-0 flex-col gap-6 rounded-[1.75rem] p-5 sm:p-8', HUES[hue].field)}>
    <div>
      <h2 className="text-[1.6rem] font-extrabold leading-tight tracking-tight sm:text-3xl">{title}</h2>
      <p className="mt-2 max-w-[48ch] text-[1.0625rem] text-fg/80">{body}</p>
    </div>
    <div className="mt-auto min-w-0 space-y-3" aria-hidden="true">{children}</div>
  </section>
);

/** The curriculum's six subjects, each in its own colours. */
const Subjects = () => {
  const t = useT();
  return (
    <section aria-labelledby="subjects" className="space-y-8">
      <div className="max-w-2xl">
        <h2 id="subjects" className="text-[2rem] font-extrabold leading-[1.08] tracking-tight sm:text-[2.6rem]">{t.landing.learn.title}</h2>
        <p className="mt-3 text-lg text-muted">{t.landing.learn.body}</p>
      </div>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {SUBJECTS.map((s) => (
          <li key={s} className="group overflow-hidden rounded-[var(--radius-card)] border-2 border-line bg-surface">
            <div className={cn('px-3 pt-3', SUBJECT_META[s].field)}><SubjectArt subject={s} className="h-20 w-full" /></div>
            <p className="px-3 py-2.5 font-semibold">{t.subjects[s]}</p>
          </li>
        ))}
      </ul>
    </section>
  );
};

/** Four languages, both directions: said in each language's own words. */
const Languages = () => {
  const { t } = useI18n();
  const hello = [['Hello', 'en', 'ltr'], ['שלום', 'he', 'rtl'], ['مرحبا', 'ar', 'rtl'], ['Привет', 'ru', 'ltr']] as const;
  return (
    <section aria-labelledby="langs" className="grid grid-cols-1 items-start gap-8 lg:grid-cols-2 lg:gap-14">
      <div>
        <h2 id="langs" className="text-[2rem] font-extrabold leading-[1.08] tracking-tight sm:text-[2.6rem]">{t.landing.langs.title}</h2>
        <p className="mt-3 max-w-[46ch] text-lg text-muted">{t.landing.langs.body}</p>
      </div>
      <ul className="grid grid-cols-2 gap-3" aria-hidden="true">
        {hello.map(([w, lang, dir]) => <li key={w} lang={lang} dir={dir} className="rounded-[1.5rem] bg-surface-2 px-5 pb-7 pt-5 text-[2.3rem] font-extrabold leading-tight tracking-tight sm:text-5xl">{w}</li>)}
      </ul>
    </section>
  );
};
