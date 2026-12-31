import { useEffect, useLayoutEffect, useState } from 'react';
import { NavLink, Outlet, Link, useLocation, useNavigate } from 'react-router';
import { LayoutGrid, Plus } from '@/ui/icons';
import { useT } from '@/i18n';
import { Drop } from '@/ui/Logo';
import { TOOL_META } from '@/ui/tools';
import { cn } from '@/lib/cn';
import { IN_BAR, NAV, activeItem } from './nav';
import { Streak } from './Streak';
import { CreateSheet, StudySheet } from './CreateSheet';
import { AccountMenu } from './AccountMenu';
import { LanguageToggle } from './LanguageToggle';
import { ThemeToggle } from './ThemeToggle';
import { RecoveryBanner } from '@/features/lectures/RecoveryBanner';
import { useStudyTimer } from '@/features/stats/activity';
import { ClassReminders } from '@/features/schedule/UpNext';
import { FocusBar, FocusButton } from '@/features/focus/FocusBar';
import { useFocus } from '@/features/focus/focus';
import { useIsFullPage, useIsSmallMenu, useIsStudying, useTabBarHidden } from './chrome';
import { useEnsurePush } from '@/features/schedule/useEnsurePush';
import { JobsChip } from './JobsTray';
import { OfflineBar } from './OfflineBar';

const ALL = NAV.flat();
const cell = 'flex w-full flex-col items-center justify-center gap-1 px-0.5 text-center text-[11px] font-semibold leading-[1.1] lg:flex-row lg:justify-start lg:gap-3 lg:rounded-[11px] lg:px-3 lg:text-start lg:text-[15.5px]';

/**
 * The app's frame. On a computer a navy menu at the start of the page: something
 * new, my material, practising, more ways to take it in, and the student's own
 * things at the bottom. On a phone the same menu is a bar at the bottom, with
 * the rest behind "Study tools", and a thin line on top with the day's streak
 * and the account. Wave lives over every page (Wave.tsx).
 */
