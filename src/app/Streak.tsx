import { useEffect, useState } from 'react';
import { Flame } from '@/ui/icons';
import { useT } from '@/i18n';
import { activityRepo } from '@/features/stats/activity';
import { localDay, streaks } from '@shared/activity';

/** Days in a row, as a small number in the menu: real days only, and nothing at all when there are none. */
export const Streak = () => {
  const t = useT();
  const [days, setDays] = useState<number | null>(null);
  useEffect(() => {
    activityRepo.list(60).then((d) => setDays(streaks(d, localDay()).current)).catch(() => setDays(null));
  }, []);
  if (!days) return null;
  return (
    <span role="img" aria-label={t.week.streak(days)} title={t.week.streak(days)} className="flex h-10 items-center gap-1 px-2 font-bold tabular-nums lg:col-span-full lg:justify-self-start">
      <Flame className="size-5 text-accent-400 max-lg:text-accent-500" aria-hidden="true" /><span aria-hidden="true">{days}</span>
    </span>
  );
};
