import { lazy, Suspense } from 'react';
import { Link, useParams } from 'react-router';
import { useI18n } from '@/i18n';
import { useTheme } from '@/app/ThemeProvider';
import { useGameNames } from './useGameNames';
import { WORDS, lecture, type Lang } from './content';
import './design.css';

// Each design is its own download.
const DESIGNS: Record<string, ReturnType<typeof lazy<React.ComponentType<DesignProps>>>> = {
  1: lazy(() => import('./One')), 2: lazy(() => import('./Two')), 3: lazy(() => import('./Three')), 4: lazy(() => import('./four/Four')),
};
const Start = lazy(() => import('./Start'));
const PAGES = ['home', 'lecture', 'games'] as const;
export type DesignPageName = (typeof PAGES)[number];
export interface DesignProps { page: DesignPageName; lang: Lang; w: (typeof WORDS)['en']; doc: ReturnType<typeof lecture>; names: ReturnType<typeof useGameNames>; to: (page: DesignPageName) => string }

/** Three designs to choose from (docs/redesign/PROGRESS.md). Temporary: goes away once the app has its new design. */
const DesignPage = () => {
  const { n = '', page: raw } = useParams();
  const { locale, setLocale } = useI18n();
  const { theme, setTheme } = useTheme();
  const names = useGameNames();
  const lang: Lang = locale === 'he' ? 'he' : 'en';
  const page = PAGES.find((p) => p === raw) ?? 'home';
  const Design = (DESIGNS as Partial<typeof DESIGNS>)[n];
  const dark = theme === 'dark' || (theme === 'system' && document.documentElement.classList.contains('dark'));
  const he = lang === 'he';
  const pageNames = he ? { home: 'בית', lecture: 'הרצאה', games: 'משחקים' } : { home: 'Home', lecture: 'Lecture', games: 'Games' };
  return (
    <div className="design" lang={lang} dir={he ? 'rtl' : 'ltr'}>
      <nav className="design-switch" aria-label={he ? 'מעבר בין העיצובים' : 'Switch design'}>
        <Link to="/design" aria-current={Design ? undefined : 'page'}>{he ? 'עיצוב' : 'Design'}</Link>
        <span className="set">{['1', '2', '3', '4'].map((k) => <Link key={k} to={`/design/${k}/${page}`} aria-current={k === n ? 'page' : undefined}>{k}</Link>)}</span>
        {Design && <span className="set">{PAGES.map((p) => <Link key={p} to={`/design/${n}/${p}`} aria-current={p === page ? 'page' : undefined}>{pageNames[p]}</Link>)}</span>}
        <span className="end">
          <button type="button" onClick={() => setLocale(he ? 'en' : 'he')} lang={he ? 'en' : 'he'}>{he ? 'EN' : 'עב'}</button>
          <button type="button" onClick={() => setTheme(dark ? 'light' : 'dark')}>{dark ? (he ? 'בהיר' : 'Light') : (he ? 'כהה' : 'Dark')}</button>
        </span>
      </nav>
      <Suspense fallback={<div style={{ minHeight: '100vh' }} />}>
        {Design ? <Design key={n} page={page} lang={lang} w={WORDS[lang]} doc={lecture(lang)} names={names} to={(p) => `/design/${n}/${p}`} /> : <Start lang={lang} />}
      </Suspense>
    </div>
  );
};
export default DesignPage;
