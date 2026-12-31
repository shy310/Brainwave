import { useEffect } from 'react';
import { Link, Outlet, useLocation } from 'react-router';
import { useI18n } from '@/i18n';
import { Drop, Logo } from '@/ui/Logo';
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
    <div className="min-h-dvh bg-ground pb-[env(safe-area-inset-bottom)] sm:pb-6">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-4 focus:py-2">{t.nav.skip}</a>
      <header data-aside className="sticky top-0 z-[31] bg-ground print:hidden">
        <div className="mx-auto flex h-16 max-w-5xl items-center gap-1 px-4 sm:gap-2 sm:px-6">
          <Link to="/signin" aria-label="BrainWave" className="me-auto inline-flex min-h-11 items-center">
            {/* On a phone the name leaves its room to the button: next to both it broke into two lines. */}
            <Drop className="h-8 w-7 min-[27.5rem]:hidden" /><Logo className="max-[27.4375rem]:hidden" />
          </Link>
          <span className="max-[22.4375rem]:hidden"><ThemeToggle /></span>
          <LanguageToggle />
          <Link to="/signin#start" onClick={join} className={cn(linkButton, 'h-11 shrink-0 whitespace-nowrap bg-brand-600 px-4 text-white hover:bg-brand-700')}>{t.auth.signUp}</Link>
        </div>
      </header>
      <main id="main" className="mx-auto max-w-5xl bg-surface px-4 pb-14 pt-6 max-sm:rounded-t-[1.75rem] sm:rounded-[1.75rem] sm:px-8 sm:pt-9 low:pt-4">
        <div key={pathname} className="page-in"><Outlet /></div>
        <section data-aside aria-labelledby="with-account" className="mx-auto mt-12 max-w-2xl rounded-[1.5rem] bg-tint-blue p-5 sm:p-7 print:hidden">
          <h2 id="with-account" className="text-2xl font-extrabold">{tx.next}</h2>
          <p className="mt-1 text-muted">{tx.nextBody}</p>
          <Link to="/signin#start" onClick={join} className={cn(linkButton, 'mt-4 bg-brand-600 text-white hover:bg-brand-700')}>{t.landing.start}</Link>
        </section>
      </main>
    </div>
  );
}
