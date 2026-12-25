// A lecture that says what the example episode and the example lesson say, in each language, and both made from it.
import { fullLesson, LESSON_EXAMPLES } from '../../shared/examples/lessons';
import { PODCAST_EXAMPLES } from '../../shared/examples/podcasts';
import { prepareLesson } from '../../shared/videoLesson';
import type { Locale } from '../../shared/locales';

const words = (s: string) => s.split(/\s+/).length;

export const seed = (locale: Locale) => {
  const episode = PODCAST_EXAMPLES[locale], lesson = prepareLesson(fullLesson(LESSON_EXAMPLES[locale]), locale).lesson;
  const quotes = (cards: { back: string }[] = []) => cards.map((c) => c.back.replace(/\$[^$]*\$/g, '').trim()).filter((b) => words(b) >= 5);
  const heard = quotes(episode.cards), shown = quotes(lesson.cards);
  const said = [...heard, ...shown];
  const segments = said.map((q, i) => ({ start: i * 65, text: `${episode.lines[i].text} ${q} ${episode.lines[i + 5].text}` }));
  const origin = { type: 'lecture', ref: 'lec1', label: episode.title };
  const base = { origin, locale, created_at: '2026-12-01T10:00:00.000Z' };
  return {
    heard, shown,
    lecture: { id: 'lec1', title: episode.title, source: 'record', language: locale, status: 'ready', duration_sec: said.length * 65, segments, slides_text: null,
      notes: { title: episode.title, summary: episode.lines[1].text, mode: 'detailed', sections: [], keyTerms: [], reminders: [] }, quiz: null, flashcards: null, created_at: '2026-11-30T10:00:00.000Z', updated_at: '' },
    media: [
      { id: 'pod1', kind: 'podcast', title: episode.title, ...base, script: { ...episode, lines: episode.lines.map((l, i) => ({ ...l, from: heard[(i - 1) / 4] ?? '' })) } },
      { id: 'vid1', kind: 'video', title: lesson.title, ...base, script: { ...lesson, scenes: lesson.scenes.map((s, i) => ({ ...s, from: shown[i - 1] ?? '' })) } },
    ],
  };
};
