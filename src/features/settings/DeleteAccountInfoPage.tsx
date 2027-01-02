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
      <main id="main" className="mx-auto max-w-2xl rounded-[var(--radius-card)] bg-surface p-4 sm:p-8 space-y-6 max-sm:mx-3">
        <h1 className="text-title font-extrabold tracking-tight">{ta.publicTitle}</h1>
        <div className="space-y-4 pt-4 text-[1.0625rem]">
          <ol className="list-decimal space-y-2 ps-6">{ta.publicSteps.map((s, i) => <li key={i}>{s}</li>)}</ol>
          <p className="text-muted">{ta.publicWhat}</p>
          <p className="text-muted">{email ? ta.publicHelp(email) : ta.publicNoEmail}</p>
        </div>
        <Link to="/settings" className="press inline-flex h-12 items-center justify-center rounded-xl bg-brand-600 px-4 max-sm:w-full font-semibold text-white hover:bg-brand-700">{t.nav.settings}</Link>
      </main>
    </div>
  );
}
