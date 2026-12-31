import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { LogOut, Settings } from '@/ui/icons';
import { useAuth } from '@/features/auth/AuthProvider';
import { useT } from '@/i18n';
import { LanguageToggle } from './LanguageToggle';
import { ThemeToggle } from './ThemeToggle';

/** Click/keyboard-operable account menu (not hover-only). */
export const AccountMenu = () => {
  const t = useT();
  const { profile, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const name = (profile?.display_name || '?').trim();
  // A letter that is only a small line, like י or ا, looks like a mark by itself: then the first two.
  const initial = [...name].slice(0, /^[יוןاأإآ]/.test(name) ? 2 : 1).join('').toUpperCase();

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDoc); document.removeEventListener('keydown', onKey); };
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t.nav.account}
        onClick={() => setOpen(o => !o)}
        className="account-key flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-600 font-bold text-white hover:bg-brand-500"
      >
        {initial}
      </button>
      {open && (
        <div role="menu" className="absolute end-0 top-12 z-50 w-60 rounded-xl border-[1.5px] border-line bg-surface p-1.5 text-fg shadow-[var(--shadow-float)] animate-pop-in lg:fixed lg:bottom-4 lg:start-[15rem] lg:end-auto lg:top-auto">
          <div className="px-3 py-2 text-sm">
            <p className="truncate font-medium">{profile?.display_name}</p>
          </div>
          <div className="flex items-center gap-1 border-b-[1.5px] border-line px-1 pb-1.5 mb-1.5 lg:hidden"><ThemeToggle /><LanguageToggle /></div>
          <Link role="menuitem" to="/settings" onClick={() => setOpen(false)}
            className="flex items-center gap-2 rounded-xl px-3 py-3 hover:bg-surface-2">
            <Settings className="size-5" aria-hidden="true" /> {t.nav.settings}
          </Link>
          <button role="menuitem" type="button" onClick={() => { setOpen(false); signOut(); }}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-3 text-rose-600 hover:bg-surface-2 dark:text-rose-300">
            <LogOut className="size-5 rtl:rotate-180" aria-hidden="true" /> {t.nav.signOut}
          </button>
        </div>
      )}
    </div>
  );
};
