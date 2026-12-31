import { useCallback, useEffect, useState } from 'react';
import { useFailed } from '@/lib/useFailed';
import { useI18n } from '@/i18n';
import { lectureTitle } from '@/features/lectures/title';
import { lectureRepo, type StudyLecture } from '@/features/lectures/repo';
import { reviewRepo } from '@/features/lectures/reviews';
import { buildGame, type GameQuestion } from '@/features/game/game';
import { cardRests, fixedMistakes, isResting, isWeakCard, openMistakes, type Mistake } from '@shared/mistakes';
import type { CardState } from '@shared/srs';
import { loadMistakes, resetMistakes } from './mistakeRepo';

export interface WeakSpots {
  /** To practise now. */
  mistakes: Mistake[]; cards: GameQuestion[];
  /** Right the last time: they come back after a rest. */
  resting: { mistakes: Mistake[]; cards: GameQuestion[] };
  /** Missed questions that are sorted out by now, the newest first. */
  fixed: Mistake[];
  states: Map<string, CardState>;
  /** Names of the lectures that are still there. */
  titles: Map<string, string>;
}

/** The weak spots: what's on the list, and short practice rounds until they stick. */
export const useWeakSpots = () => {
  const { t, locale } = useI18n();
  const [data, setData] = useState<WeakSpots | null>(null);
  const { failed, fail, attempt, retry } = useFailed({ fresh: true });
  const load = useCallback(() => {
    Promise.all([loadMistakes(), lectureRepo.studyMaterial('all'), reviewRepo.list()]).then(([ms, pool, states]) => {
      const title = (l: StudyLecture) => lectureTitle(l, t.lectures.untitled, locale);
      const cards = buildGame(pool, title, Math.random, 500).filter((g) => g.card && isWeakCard(states.get(g.card.key)));
      const now = Date.now(), open = openMistakes(ms), rests = (g: GameQuestion) => cardRests(states.get(g.card!.key)!, now);
      setData({
        mistakes: open.filter((m) => !isResting(m, now)), cards: cards.filter((g) => !rests(g)),
        resting: { mistakes: open.filter((m) => isResting(m, now)), cards: cards.filter(rests) },
        fixed: fixedMistakes(ms), states, titles: new Map(pool.map((l) => [l.id, title(l)])),
      });
    }).catch(fail);
  }, [t, locale, fail]);
  useEffect(() => {
    if (attempt) resetMistakes(); // another device may have changed them
    load();
    window.addEventListener('bw-mistakes', load);
    return () => window.removeEventListener('bw-mistakes', load);
  }, [load, attempt]);
  return { data, failed, retry };
};
