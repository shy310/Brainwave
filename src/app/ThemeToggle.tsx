import { Moon, Sun } from '@/ui/icons';
import { useT } from '@/i18n';
import { cn } from '@/lib/cn';
import { useTheme } from './ThemeProvider';

/**
 * Light or dark in one tap, from the top bar: a little switch whose knob
 * carries the sun across to the moon. "Match my device" stays in Settings.
 */
export const ThemeToggle = () => {
  const t = useT();
  const { theme, setTheme } = useTheme();
  const dark = theme === 'dark' || (theme === 'system' && typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  return (
    <button type="button" role="switch" aria-checked={dark} aria-label={t.settings.themeDark} title={dark ? t.settings.themeLight : t.settings.themeDark}
      onClick={() => setTheme(dark ? 'light' : 'dark')}
      className={cn('relative flex h-10 w-[4.25rem] shrink-0 items-center rounded-full p-1 shadow-[inset_0_2px_4px_rgb(11_37_89/0.15)] transition-colors duration-300',
        dark ? 'bg-brand-800' : 'bg-accent-200')}>
      {/* The far side shows what you'd switch to. */}
      <Moon className={cn('absolute end-2 size-4 text-brand-700 transition-opacity duration-200', dark && 'opacity-0')} weight="fill" aria-hidden="true" />
      <Sun className={cn('absolute start-2 size-4 text-accent-300 transition-opacity duration-200', !dark && 'opacity-0')} weight="fill" aria-hidden="true" />
      <span aria-hidden="true" className={cn('theme-knob flex size-8 items-center justify-center rounded-full bg-white shadow-[var(--shadow-soft)]',
        dark && 'translate-x-[1.75rem] rtl:-translate-x-[1.75rem]')}>
        {dark ? <Moon key="m" className="tab-pop size-[18px] text-brand-700" weight="fill" /> : <Sun key="s" className="tab-pop size-[18px] text-accent-500" weight="fill" />}
      </span>
    </button>
  );
};
