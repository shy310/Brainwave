import { lazy, Suspense, useMemo } from 'react';
import { Link } from 'react-router';
import { useI18n } from '@/i18n';
import { useAuth } from '@/features/auth/AuthProvider';
import { played, shelves } from '@/features/game/shelf';
import { HOME_TEXTS } from './homeTexts';

// The drawings are at the bottom of the page: they come after everything else.
const Games = lazy(() => import('@/features/game/scenes/Four'));

/** Games are a break: last on the page, and small. */
export const Break = () => {
  const { t, locale } = useI18n();
  const { profile } = useAuth(), tx = HOME_TEXTS[locale];
  const front = useMemo(() => shelves(profile?.grade, played.get()).front, [profile?.grade]);
  return (
    <section aria-labelledby="pause" className="grid gap-x-10 gap-y-4 border-t-[1.5px] border-line pt-7 lg:grid-cols-[12rem_minmax(0,1fr)]">
      <div>
        <h2 id="pause" className="text-xl font-extrabold">{tx.pause}</h2>
        <p className="mt-1 text-[0.9375rem] text-muted">{tx.pauseBody}</p>
        <Link to="/play" className="inline-flex min-h-10 items-center text-[0.9375rem] font-semibold text-link hover:underline">{t.home.fun.playTitle}</Link>
      </div>
      <Suspense fallback={<div className="min-h-32" />}><Games games={front} /></Suspense>
    </section>
  );
};
