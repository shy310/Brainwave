import { useState } from 'react';
import { NavLink, Outlet, Link, useLocation } from 'react-router';
import { LayoutGrid, Plus } from '@/ui/icons';
import { useT } from '@/i18n';
import { Logo, LogoMark } from '@/ui/Logo';
import { LiveWave } from '@/ui/LiveWave';
import { TOOL_META } from '@/ui/tools';
import { cn } from '@/lib/cn';
import { NAV, activeItem } from './nav';
import { StreakSticker } from './Sidebar';
import { CreateSheet, StudySheet } from './CreateSheet';
import { AccountMenu } from './AccountMenu';
import { LanguageToggle } from './LanguageToggle';
import { RecoveryBanner } from '@/features/lectures/RecoveryBanner';
import { useStudyTimer } from '@/features/stats/activity';
import { ClassReminders } from '@/features/schedule/UpNext';
import { FocusBar, FocusButton } from '@/features/focus/FocusBar';
import { useFocus } from '@/features/focus/focus';
import { useTabBarHidden } from './chrome';
import { useEnsurePush } from '@/features/schedule/useEnsurePush';

/**
 * The app's frame, the same on every screen: a slim top bar (logo, streak,
 * every other tool behind the grid button, Focus, language, account), one
 * centred column for the page, and a floating dock at the bottom with the
 * five places you go most and a big yellow "+" to make something new.
 */
export const AppShell = () => {
  const t = useT();
  useStudyTimer();
  // While focusing, the navigation is hidden so the page has nothing else to offer.
  const focusing = useFocus()?.phase === 'focus';
  const noTabs = useTabBarHidden();
  useEnsurePush();
  const { pathname } = useLocation();
  const tab = activeItem(NAV, pathname);
  const tabIndex = tab ? NAV.indexOf(tab) : -1;
  const [sheet, setSheet] = useState<'create' | 'study' | null>(null);

  return (
    <div className={cn('min-h-dvh', focusing || noTabs ? 'pb-[env(safe-area-inset-bottom)]' : 'pb-[calc(7rem+env(safe-area-inset-bottom))]')}>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-4 focus:py-2">
        Skip to content
      </a>
      <header className="sticky top-0 z-30 bg-bg/75 backdrop-blur-xl print:hidden">
        <div className="mx-auto flex h-16 max-w-5xl items-center gap-2 px-4 sm:px-6">
          <Link to="/" aria-label={t.nav.home}>
            <span className="max-[379px]:hidden" aria-hidden="true"><Logo /></span><LogoMark className="size-9 min-[380px]:hidden" />
          </Link>
          <div className="ms-auto flex items-center gap-1 sm:gap-2">
            <span className="max-[379px]:hidden"><StreakSticker /></span>
            {!focusing && (
              <button type="button" onClick={() => setSheet('study')} aria-label={t.shell.studyTitle} title={t.shell.studyTitle}
                className="flex size-10 items-center justify-center rounded-full bg-surface text-fg shadow-[var(--shadow-soft)] transition-transform duration-[var(--dur-press)] ease-[var(--ease-out)] hover:text-brand-700 active:scale-95 dark:hover:text-accent-300">
                <LayoutGrid className="size-5" weight="duotone" aria-hidden="true" />
              </button>
            )}
            <FocusButton />
            <LanguageToggle />
            <AccountMenu />
          </div>
        </div>
      </header>
      <FocusBar />

      <main id="main" className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8 print:max-w-none print:p-0">
        <ClassReminders />
        <RecoveryBanner />
        {/* Each page eases in when you move between them. */}
        <div key={pathname} className="animate-rise">
          <Outlet />
        </div>
      </main>

      {/* The dock: a floating pill of the five places (the blue highlight slides to the open one) and the yellow "+". */}
      <nav aria-label="Main" className={cn('fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-40 mx-auto flex max-w-xl items-end gap-2.5 print:hidden', (focusing || noTabs) && 'hidden')}>
        <ul className="dock relative grid min-w-0 flex-1 grid-cols-5 rounded-full bg-surface/90 p-1.5 shadow-[var(--shadow-float)] ring-1 ring-line/60 backdrop-blur-xl backdrop-saturate-150 dark:bg-brand-950/90">
          {tabIndex >= 0 && (
            <li aria-hidden="true" style={{ '--i': tabIndex } as React.CSSProperties}
              className="pointer-events-none absolute inset-y-1.5 start-1.5 w-[calc((100%-0.75rem)/5)] translate-x-[calc(var(--i)*100%)] rounded-full bg-brand-600 transition-transform duration-300 ease-[var(--ease-out)] rtl:-translate-x-[calc(var(--i)*100%)]" />
          )}
          {NAV.map((item, i) => {
            const Icon = TOOL_META[item.tool].icon;
            const on = i === tabIndex;
            return (
              <li key={item.to} className="relative min-w-0">
                <NavLink to={item.to} end={item.to === '/'} aria-current={on ? 'page' : undefined}
                  className={cn('flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-full text-[11px] font-bold transition-colors duration-200',
                    on ? 'text-white' : 'text-muted hover:text-fg active:text-fg dark:text-white/70 dark:hover:text-white')}>
                  <Icon className={cn('size-[22px]', on && 'tab-pop')} weight={on ? 'duotone' : 'bold'} aria-hidden="true" />
                  <span className="line-clamp-2 px-0.5 text-center text-[10.5px] leading-[1.1] sm:text-[11px] max-[379px]:sr-only">{item.label(t)}</span>
                </NavLink>
              </li>
            );
          })}
        </ul>
        <button type="button" onClick={() => setSheet('create')} aria-label={t.shell.create} title={t.shell.create}
          className="dock-plus btn-lip relative flex size-[68px] shrink-0 items-center justify-center rounded-full bg-accent-400 text-brand-950 [--lip:var(--color-accent-600)] hover:bg-accent-300">
          {/* Wave peeks over the "+", so making something always has a friend beside it. */}
          <LiveWave expression="happy" size={30} className="pointer-events-none absolute -top-5 start-1/2 -translate-x-1/2 rtl:translate-x-1/2" />
          <Plus className="relative size-8" weight="bold" aria-hidden="true" />
        </button>
      </nav>

      <CreateSheet open={sheet === 'create'} onClose={() => setSheet(null)} />
      <StudySheet open={sheet === 'study'} onClose={() => setSheet(null)} />
    </div>
  );
};
