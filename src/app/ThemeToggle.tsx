import { Moon, Sun } from '@/ui/icons';
import { useT } from '@/i18n';
import { useTheme } from './ThemeProvider';

/** Light or dark in one tap. "Match my device" stays in Settings. */
export const ThemeToggle = () => {
  const t = useT();
  const { theme, setTheme } = useTheme();
  const dark = theme === 'dark' || (theme === 'system' && typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  const Icon = dark ? Sun : Moon;
  return (
    <button type="button" role="switch" aria-checked={dark} aria-label={t.settings.themeDark} title={dark ? t.settings.themeLight : t.settings.themeDark}
      onClick={() => setTheme(dark ? 'light' : 'dark')} className="menu-key flex size-10 shrink-0 items-center justify-center rounded-xl">
      <Icon className="size-5" weight="bold" aria-hidden="true" />
    </button>
  );
};