export const AppShell = () => {
  const t = useT();
  useStudyTimer();
  // While focusing, the navigation is hidden so the page has nothing else to offer.
  const focusing = useFocus()?.phase === 'focus', studying = useIsStudying();
  const noTabs = useTabBarHidden(), full = useIsFullPage(), small = useIsSmallMenu();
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
  const here = activeItem(ALL, pathname);
  // On a phone the other places are behind "Study tools", so that is the one that is lit.
  const inTools = !!here && !IN_BAR.has(here);
  const [sheet, setSheet] = useState<'create' | 'study' | null>(null);

  return (
    <div className={cn('min-h-dvh lg:grid', focusing || studying ? 'lg:grid-cols-1' : small ? 'lg:grid-cols-[4.5rem_minmax(0,1fr)]' : 'lg:grid-cols-[13.5rem_minmax(0,1fr)]',
      focusing || noTabs || studying ? 'pb-[env(safe-area-inset-bottom)]' : 'pb-[calc(4.25rem+env(safe-area-inset-bottom))] lg:pb-0')}>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-4 focus:py-2">
        {t.nav.skip}
      </a>
      <header data-small={small || undefined} hidden={studying} className={cn('app-menu group/menu sticky top-0 z-30 print:hidden max-lg:border-b max-lg:border-line max-lg:bg-bg', focusing && 'lg:static lg:border-b lg:border-line')}>
        <div className={cn('flex h-14 items-center gap-1 px-4 sm:px-6', !focusing && 'lg:fixed lg:inset-y-0 lg:start-0 lg:h-auto lg:flex-col lg:items-stretch lg:gap-0 lg:overflow-y-auto lg:bg-navy lg:px-3 lg:py-4 lg:text-white',
          !focusing && (small ? 'lg:w-[4.5rem]' : 'lg:w-[13.5rem]'))}>
          <Link to="/" aria-label={t.nav.home} dir="ltr" className="flex shrink-0 items-center gap-2 lg:mb-3 lg:px-2.5 lg:rtl:justify-end">
            <Drop className="h-8 w-7 shrink-0" />
            <span aria-hidden="true" className={cn('text-lg font-extrabold tracking-tight max-[359px]:hidden', small && !focusing && 'lg:hidden')}>BrainWave</span>
          </Link>
          <nav aria-label={t.nav.main} className={cn('tab-bar max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-40 max-lg:bg-navy max-lg:pb-[env(safe-area-inset-bottom)]', focusing ? 'hidden' : noTabs && 'max-lg:hidden')}>
            <ul className="grid h-[4.25rem] grid-cols-5 lg:flex lg:h-auto lg:flex-col">
              <li className="order-3 flex items-center justify-center lg:order-none lg:mb-3">
                <button type="button" onClick={() => setSheet('create')} aria-label={t.shell.create} title={t.shell.create}
                  className="press flex size-12 items-center justify-center gap-2 rounded-xl bg-brand-600 font-semibold text-white hover:bg-brand-500 lg:h-11 lg:w-full">
                  <Plus className="size-6 lg:size-5" weight="bold" aria-hidden="true" />
                  <span aria-hidden="true" className={cn('max-lg:hidden', small && 'lg:hidden')}>{t.shell.create}</span>
                </button>
              </li>
              {NAV.map((group, g) => group.map((item, i) => {
                const Icon = TOOL_META[item.tool].icon, on = item === here;
                return (
                  <li key={item.to} className={cn('flex lg:h-10 low:h-9', IN_BAR.has(item) ? i === 2 ? 'order-4 lg:order-none' : 'order-1 lg:order-none' : 'max-lg:hidden', g > 0 && i === 0 && 'lg:mt-4 low:mt-2')}>
                    <NavLink to={item.to} end={item.to === '/'} aria-current={on ? 'page' : undefined} title={small ? item.label(t) : undefined}
                      className={cn(cell, small && 'lg:justify-center', on ? 'text-white lg:bg-white lg:font-bold lg:text-brand-950' : 'text-on-navy hover:text-white lg:hover:bg-navy-2')}>
                      <Icon className="size-[1.4rem] shrink-0" weight={on ? 'fill' : 'bold'} aria-hidden="true" />
                      <span className={cn('line-clamp-2 lg:line-clamp-1', small && 'lg:sr-only')}>{item.label(t)}</span>
                    </NavLink>
                  </li>
                );
              }))}
              <li className="order-5 flex lg:order-none lg:h-10 low:h-9">
                <button type="button" onClick={() => setSheet('study')} title={t.shell.studyTitle} data-here={inTools || undefined} className={cn(cell, 'text-on-navy hover:text-white lg:hover:bg-navy-2', inTools && 'max-lg:text-white', small && 'lg:justify-center')}>
                  {inTools && <LayoutGrid className="size-[1.4rem] shrink-0 lg:hidden" weight="fill" aria-hidden="true" />}
                  <LayoutGrid className={cn('size-[1.4rem] shrink-0', inTools && 'max-lg:hidden')} weight="bold" aria-hidden="true" />
                  <span className={cn('line-clamp-2 lg:line-clamp-1', small && 'lg:sr-only')}>{t.shell.studyTitle}</span>
                </button>
              </li>
            </ul>
          </nav>
          <div className={cn('ms-auto flex items-center gap-0.5', !focusing && 'lg:ms-0 lg:mt-auto lg:flex-wrap lg:pt-4', small && !focusing && 'lg:flex-col')}>
            <Streak />
            <FocusButton />
            <span className={cn('flex items-center gap-0.5 max-lg:hidden', small && !focusing && 'lg:flex-col')}><ThemeToggle /><LanguageToggle /></span>
            <AccountMenu />
          </div>
        </div>
      </header>
      <div className="min-w-0">
        <FocusBar />
        <main id="main" className={cn(studying ? 'px-4 pb-4 pt-2 sm:px-6 sm:pt-4' : full ? 'print:p-0' : 'mx-auto max-w-5xl px-4 pb-16 pt-6 sm:px-8 sm:pt-9 low:pt-6 print:max-w-none print:p-0')}>
          <div className={cn(full && 'has-[p]:px-4 has-[p]:pt-4 sm:has-[p]:px-8')}>
            <ClassReminders />
            <RecoveryBanner />
            <OfflineBar />
          </div>
          <div key={pathname} className="page-in">
            <Outlet />
          </div>
        </main>
      </div>
      {!focusing && !studying && <JobsChip above={!noTabs} />}

      <CreateSheet open={sheet === 'create'} onClose={() => setSheet(null)} />
      <StudySheet open={sheet === 'study'} onClose={() => setSheet(null)} />
    </div>
  );
};
