import { useEffect, useLayoutEffect, useState } from 'react';
import { NavLink, Outlet, Link, useLocation, useNavigate } from 'react-router';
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
import { WaveBuddy } from './WaveBuddy';
import { JobsChip } from './JobsTray';
import { OfflineBar } from './OfflineBar';

/**
 * The app's frame, the same on every screen: a slim top bar (logo, streak,
 * every other tool behind the grid button, Focus, language, account), one
 * centred column for the page, and the tab bar with the five places you go
 * most and a "+" to make something new: floating at the bottom on phones, a
 * column at the side on wide screens, with Wave's corner on the other side.
 */

export const AppShell = () => {
  const t = useT();
  useStudyTimer();
  // While focusing, the navigation is hidden so the page has nothing else to offer.
  const focusing = useFocus()?.phase === 'focus';
  const noTabs = useTabBarHidden();
  useEnsurePush();
  useEffect(() => {
    const later = setTimeout(() => { void import('@/features/lectures/keepRecent').then((m) => m.keepRecent()).catch(() => {}); }, 6_000);
    return () => clearTimeout(later);
  }, []);
  const { pathname } = useLocation();
  // Ctrl+K or ⌘K, as in many other apps. It listens from the moment the page is seen, not a little later.
  const go = useNavigate();
  useLayoutEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && !document.querySelector('[role="dialog"], dialog[open]')) { e.preventDefault(); void go('/search'); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go]);
  const tab = activeItem(NAV, pathname);
  const tabIndex = tab ? NAV.indexOf(tab) : -1;
  const [sheet, setSheet] = useState<'create' | 'study' | null>(null);

  return (
    <div className={cn('min-h-dvh', focusing || noTabs ? 'pb-[env(safe-area-inset-bottom)]' : 'pb-[calc(7rem+env(safe-area-inset-bottom))] lg:pb-10')}>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-4 focus:py-2">
        {t.nav.skip}
      </a>
      <header className="sticky top-0 z-30 bg-bg/95 print:hidden">
        <div className="mx-auto flex h-16 max-w-5xl items-center gap-2 px-4 sm:px-6 lg:max-w-none">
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
      {/* In a break the menu is back: the bar stands beside it, or the menu would cover the clock. */}
      <FocusBar className={cn(!focusing && 'lg:ms-60 lg:rounded-b-2xl lg:border-x', !focusing && !noTabs && 'xl:me-80')} />

      {/* On wide screens the tab bar sits at the start and Wave's corner at the end; the page stays in the middle. */}
      <div className={cn(!focusing && 'lg:ps-60', !focusing && !noTabs && 'xl:pe-80')}>
        <main id="main" className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8 low:pt-4 print:max-w-none print:p-0">
          <ClassReminders />
          <RecoveryBanner />
          <OfflineBar />
          {/* Each page settles in when you move between them: it fades in and its sections and items
              rise in one after another (styles.css, "Screens open in motion"). */}
          <div key={pathname} className="page-in">
            <Outlet />
          </div>
        </main>
      </div>

      {/* The tab bar: a floating bar on phones, a column at the side on wide screens. A blue pill (with
          corners small enough that the longest name keeps its first and last letter on the blue)
          slides to the open place and Wave rides on it, hopping along when you go somewhere else.
          The "+" sits apart, for making something new. */}
      <nav aria-label={t.nav.main} className={cn('tab-bar pointer-events-none fixed inset-x-0 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-40 flex items-end justify-center gap-2 px-3 print:hidden',
        'lg:inset-x-auto lg:bottom-auto lg:start-4 lg:top-20 lg:w-56 lg:flex-col lg:items-stretch lg:px-0', focusing ? 'hidden' : noTabs && 'max-lg:hidden')}>
        <div className="pointer-events-auto rounded-3xl bg-surface p-1.5 shadow-[var(--shadow-float)] ring-1 ring-line/70 lg:rounded-[1.75rem] lg:p-2 dark:bg-brand-950">
          <ul className="relative flex lg:flex-col">
            {tabIndex >= 0 && (
              <li aria-hidden="true" style={{ '--i': tabIndex } as React.CSSProperties}
                className="tab-pill pointer-events-none absolute start-0 top-0 h-14 w-[var(--cell)] rounded-[1.125rem] bg-brand-600 translate-x-[calc(var(--i)*100%)] rtl:-translate-x-[calc(var(--i)*100%)] lg:h-12 lg:w-full lg:rounded-2xl lg:translate-x-0 lg:translate-y-[calc(var(--i)*100%)] lg:rtl:translate-x-0">
                <span key={tabIndex} className="dock-hop absolute -top-[1.35rem] start-1/2 -ms-[13px] lg:start-auto lg:end-2.5 lg:top-[11px] lg:ms-0">
                  <LiveWave expression="happy" size={26} />
                </span>
              </li>
            )}
            {NAV.map((item, i) => {
              const Icon = TOOL_META[item.tool].icon;
              const on = i === tabIndex;
              return (
                <li key={item.to} className="w-[var(--cell)] min-w-0 lg:w-full">
                  <NavLink to={item.to} end={item.to === '/'} aria-current={on ? 'page' : undefined}
                    className={cn('tab-item relative flex h-14 flex-col items-center justify-center gap-0.5 rounded-[1.125rem] text-[10.5px] font-bold leading-tight',
                      'lg:h-12 lg:flex-row lg:justify-start lg:gap-3 lg:rounded-2xl lg:px-3.5 lg:text-[15px]',
                      on ? 'text-white' : 'text-muted hover:text-fg dark:text-white/75 dark:hover:text-white')}>
                    <Icon className="tab-icon size-6 shrink-0 lg:size-[1.4rem]" weight={on ? 'fill' : 'duotone'} aria-hidden="true" />
                    <span className="line-clamp-2 max-w-full px-0.5 text-center text-[10px] leading-[1.05] max-[379px]:sr-only lg:line-clamp-1 lg:px-0 lg:text-start lg:text-[15px] lg:leading-tight">{item.label(t)}</span>
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </div>
        <button type="button" onClick={() => setSheet('create')} aria-label={t.shell.create} title={t.shell.create}
          className="dock-plus pointer-events-auto mb-0.5 flex size-14 shrink-0 items-center justify-center gap-2 rounded-full bg-fg text-bg shadow-[var(--shadow-float)] lg:mb-0 lg:mt-1 lg:h-12 lg:w-full lg:rounded-2xl">
          <Plus className="size-7 lg:size-5" weight="bold" aria-hidden="true" />
          <span aria-hidden="true" className="font-bold max-lg:hidden">{t.shell.create}</span>
        </button>
      </nav>
      {!focusing && !noTabs && <WaveBuddy />}
      {/* Wide screens show background work in Wave's corner; elsewhere (and where that corner is hidden), a chip. */}
      {!focusing && <JobsChip className={noTabs ? undefined : 'xl:hidden'} />}

      <CreateSheet open={sheet === 'create'} onClose={() => setSheet(null)} />
      <StudySheet open={sheet === 'study'} onClose={() => setSheet(null)} />
    </div>
  );
};
