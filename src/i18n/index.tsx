import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Dict } from './en';
import { isLocale, isRtl, localeFromBrowser, type Locale } from '@shared/locales';
import { storage } from '@/lib/storage';

// Each language is its own file, and only the student's is downloaded: `loadDict`
// runs before the first render (main.tsx), and again when they pick another one.
const LOADERS: Record<Locale, () => Promise<Dict>> = {
  en: () => import('./en').then((m) => m.en),
  he: () => import('./he').then((m) => m.he),
  ar: () => import('./ar').then((m) => m.ar),
  ru: () => import('./ru').then((m) => m.ru),
};
const loaded = new Map<Locale, Dict>();
export const loadDict = async (locale: Locale): Promise<Dict> => {
  const dict = loaded.get(locale) ?? await LOADERS[locale]();
  loaded.set(locale, dict);
  return dict;
};

const KEY = 'bw.locale';

export const initialLocale = (): Locale => {
  const saved = storage.get(KEY);
  if (isLocale(saved)) return saved;
  return localeFromBrowser(typeof navigator !== 'undefined' ? navigator.language : undefined);
};

interface I18n {
  locale: Locale;
  dir: 'ltr' | 'rtl';
  t: Dict;
  setLocale: (l: Locale) => void;
  /** Picked, but its file isn't on this device yet and can't be downloaded now. */
  later: Locale | null;
}

const Ctx = createContext<I18n | null>(null);

/** `initial` must already be loaded (see main.tsx). */
export const I18nProvider = ({ initial, children }: { initial: Locale; children: ReactNode }) => {
  const [lang, setLang] = useState<{ locale: Locale; t: Dict }>(() => ({ locale: initial, t: loaded.get(initial)! }));
  // Tapping two languages quickly: the last one wins, whichever file arrives first.
  const wanted = useRef(initial);
  const [later, setLater] = useState<Locale | null>(null);

  const setLocale = useCallback((l: Locale) => {
    wanted.current = l;
    loadDict(l).then(
      (t) => {
        if (wanted.current !== l) return;
        setLater(null);
        // Remembered only now: starting in a language that isn't on the device would not start at all.
        storage.set(KEY, l);
        setLang((cur) => (cur.locale === l ? cur : { locale: l, t }));
      },
      (err) => { console.warn(`Language "${l}" could not be loaded`, err); if (wanted.current === l) setLater(l); },
    );
  }, []);
  // The connection is back: now it can be downloaded.
  useEffect(() => {
    if (!later) return;
    const again = () => setLocale(later);
    window.addEventListener('online', again);
    return () => window.removeEventListener('online', again);
  }, [later, setLocale]);

  useEffect(() => {
    document.documentElement.lang = lang.locale;
    document.documentElement.dir = isRtl(lang.locale) ? 'rtl' : 'ltr';
  }, [lang.locale]);

  const value = useMemo<I18n>(() => ({ locale: lang.locale, dir: isRtl(lang.locale) ? 'rtl' : 'ltr', t: lang.t, setLocale, later }), [lang, setLocale, later]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
};

export const useI18n = () => {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider');
  return ctx;
};

/** Shorthand for the current dictionary. */
export const useT = () => useI18n().t;
