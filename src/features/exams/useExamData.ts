import { useCallback, useEffect, useMemo, useState } from 'react';
import { useFailed } from '@/lib/useFailed';
import { useI18n } from '@/i18n';
import { localDay } from '@shared/activity';
import { daysUntil, examPlan, learnedSoFar, rankLectures, readiness, type Exam } from '@shared/exam';
import type { CardState } from '@shared/srs';
import { lectureTitle } from '@/features/lectures/title';
import { lectureRepo, type StudyLecture } from '@/features/lectures/repo';
import { reviewCards, reviewRepo } from '@/features/lectures/reviews';
import { examLectures } from './examRepo';
import { askedStore, weakLectures } from './asked';

/** Everything an exam needs from the study data: its lectures, flashcard knowledge, readiness. */
export const useStudyPool = () => {
  const { t, locale } = useI18n();
  const [pool, setPool] = useState<StudyLecture[] | null>(null);
  const [states, setStates] = useState<Map<string, CardState>>(new Map());
  const { failed, fail, attempt, retry } = useFailed({ fresh: true });
  useEffect(() => {
    Promise.all([lectureRepo.studyMaterial('all'), reviewRepo.list()])
      .then(([p, s]) => { setPool(p); setStates(s); })
      .catch(fail);
  }, [attempt, fail]);
  const title = useCallback((l: Pick<StudyLecture, 'title' | 'created_at'>) => lectureTitle(l, t.lectures.untitled, locale), [t, locale]);
  return { pool, states, title, failed, retry };
};

/** An exam's lectures (the likely topics first, when there's a prediction), what was gone over, and the plan for the days left. */
export const planFor = (exam: Exam, lectures: StudyLecture[], states: Map<string, CardState>, title: (l: StudyLecture) => string, today = localDay(), asked = askedStore.of(exam.id)) => {
  const all = lectures.map((l) => l.id);
  const ids = exam.prediction ? rankLectures(all, exam.prediction.topics) : all;
  const seen = new Map<string, (number | undefined)[]>();
  const cards = reviewCards(lectures, title), now = Date.now();
  for (const c of cards) seen.set(c.lectureId, [...(seen.get(c.lectureId) ?? []), states.get(c.key)?.first]);
  const learned = learnedSoFar(ids.map((id) => ({ id, firstSeen: seen.get(id) ?? [] })), exam.learned, (ms) => localDay(new Date(ms)));
  return { ids, learned, days: ids.length ? examPlan(ids, today, exam.date, learned, { weak: weakLectures(ids, asked), due: cards.filter((c) => (states.get(c.key)?.due ?? Infinity) <= now).length }) : [] };
};

export const examStatus = (exam: Exam, pool: StudyLecture[], states: Map<string, CardState>, title: (l: StudyLecture) => string, today = localDay()) => {
  const lectures = examLectures(exam, pool);
  const cards = reviewCards(lectures, title);
  const known = cards.filter((c) => (states.get(c.key)?.box ?? 0) >= 2).length;
  return { lectures, cards: cards.length, known, ready: readiness(cards.length, known, exam.bestScore), days: daysUntil(exam.date, today) };
};

export const useExamStatus = (exam: Exam | null | undefined) => {
  const { pool, states, title } = useStudyPool();
  return useMemo(() => (exam && pool ? { ...examStatus(exam, pool, states, title), pool, title, states } : null), [exam, pool, states, title]);
};
