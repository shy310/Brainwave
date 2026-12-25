import { useI18n, useT } from '@/i18n';
import { SHELF_TEXTS } from '@/features/game/shelfTexts';
import type { FreeGame } from '@/features/game/shelf';

/** The app's own names and texts, so the designs show the real thing. */
export const useGameNames = () => {
  const t = useT(), { locale } = useI18n();
  return { t, shelf: SHELF_TEXTS[locale], game: (g: FreeGame): { name: string; body: string } => t.game[g] };
};
