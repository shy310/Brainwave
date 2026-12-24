import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useFailed } from '@/lib/useFailed';
import { useI18n } from '@/i18n';
import { lectureTitle } from '@/features/lectures/title';
import { lectureRepo, type StudyLecture } from '@/features/lectures/repo';
import { buildGame, shuffle, type GameQuestion } from './game';

/**
 * The questions for a game, from the lectures in a folder. `next()` deals them
 * in a shuffled order and starts over when they run out, so a long game never
 * runs dry.
 */
export const useDeck = (folder: string, lectures?: string[]) => {
  const { t, locale } = useI18n();
  const [pool, setPool] = useState<StudyLecture[] | null>(null);
  const { failed, fail, attempt, retry } = useFailed();
  useEffect(() => { lectureRepo.studyMaterial(folder).then(setPool).catch(fail); }, [folder, attempt, fail]);
  const title = useCallback((l: StudyLecture) => lectureTitle(l, t.lectures.untitled, locale), [t, locale]);
  const only = lectures?.join(',');
  const deck = useMemo<GameQuestion[]>(() => {
    if (!pool) return [];
    const ids = only ? new Set(only.split(',')) : null;
    return buildGame(ids ? pool.filter((l) => ids.has(l.id)) : pool, title, Math.random, 500);
  }, [pool, title, only]);
  const order = useRef<number[]>([]);

  const next = useCallback((): number => {
    if (!order.current.length) order.current = shuffle(deck.map((_, i) => i), Math.random);
    return order.current.shift()!;
  }, [deck]);
  const reset = useCallback(() => { order.current = []; }, []);

  return { loading: !pool, failed, retry, deck, next, reset };
};
