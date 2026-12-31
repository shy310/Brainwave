import { Link } from 'react-router';
import { useI18n } from '@/i18n';
import { Logo } from '@/ui/Logo';
import { LanguageToggle } from '@/app/LanguageToggle';
import { supportEmail } from './AccountSection';

/** Public page explaining how to delete an account (linked from the Google Play listing). */
export default function DeleteAccountInfoPage() {
  const { t } = useI18n();
  const ta = t.account;
  const email = supportEmail();
  return (
    <div className="min-h-dvh bg-ground pb-6 print:bg-white print:pb-0">
      <header>
        <div className="mx-auto flex h-16 max-w-2xl items-center px-4">
          <Link to="/" aria-label="BrainWave"><Logo /></Link>
          <div className="ms-auto"><LanguageToggle /></div>
        </div>
      </header>
      <main id="main" className="mx-auto max-w-2xl rounded-[1.75rem] bg-surface p-5 sm:p-9 space-y-6 max-sm:mx-3">
        <h1 className="text-[2rem] font-extrabold leading-[1.08] tracking-tight sm:text-[2.6rem]">{ta.publicTitle}</h1>
        <div className="space-y-4 border-t-[1.5px] border-line pt-5 text-[1.0625rem]">
          <ol className="list-decimal space-y-2 ps-6">{ta.publicSteps.map((s, i) => <li key={i}>{s}</li>)}</ol>
          <p className="text-muted">{ta.publicWhat}</p>
          <p className="text-muted">{email ? ta.publicHelp(email) : ta.publicNoEmail}</p>
        </div>
        <Link to="/settings" className="press inline-flex h-12 items-center rounded-xl bg-brand-600 px-5 font-semibold text-white hover:bg-brand-700">{t.nav.settings}</Link>
      </main>
    </div>
  );
}
