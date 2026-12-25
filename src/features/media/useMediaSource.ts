import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { useI18n } from '@/i18n';
import { useFailed } from '@/lib/useFailed';
import { loadMistakes } from '@/features/weak/mistakeRepo';
import { openMistakes } from '@shared/mistakes';
import { findTopic } from '@shared/curriculum';
import { lectureMaterial } from '@shared/quotes';
import type { MediaFocus, MediaOrigin, MediaSource } from '@shared/media';
import { lectureRepo, transcriptOf } from '@/features/lectures/repo';

export interface ResolvedSource { source: MediaSource; origin: MediaOrigin; /** Headings of the lecture's notes, and the quiz questions the student got wrong in it. */ parts: string[]; wrong: MediaFocus['wrong'] }

/** Turns `?topic=` or `?lecture=` into a media source; null means "type a request". */
export const useMediaSource = () => {
  const { locale } = useI18n();
  const [params, setParams] = useSearchParams();
  const topicId = params.get('topic');
  const lectureId = params.get('lecture');
  const [resolved, setResolved] = useState<ResolvedSource | null>(null);
  const [loading, setLoading] = useState(Boolean(lectureId));
  /** The lecture isn't there any more. */
  const [missing, setMissing] = useState(false);
  const { failed, failOr, attempt, retry } = useFailed();

  useEffect(() => {
    setResolved(null);
    setMissing(false);
    if (topicId) {
      const ref = findTopic(topicId);
      if (ref) setResolved({ source: { topicId }, origin: { type: 'topic', ref: topicId, label: ref.topic.title[locale] }, parts: [], wrong: [] });
      return;
    }
    if (!lectureId) return;
    let alive = true;
    setLoading(true);
    Promise.all([lectureRepo.get(lectureId), loadMistakes().catch(() => [])]).then(([l, mistakes]) => {
      if (!alive) return;
      if (!l) { setMissing(true); return; }
      const transcript = transcriptOf(l);
      const notes = l.notes ? [l.notes.summary, ...l.notes.sections.map((s) => `${s.heading}: ${s.points.join(' ')}`)].join('\n') : '';
      const text = lectureMaterial({ notes, transcript, slides: l.slides_text });
      const title = l.title || l.notes?.title || 'Lecture';
      if (notes.length + transcript.length + (l.slides_text?.length ?? 0) >= 20) setResolved({ source: { lecture: { title, text } }, origin: { type: 'lecture', ref: l.id, label: title },
        parts: [...new Set(l.notes?.sections.map((s) => s.heading.trim()).filter(Boolean) ?? [])],
        wrong: openMistakes(mistakes.filter((m) => m.lectureId === l.id)).slice(0, 6).map(({ question: q }) => ({ question: q.prompt.slice(0, 400), answer: q.answer.slice(0, 300) })) });
    }).catch((e) => { if (alive) failOr(() => setMissing(true))(e); }).finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [topicId, lectureId, locale, attempt, failOr]);

  return { resolved, loading, missing, failed: failed && Boolean(lectureId), retry, startWith: params.get('focus'), clear: () => setParams({}) };
};
