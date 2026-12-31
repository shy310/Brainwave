import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Paper } from '@/ui/Paper';
import { useI18n } from '@/i18n';
import { LanguageToggle } from '@/app/LanguageToggle';
import { ApiError, postApi } from '@/lib/api';
import { DeleteAccount, supportEmail } from '@/features/settings/AccountSection';
import { Alert } from '@/ui/Alert';
import { Button } from '@/ui/Button';
import { Logo } from '@/ui/Logo';
import { WaveHere } from '@/wave/Here';
import { isEmail, isUnder13, type MyAge } from '@shared/age';
import { dateLocale } from '@shared/locales';
import { useAuth } from './AuthProvider';
import { BirthDate, birthOf, NO_BIRTH, ParentEmail } from './BirthDate';
import { AGE_TEXTS } from './ageTexts';
import { saidBirth } from './saidBirth';

type Answer = { age: MyAge; mailed: boolean; slow: boolean; later: boolean };
/** How often the page looks by itself whether the parent said yes. */
const LOOK_MS = 20_000;

const Frame = ({ children }: { children: ReactNode }) => (
  <div className="min-h-dvh bg-ground"><div className="mx-auto flex max-w-xl flex-col px-3 py-6 sm:px-4 sm:py-10">
    <div className="flex items-center max-sm:ps-2"><Logo /><div className="ms-auto"><LanguageToggle /></div></div>
    <main id="main" className="mt-20"><Paper><WaveHere at="ledge" tell="hello" />{children}</Paper></main>
  </div></div>
);
const TITLE = 'text-[2rem] font-extrabold leading-[1.08] tracking-tight sm:text-[2.6rem]';

/** Before the app: how old are you, and for a child under 13, waiting for a parent's yes. */
export default function AgeGate() {
  const { age } = useAuth();
  return age?.asked ? <Waiting age={age} /> : <Ask />;
}

/** Accounts from before this was asked, and everybody who came with Google. */
const Ask = () => {
  const { t, locale } = useI18n();
  const tx = AGE_TEXTS[locale];
  const { setAge, refreshAge, signOut } = useAuth();
  // Said a moment ago in the form, before going to Google.
  const [before] = useState(saidBirth.get);
  const [birth, setBirth] = useState(() => (before ? { year: before.slice(0, 4), month: String(Number(before.slice(5, 7))), day: String(Number(before.slice(8))) } : NO_BIRTH));
  const [parent, setParent] = useState('');
  /** The date is said: it doesn't come back, or a child would just try another one. */
  const [child, setChild] = useState(() => Boolean(before && isUnder13(before)));
  const [wrong, setWrong] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const box = useRef<HTMLFormElement>(null);
  useEffect(() => { if (child) box.current?.querySelector('input')?.focus(); }, [child]);

  const submit = async (e?: FormEvent) => {
    e?.preventDefault();
    const day = birthOf(birth);
    setError('');
    if (!day || (child && !isEmail(parent))) { setWrong(true); return; }
    setWrong(false);
    if (isUnder13(day) && !child) { saidBirth.set(day); setChild(true); return; }
    setBusy(true);
    try {
      const { age } = await postApi<Answer>('/api/account/age', { birth: day, parent: child ? parent : undefined, locale });
      saidBirth.clear();
      setAge(age);
    } catch (err) {
      setError(err instanceof ApiError && err.code === 'own' ? tx.own : tx.failed);
      // It may have arrived although no answer came back.
      await refreshAge().catch(() => {});
    } finally { setBusy(false); }
  };
  const sent = useRef(false);
  useEffect(() => { if (before && !isUnder13(before) && !sent.current) { sent.current = true; void submit(); } });
  return (
    <Frame>
      <form ref={box} onSubmit={submit} noValidate className="space-y-5">
        <div>
          <h1 className={TITLE}>{child ? tx.parentTitle : tx.title}</h1>
          {child && <p className="mt-2 text-[1.0625rem] text-muted">{tx.parentBody}</p>}
        </div>
        {error && <Alert tone="error">{error}</Alert>}
        {child ? <ParentEmail value={parent} onChange={setParent} wrong={wrong} /> : <BirthDate value={birth} onChange={setBirth} wrong={wrong} />}
        <Button type="submit" block size="lg" loading={busy}>{child ? tx.send : t.common.continue}</Button>
      </form>
      <Button variant="ghost" className="mt-6" onClick={() => void signOut()}>{t.nav.signOut}</Button>
    </Frame>
  );
};

