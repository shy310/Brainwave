import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { storage } from '@/lib/storage';
import { pressedAt } from './signs';

export type Theme = 'light' | 'dark' | 'system';
const KEY = 'bw.theme';

const Ctx = createContext<{ theme: Theme; setTheme: (t: Theme) => void } | null>(null);

const apply = (theme: Theme) => {
  const dark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  const root = document.documentElement;
  const opened = Boolean(root.dataset.themed);
  root.dataset.themed = '1';
  if (root.classList.contains('dark') === dark) return;
  // Ease between light and dark instead of a sudden flash (only when it actually changes after load).
  if (opened && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const from = pressedAt();
    if (from && document.visibilityState === 'visible' && document.startViewTransition) {
      // The new light flows over the page from the button that was pressed.
      const { x, y } = from, far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      const t = document.startViewTransition(() => { root.classList.toggle('dark', dark); });
      t.ready.then(() => root.animate([{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${far}px at ${x}px ${y}px)` }],
        { duration: 520, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' })).catch(() => { /* it was skipped: the page is simply there */ });
      return;
    }
    root.classList.add('theme-fade');
    window.setTimeout(() => root.classList.remove('theme-fade'), 320);
  }
  root.classList.toggle('dark', dark);
};

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const [theme, setThemeState] = useState<Theme>(() => (storage.get(KEY) as Theme) || 'system');

  useEffect(() => {
    apply(theme);
    if (theme !== 'system') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => apply('system');
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [theme]);

  const setTheme = (t: Theme) => { setThemeState(t); storage.set(KEY, t); };
  return <Ctx.Provider value={{ theme, setTheme }}>{children}</Ctx.Provider>;
};

export const useTheme = () => {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
};
