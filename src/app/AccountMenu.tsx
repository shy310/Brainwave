import { useRef, useState } from 'react';
import { Link } from 'react-router';
import { LogOut, Settings } from '@/ui/icons';
import { useAuth } from '@/features/auth/AuthProvider';
import { useT } from '@/i18n';
import { Pop, menuKeys } from '@/ui/Pop';
import { LanguageToggle } from './LanguageToggle';
import { ThemeToggle } from './ThemeToggle';

/** Click/keyboard-operable account menu (not hover-only). */
export const AccountMenu = () => {
  const t = useT();
  const { profile, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const close = (back: boolean) => { setOpen(false); if (back) button.current?.focus(); };
  const name = (profile?.display_name || '?').trim();
  // A letter that is only a small line, like י or ا, looks like a mark by itself: then the first two.
  const initial = [...name].slice(0, /^[יוןاأإآ]/.test(name) ? 2 : 1).join('').toUpperCase();

  return (
    <>
      <button
        ref={button}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t.nav.account}
        onClick={() => setOpen(o => !o)}
        className="account-key flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-600 font-bold text-white hover:bg-brand-500"
      >
        {initial}
      </button>
      <Pop anchor={button} open={open} onClose={close} align="end" role="menu" label={t.nav.account} focus='[role="menuitem"]' className="w-60 p-1.5">
        <div role="none" onKeyDown={menuKeys}>
          <p className="truncate px-3 py-2 text-sm font-medium"><bdi>{profile?.display_name}</bdi></p>
          <div className="flex items-center gap-1 border-b-[1.5px] border-line px-1 pb-1.5 mb-1.5 lg:hidden"><ThemeToggle /><LanguageToggle /></div>
          <Link role="menuitem" to="/settings" onClick={() => setOpen(false)}
            className="flex items-center gap-2 rounded-xl px-3 py-3 outline-none hover:bg-surface-2 focus-visible:bg-surface-2">
            <Settings className="size-5" aria-hidden="true" /> {t.nav.settings}
          </Link>
          <button role="menuitem" type="button" onClick={() => { setOpen(false); signOut(); }}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-3 text-rose-600 outline-none hover:bg-surface-2 focus-visible:bg-surface-2 dark:text-rose-300">
            <LogOut className="size-5 rtl:rotate-180" aria-hidden="true" /> {t.nav.signOut}
          </button>
        </div>
      </Pop>
    </>
  );
};