const Waiting = ({ age }: { age: MyAge }) => {
  const { t, locale } = useI18n();
  const tx = AGE_TEXTS[locale];
  const { setAge, refreshAge, signOut } = useAuth();
  const [parent, setParent] = useState(age.parent ?? '');
  const [state, setState] = useState<'idle' | 'sending' | 'looking'>('idle');
  const [says, setSays] = useState<{ tone: 'info' | 'error'; text: string } | null>(null);
  const [wrong, setWrong] = useState(false);
  const [more, setMore] = useState<'mail' | 'delete' | null>(null);
  const support = supportEmail();

  const send = useCallback(async (to: string, again = false) => {
    setState('sending'); setSays(null);
    try {
      const a = await postApi<Answer>('/api/account/age', { parent: to, locale });
      setAge(a.age);
      if (a.slow || a.later) setSays({ tone: 'info', text: a.later ? tx.later : tx.slow });
      else if (a.mailed && again) setSays({ tone: 'info', text: tx.sentAgain });
      if (a.mailed) setMore(null);
    } catch (err) {
      setSays({ tone: 'error', text: err instanceof ApiError && err.code === 'own' ? tx.own : tx.failed });
    } finally { setState('idle'); }
  }, [locale, setAge, tx]);

  // Right after signing up the parent hasn't been written to: that needs the confirmed account.
  const first = useRef(false);
  useEffect(() => {
    if (first.current || age.mailed || !age.parent) return;
    first.current = true;
    void send(age.parent);
  }, [age, send]);
  // What this device kept has no address and no day.
  useEffect(() => { if (!age.parent) void refreshAge().catch(() => {}); }, [age.parent, refreshAge]);
  useEffect(() => { if (age.parent) setParent(age.parent); }, [age.parent]);
  // The parent often sits next to the child: the page opens by itself.
  useEffect(() => {
    const ask = () => { if (document.visibilityState === 'visible') void refreshAge().catch(() => {}); };
    const timer = setInterval(ask, LOOK_MS);
    document.addEventListener('visibilitychange', ask);
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', ask); };
  }, [refreshAge]);

  const look = async () => {
    setState('looking'); setSays(null);
    try { await refreshAge(); setSays({ tone: 'info', text: tx.still }); } catch { setSays({ tone: 'error', text: tx.failed }); } finally { setState('idle'); }
  };
  const again = (e: FormEvent) => {
    e.preventDefault();
    if (!isEmail(parent)) { setWrong(true); return; }
    setWrong(false);
    void send(parent.trim(), true);
  };
  const address = `\u2066${age.parent ?? ''}\u2069`;
  const day = age.until ? new Intl.DateTimeFormat(dateLocale(locale), { day: 'numeric', month: 'long' }).format(new Date(age.until)) : '';

  return (
    <Frame>
      <div className="space-y-5">
        <h1 className={TITLE}>{tx.waitTitle}</h1>
        <div role="status" className="space-y-2 text-[1.0625rem]">
          {state === 'sending' ? <p>{tx.sending}</p> : age.parent && (age.mailed
            ? <><p className="break-words">{tx.sent(address)}</p><p className="text-muted">{tx.spam}</p></>
            : <p className="break-words">{tx.notSent(address)}</p>)}
        </div>
        {says && <Alert tone={says.tone}>{says.text}</Alert>}
        <div className="flex flex-wrap gap-2">
          {age.parent && <Button size="lg" loading={state === 'sending'} onClick={() => void send(age.parent!, true)}>{age.mailed ? tx.again : t.common.tryAgain}</Button>}
          <Button size="lg" variant="secondary" loading={state === 'looking'} onClick={() => void look()}>{tx.look}</Button>
          <Button size="lg" variant="ghost" aria-expanded={more === 'mail'} onClick={() => setMore(more === 'mail' ? null : 'mail')}>{tx.other}</Button>
        </div>
        {more === 'mail' && (
          <form onSubmit={again} noValidate className="space-y-3 border-t-[1.5px] border-line pt-5">
            <ParentEmail value={parent} onChange={setParent} wrong={wrong} />
            <Button type="submit" loading={state === 'sending'}>{tx.send}</Button>
          </form>
        )}
        {day && <p className="border-t-[1.5px] border-line pt-5 text-muted">{tx.until(day)}</p>}
        {support && <p className="text-muted">{tx.help(`\u2066${support}\u2069`)}</p>}
        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" onClick={() => void signOut()}>{t.nav.signOut}</Button>
          <Button variant="ghost" aria-expanded={more === 'delete'} onClick={() => setMore(more === 'delete' ? null : 'delete')}>{tx.remove}</Button>
        </div>
        {more === 'delete' && <DeleteAccount />}
      </div>
    </Frame>
  );
};
