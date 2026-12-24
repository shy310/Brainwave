import { useCallback, useEffect, useState } from 'react';
import { useFailed } from '@/lib/useFailed';
import { useI18n } from '@/i18n';
import { lectureTitle } from '@/features/lectures/title';
import { lectureRepo, type StudyLecture } from '@/features/lectures/repo';
import { reviewRepo } from '@/features/lectures/reviews';
import { buildGame, type GameQuestion } from '@/features/game/game';
import { isWeakCard, openMistakes, type Mistake } from '@shared/mistakes';
import type { CardState } from '@shared/srs';
import { loadMistakes } from './mistakeRepo';

/** The weak spots: what's on the list, and short practice rounds until they stick. */
export const useWeakSpots = () => {
  const { t, locale } = useI18n();
  const [data, setData] = useState<{ mistakes: Mistake[]; cards: GameQuestion[]; states: Map<string, CardState> } | null>(null);
  const { failed, fail, attempt, retry } = useFailed();
  const load = useCallback(() => {
    Promise.all([loadMistakes(), lectureRepo.studyMaterial('all'), reviewRepo.list()]).then(([ms, pool, states]) => {
      const title = (l: StudyLecture) => lectureTitle(l, t.lectures.untitled, locale);
      const cards = buildGame(pool, title, Math.random, 500).filter((g) => g.card && isWeakCard(states.get(g.card.key)));
      setData({ mistakes: openMistakes(ms), cards, states });
    }).catch(fail);
  }, [t, locale, fail]);
  useEffect(() => {
    load();
    window.addEventListener('bw-mistakes', load);
    return () => window.removeEventListener('bw-mistakes', load);
  }, [load, attempt]);
  return { data, failed, retry };
};
