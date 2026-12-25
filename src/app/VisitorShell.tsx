import { useEffect } from 'react';
import { Link, Outlet, useLocation } from 'react-router';
import { useI18n } from '@/i18n';
import { Logo, LogoMark } from '@/ui/Logo';
import { linkButton } from '@/ui/linkButton';
import { cn } from '@/lib/cn';
import { rememberReturnTo } from '@/features/auth/returnTo';
import { setTried } from '@/features/auth/visitor';
import { TRY_TEXTS } from '@/features/auth/tryTexts';
import { LanguageToggle } from './LanguageToggle';
import { ThemeToggle } from './ThemeToggle';

/** The frame around what a visitor may try: the way back to the first page, and the way to an account. After signing up they are back where they were. */
export default function VisitorShell() {
  const { t, locale } = useI18n();
  const tx = TRY_TEXTS[locale];
  const { pathname, search } = useLocation();
  useEffect(setTried, []);
  const join = () => rememberReturnTo(pathname + search);
  return (
    <div className="min-h-dvh pb-[env(safe-area-inset-bottom)]">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-4 focus:py-2">{t.nav.skip}</a>
      <header className="sticky top-0 z-30 bg-bg/95 print:hidden">
        <div className="mx-auto flex h-16 max-w-5xl items-center gap-1 px-4 sm:gap-2 sm:px-6">
          <Link to="/signin" aria-label="BrainWave" className="me-auto"><span className="sm:hidden"><LogoMark className="size-9" /></span><span className="max-sm:hidden"><Logo /></span></Link>
          <span className="max-[359px]:hidden"><ThemeToggle /></span>
          <LanguageToggle />
          <Link to="/signin#start" onClick={join} className={cn(linkButton, 'h-10 bg-brand-600 px-4 text-white hover:bg-brand-700')}>{t.auth.signUp}</Link>
        </div>
      </header>
      <main id="main" className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8 low:pt-4">
        <div key={pathname} className="page-in"><Outlet /></div>
        <section aria-labelledby="with-account" className="mx-auto mt-12 max-w-2xl rounded-[var(--radius-card)] bg-brand-50 p-5 print:hidden sm:p-6 dark:bg-brand-900/30">
          <h2 id="with-account" className="font-display text-xl font-bold">{tx.next}</h2>
          <p className="mt-1 text-muted">{tx.nextBody}</p>
          <Link to="/signin#start" onClick={join} className={cn(linkButton, 'mt-4 bg-surface text-fg ring-1 ring-inset ring-line hover:bg-surface-2')}>{t.landing.start}</Link>
        </section>
      </main>
    </div>
  );
}
