import { useEffect, useState } from 'react';
import { Flame } from '@/ui/icons';
import { useT } from '@/i18n';
import { Sticker } from '@/ui/Sticker';
import { activityRepo } from '@/features/stats/activity';
import { localDay, streaks } from '@shared/activity';

/** Your streak as a sticker in the top bar: real days only; nothing shows before the first one. */
export const StreakSticker = () => {
  const t = useT();
  const [days, setDays] = useState<number | null>(null);
  useEffect(() => {
    activityRepo.list(60).then((d) => setDays(streaks(d, localDay()).current)).catch(() => setDays(null));
  }, []);
  if (!days) return null;
  return <Sticker icon={Flame} tone="sun" label={t.week.streak(days)}>{days}</Sticker>;
};
