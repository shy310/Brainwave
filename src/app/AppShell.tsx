import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Outlet, Link, useLocation, useNavigate, useNavigation } from 'react-router';
import { MessageCircle, Plus, Search } from '@/ui/icons';
import { useT } from '@/i18n';
import { Drop } from '@/ui/Logo';
import { reducedMotion } from '@/ui/motion';
import { TOOL_META } from '@/ui/tools';
import { cn } from '@/lib/cn';
import { ASK, NAV, activeItem } from './nav';
import { Streak } from './Streak';
import { CreateSheet } from './CreateSheet';
import { AccountMenu } from './AccountMenu';
import { PLACE_SIGNS, Sign } from './Sign';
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

/** On its own page already: the same tap goes to the top, as in other apps. A link to where one is does nothing by itself. */
const toTop = (to: string) => () => { if (window.location.pathname === to) window.scrollTo({ top: 0, behavior: reducedMotion() ? 'instant' : 'smooth' }); };

/**
 * The app's frame. The pages are white sheets on Wave's pale blue; the menu stands on the blue beside them, with
 * something new, the five places, and the student's own things at the bottom. On a phone the places are a bar at the
 * bottom, and a line on top has the day's streak, Wave to ask, finding things and the account. While a question or a
 * card is open (`useStudying`) all of it is away. Wave lives over every page (Wave.tsx).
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
  // The menu answers the click at once, also while the page is still on its way.
  const here = activeItem(useNavigation().location?.pathname ?? pathname);
  // The mark behind the place where one is: it slides from the one to the other. Moved by hand, so it is there before the first paint.
  const list = useRef<HTMLDivElement>(null), mark = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const box = list.current, el = mark.current;
    if (!box || !el) return;
    const put = () => {
      const on = box.querySelector<HTMLElement>('[aria-current="page"] [data-mark]'), wide = window.matchMedia('(min-width: 64rem)').matches;
      const at = wide ? on?.closest('li') : on;
      if (!at?.offsetParent) { el.style.opacity = '0'; return; }
      // Where it stands in the list, without the 2 px that a pressed key is lower for a moment.
      let x = 0, y = 0;
      for (let n: HTMLElement | null = at; n && n !== box; n = n.offsetParent as HTMLElement | null) { x += n.offsetLeft; y += n.offsetTop; }
      // From nowhere it appears where it belongs; only from a place does it slide.
      const slide = el.style.opacity === '1' && el.dataset.wide === String(wide);
      el.style.transition = slide ? '' : 'none';
      Object.assign(el.style, { width: `${at.offsetWidth}px`, height: `${at.offsetHeight}px`, transform: `translate(${x}px, ${y}px)`, opacity: '1' });
      el.dataset.wide = String(wide);
    };
    put();
    const watch = new ResizeObserver(put);
    watch.observe(box);
    return () => watch.disconnect();
  });
  const [making, setMaking] = useState(false);
  const bare = focusing || studying;

  const AskSign = (here === ASK && PLACE_SIGNS.tutor) || MessageCircle;

  return (
    <div className={cn('min-h-dvh lg:grid', !bare && 'lg:bg-ground', bare ? 'lg:grid-cols-1' : small ? 'lg:grid-cols-[5rem_minmax(0,1fr)]' : 'lg:grid-cols-[14.5rem_minmax(0,1fr)]',
      bare || noTabs ? 'pb-[env(safe-area-inset-bottom)]' : 'pb-[calc(4.25rem+env(safe-area-inset-bottom))] lg:pb-0')}>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-4 focus:py-2">
        {t.nav.skip}
      </a>
      <header data-small={small || undefined} hidden={studying} className={cn('app-menu group/menu sticky top-0 z-[31] print:hidden max-lg:bg-bg', focusing && 'lg:static lg:border-b lg:border-line')}>
        <div data-rail={(small && !focusing) || undefined} className={cn('flex h-14 items-center gap-1 px-4 sm:px-6', !focusing && 'lg:fixed lg:inset-y-0 lg:start-0 lg:h-auto lg:flex-col lg:items-stretch lg:overflow-y-auto lg:px-4 lg:py-4 low:py-3',
          !focusing && (small ? 'lg:w-20' : 'lg:w-[14.5rem]'))}>
          <Link to="/" onClick={toTop('/')} aria-label={t.nav.home} dir="ltr" className={cn('flex shrink-0 items-center gap-2 press lg:mb-4 lg:px-2 low:mb-2 lg:rtl:justify-end', small && !focusing && 'lg:justify-center lg:rtl:justify-center')}>
            <Sign name="drop"><Drop className="h-8 w-7 shrink-0" /></Sign>
            <span aria-hidden="true" className={cn('text-xl font-extrabold tracking-tight max-[26.1875rem]:hidden', small && !focusing && 'lg:hidden')}>BrainWave</span>
          </Link>
          <nav aria-label={t.nav.main} className={cn('tab-bar max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-40 max-lg:border-t-[1.5px] max-lg:border-line max-lg:bg-surface max-lg:pb-[env(safe-area-inset-bottom)]', focusing ? 'hidden' : noTabs && 'max-lg:hidden')}>
            <div ref={list} className="relative">
            <span ref={mark} aria-hidden="true" className="nav-mark pointer-events-none absolute left-0 top-0 rounded-full bg-surface-2 opacity-0 lg:rounded-xl lg:bg-surface" />
            <ul className="grid h-[4.25rem] grid-cols-5 lg:flex lg:h-auto lg:flex-col lg:gap-1">
              <li className="order-3 flex items-center justify-center lg:order-none lg:mb-3 low:mb-2">
                <button type="button" onClick={() => setMaking(true)} aria-label={t.shell.create} title={t.shell.create}
                  className="press flex size-13 items-center justify-center gap-2 rounded-xl bg-brand-600 text-[1.0625rem] font-bold text-white hover:bg-brand-700 lg:h-12 lg:w-full lg:rounded-xl">
                  <Sign name="new"><Plus className="size-6 lg:size-5" weight="bold" aria-hidden="true" /></Sign>
                  <span aria-hidden="true" className={cn('max-lg:hidden', small && 'lg:hidden')}>{t.shell.create}</span>
                </button>
              </li>
              {NAV.map((item, i) => {
                const Icon = TOOL_META[item.tool].icon, on = item === here, Open = (on && PLACE_SIGNS[item.tool]) || Icon;
                return (
                  <li key={item.to} className={cn('flex lg:h-12 low:h-11', item === ASK ? 'max-lg:hidden' : i < 2 ? 'order-1' : 'order-4', 'lg:order-none')}>
                    <Link to={item.to} onClick={toTop(item.to)} aria-current={on ? 'page' : undefined} title={small ? item.label(t) : undefined}
                      className={cn('press group/key relative flex w-full flex-col items-center justify-center gap-1 px-1 text-center text-[min(0.75rem,3.5vw)] font-semibold leading-[1.15] lg:flex-row lg:justify-start lg:gap-3 lg:rounded-xl lg:px-3 lg:text-start lg:text-[1.03125rem]',
                        small && 'lg:justify-center', on ? 'text-link lg:font-bold lg:text-fg' : 'text-muted hover:text-fg lg:text-fg lg:hover:bg-fg/6')}>
                      <span data-mark className="flex h-8 w-14 shrink-0 items-center justify-center rounded-full lg:h-auto lg:w-auto"><Sign name={item.tool} still={!on}><Open className={cn('size-6 shrink-0', on && 'text-link')} weight={on ? 'fill' : 'bold'} aria-hidden="true" /></Sign></span>
                      <span className={cn('line-clamp-1', small && 'lg:sr-only')}>{item.label(t)}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            </div>
          </nav>
          <div className={cn('ms-auto flex items-center gap-1', !focusing && 'lg:ms-0 lg:mt-auto lg:pt-4', !focusing && (small ? 'lg:flex-col' : 'menu-keys lg:grid lg:grid-cols-5 lg:justify-items-center lg:gap-x-0 lg:gap-y-2'))}>
            <Streak />
            {!focusing && <>
              <Link to={ASK.to} aria-label={ASK.label(t)} title={ASK.label(t)} aria-current={here === ASK ? 'page' : undefined} className={cn('menu-key flex size-10 items-center justify-center rounded-xl lg:hidden', here === ASK && 'bg-surface-2 text-link')}>
                <Sign name="tutor" still={here !== ASK}><AskSign className="size-6" weight={here === ASK ? 'fill' : 'bold'} aria-hidden="true" /></Sign>
              </Link>
              <Link to="/search" aria-label={t.nav.find} title={t.nav.find} aria-keyshortcuts="Control+K Meta+K" className="menu-key flex size-10 items-center justify-center rounded-xl"><Sign name="search"><Search className="size-5" aria-hidden="true" /></Sign></Link>
            </>}
            <FocusButton />
            <span className={cn('flex items-center gap-1 max-lg:hidden', !focusing && (small ? 'lg:flex-col' : 'lg:contents'))}><ThemeToggle /><LanguageToggle /></span>
            <AccountMenu />
          </div>
        </div>
      </header>
      <div className={cn('min-w-0', !bare && 'lg:min-h-[calc(100dvh-1.5rem)] lg:rounded-[var(--radius-card)] lg:bg-bg lg:my-3 lg:me-3 lg:overflow-x-clip print:m-0')}>
        <FocusBar />
        {!bare && <JobsChip line />}
        <main id="main" className={cn(studying ? 'px-4 pb-4 pt-2 sm:px-6 sm:pt-4' : full ? 'print:p-0' : 'mx-auto max-w-5xl px-4 pb-16 pt-6 sm:px-8 sm:pt-8 low:pt-6 print:max-w-none print:p-0')}>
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
      {!bare && <JobsChip />}

      <CreateSheet open={making} onClose={() => setMaking(false)} />
    </div>
  );
};
