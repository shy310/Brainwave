import { useState } from 'react';
import { NavLink, Outlet, Link, useLocation } from 'react-router';
import { LayoutGrid, Plus } from '@/ui/icons';
import { useT } from '@/i18n';
import { LogoMark } from '@/ui/Logo';
import { LiveWave } from '@/ui/LiveWave';
import { TOOL_META } from '@/ui/tools';
import { cn } from '@/lib/cn';
import { NAV, activeItem } from './nav';
import { StreakSticker } from './Sidebar';
import { CreateSheet, StudySheet } from './CreateSheet';
import { AccountMenu } from './AccountMenu';
import { LanguageToggle } from './LanguageToggle';
import { ThemeToggle } from './ThemeToggle';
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
/** Each place in the dock has its own shade of the brand palette (Home, Learn, Lectures, Video lessons, Podcasts). */
const DOCK_COLOUR = ['bg-accent-400 text-brand-950!', 'bg-brand-400', 'bg-brand-600', 'bg-brand-700', 'bg-brand-900 dark:bg-brand-800'];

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
          <Link to="/" aria-label={t.nav.home} className="flex items-center gap-2" dir="ltr">
            <LogoMark className="size-9" />
            <span aria-hidden="true" className="font-display text-xl font-extrabold tracking-tight text-brand-950 max-sm:hidden dark:text-white">BrainWave</span>
          </Link>
          <div className="ms-auto flex items-center gap-1 sm:gap-2">
            <span className="max-[379px]:hidden"><StreakSticker /></span>
            {!focusing && (
              <button type="button" onClick={() => setSheet('study')} aria-label={t.shell.studyTitle} title={t.shell.studyTitle}
                className="flex size-10 items-center justify-center rounded-full bg-surface text-fg shadow-[var(--shadow-soft)] transition-transform duration-[var(--dur-press)] ease-[var(--ease-out)] hover:text-brand-700 active:scale-95 dark:hover:text-accent-300">
                <LayoutGrid className="size-5" weight="duotone" aria-hidden="true" />
              </button>
            )}
            <ThemeToggle />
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

      {/* The dock: five colour sweets, one per place. The open one pops up and Wave rides on top of it,
          hopping along when you go somewhere else. The "+" sits apart, for making something new. */}
      <nav aria-label="Main" className={cn('pointer-events-none fixed inset-x-0 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-40 flex justify-center px-3 print:hidden', (focusing || noTabs) && 'hidden')}>
        <div className="pointer-events-auto flex items-end gap-2 rounded-[2rem] bg-surface/90 p-2 pt-3 shadow-[var(--shadow-float)] ring-1 ring-line/60 backdrop-blur-xl backdrop-saturate-150 dark:bg-brand-950/90">
          <ul className="relative flex">
            {tabIndex >= 0 && (
              <li aria-hidden="true" style={{ '--i': tabIndex } as React.CSSProperties}
                className="dock-rider pointer-events-none absolute -top-[2.1rem] start-0 flex w-[var(--cell)] justify-center translate-x-[calc(var(--i)*100%)] rtl:-translate-x-[calc(var(--i)*100%)]">
                <span key={tabIndex} className="dock-hop"><LiveWave expression="happy" size={30} /></span>
              </li>
            )}
            {NAV.map((item, i) => {
              const Icon = TOOL_META[item.tool].icon;
              const on = i === tabIndex;
              return (
                <li key={item.to} className="w-[var(--cell)] min-w-0">
                  <NavLink to={item.to} end={item.to === '/'} aria-current={on ? 'page' : undefined}
                    className={cn('group flex flex-col items-center gap-1 rounded-2xl pb-0.5 text-[10.5px] font-bold leading-tight', on ? 'text-fg' : 'text-muted hover:text-fg dark:text-white/70')}>
                    <span className={cn('dock-sweet flex size-11 max-[379px]:size-9 items-center justify-center rounded-[1.1rem] text-white sm:size-12', DOCK_COLOUR[i], on && 'dock-sweet-on')}>
                      <Icon className="size-[22px]" weight={on ? 'fill' : 'duotone'} aria-hidden="true" />
                    </span>
                    <span className="line-clamp-2 max-w-full px-0.5 text-center text-[10px] leading-[1.05] max-[379px]:sr-only">{item.label(t)}</span>
                  </NavLink>
                </li>
              );
            })}
          </ul>
          <span aria-hidden="true" className="mb-2 h-10 w-px shrink-0 bg-line" />
          <button type="button" onClick={() => setSheet('create')} aria-label={t.shell.create} title={t.shell.create}
            className="dock-plus mb-0.5 flex size-12 shrink-0 items-center justify-center rounded-[1.1rem] bg-fg text-bg sm:size-[3.25rem]">
            <Plus className="size-7" weight="bold" aria-hidden="true" />
          </button>
        </div>
      </nav>

      <CreateSheet open={sheet === 'create'} onClose={() => setSheet(null)} />
      <StudySheet open={sheet === 'study'} onClose={() => setSheet(null)} />
    </div>
  );
};
