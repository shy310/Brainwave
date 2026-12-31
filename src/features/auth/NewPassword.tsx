import { useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { useI18n } from '@/i18n';
import { LanguageToggle } from '@/app/LanguageToggle';
import { isConnectionError } from '@/lib/connection';
import { supabase } from '@/lib/supabase';
import { Alert } from '@/ui/Alert';
import { Button } from '@/ui/Button';
import { Field, Input } from '@/ui/Field';
import { Logo } from '@/ui/Logo';
import { Paper } from '@/ui/Paper';
import { WaveHere } from '@/wave/Here';
import { useAuth } from './AuthProvider';
import { PASSWORD_TEXTS } from './passwordTexts';
import { recovery } from './recovery';

/** Where the link of the "forgot password" email leads (see recovery.ts): one field, and then into the app. */
export default function NewPassword() {
  const { t, locale } = useI18n();
  const tx = PASSWORD_TEXTS[locale];
  const { user } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [wrong, setWrong] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const box = useRef<HTMLFormElement>(null);
  const leave = () => { recovery.end(); void navigate('/', { replace: true }); };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const no = !password.trim() && password ? tx.notSpaces : password.length < 8 ? t.auth.errors.weakPassword : '';
    setWrong(no);
    if (no) { box.current?.querySelector('input')?.focus(); return; }
    setBusy(true);
    const { error: refused } = await supabase!.auth.updateUser({ password });
    setBusy(false);
    if (!refused) {
      // Whoever knew the old password is signed out everywhere else.
      void supabase!.auth.signOut({ scope: 'others' }).catch(() => {});
      setDone(true);
      return;
    }
    if (refused.code === 'same_password') setWrong(tx.same);
    else if (refused.code === 'weak_password') setWrong(tx.weak);
    else if (isConnectionError(refused)) setError(t.errors.offline);
    else setError(/reauthentication|session/.test(refused.code ?? '') ? tx.gone : t.auth.errors.generic);
  };

  return (
    <div className="min-h-dvh bg-ground"><div className="mx-auto flex max-w-xl flex-col px-3 py-6 sm:px-4 sm:py-10">
      <div className="flex items-center max-sm:ps-2"><Logo /><div className="ms-auto"><LanguageToggle /></div></div>
      <main id="main" className="mt-20"><Paper><WaveHere at="ledge" tell="hello" />
        <h1 className="text-[2rem] font-extrabold leading-[1.08] tracking-tight sm:text-[2.6rem]">{tx.title}</h1>
        {done ? (
          <div className="mt-5 space-y-5">
            <Alert tone="success">{tx.saved}</Alert>
            <Button block size="lg" onClick={leave}>{tx.go}</Button>
          </div>
        ) : (
          <form ref={box} onSubmit={save} noValidate className="mt-2 space-y-5">
            <p className="text-[1.0625rem] text-muted">{tx.body}</p>
            {/* So a password manager knows which account this is. */}
            <input type="email" autoComplete="username" value={user?.email ?? ''} readOnly hidden />
            {error && <Alert tone="error">{error}</Alert>}
            <Field label={tx.label} hint={t.auth.passwordHint} error={wrong}>
              {(id, d) => <Input id={id} aria-describedby={d} aria-invalid={Boolean(wrong)} type="password" dir="ltr" autoComplete="new-password" value={password} onChange={(e) => { setPassword(e.target.value); setWrong(''); }} />}
            </Field>
            <Button type="submit" block size="lg" loading={busy}>{tx.save}</Button>
            <Button type="button" variant="ghost" block onClick={leave}>{tx.later}</Button>
          </form>
        )}
      </Paper></main>
    </div></div>
  );
}
