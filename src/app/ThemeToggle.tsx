import { useT } from '@/i18n';
import { MoonSign, Sign, SunSign } from './Sign';
import { useTheme } from './ThemeProvider';

/** Light or dark in one tap. "Match my device" stays in Settings. */
export const ThemeToggle = () => {
  const t = useT();
  const { theme, setTheme } = useTheme();
  const dark = theme === 'dark' || (theme === 'system' && typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  return (
    <button type="button" role="switch" aria-checked={dark} aria-label={t.settings.themeDark} title={dark ? t.settings.themeLight : t.settings.themeDark}
      onClick={() => setTheme(dark ? 'light' : 'dark')} className="menu-key flex size-10 shrink-0 items-center justify-center rounded-xl">
      <Sign name={dark ? 'sun' : 'moon'}>{dark ? <SunSign className="size-5" /> : <MoonSign className="size-5" />}</Sign>
    </button>
  );
};
