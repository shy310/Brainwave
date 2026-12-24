// What stays after a video or a podcast: a few flashcards the AI writes together with the script,
// and the lecture a student can save them as, so that it comes back in Review.
import { z } from 'zod';
import type { Flashcards, Notes, Segment } from './lectures.js';
import type { PodcastScript } from './podcast.js';
import type { LessonScene, VideoLesson } from './videoLesson.js';
import type { Locale } from './locales.js';
import { spoken } from './speech.js';

export const MAX_KEEP_CARDS = 6;
const text = (max: number) => z.string().max(max).default('').catch('');
export const KeepCardSchema = z.object({
  front: text(300), back: text(500),
  /** The calculation behind the answer, as plain maths ("3*4 = 12"), for the checker. */
  check: text(160),
});
export type KeepCard = z.infer<typeof KeepCardSchema>;
/** One bad card must not lose the whole script. */
export const KeepCardsSchema = z.array(KeepCardSchema).max(12).default([]).catch([]);

/** Asked for in both prompts. */
export const KEEP_CARDS_PROMPT = `"cards": 3–5 flashcards for remembering this next week. "front" is one clear question that makes sense to someone who has not just watched or listened: name the thing, never "this", "here", "the video" or "the episode". "back" is the answer in at most 20 words, with the reason if it is short. Ask about the main idea and the usual mistake, not about names of people in the example or other details. When the answer is a computed number, put the calculation in "check" as plain maths, like "3*4 = 12".`;

/** Words that only make sense right after watching. */
const POINTS_BACK = /\b(?:the|this) (?:video|episode|podcast|lesson)\b|(?:ב|ה)(?:סרטון|פרק|פודקאסט)(?=[\s,.?!]|$)|(?:هذا|هذه|في) (?:الفيديو|الحلقة|البودكاست)|(?:это[мт]|наш\S*) (?:видео|выпуск\S*|подкаст\S*)/iu;

/**
 * Keep the cards that can stand on their own and are true. `isTrue` is the app's equation checker.
 * A script isn't written again for a bad card alone: the card is left out. When it is written again
 * anyway, `problems` goes along.
 */
export const prepareCards = (raw: KeepCard[] | undefined, o: { clean: (s: string) => string; isTrue: (check: string) => boolean | null; inLanguage: (s: string) => boolean }): { cards: KeepCard[]; problems: string[] } => {
  const problems: string[] = [];
  const seen = new Set<string>();
  let cards = (raw ?? []).map((c) => ({ front: o.clean(c.front), back: o.clean(c.back), check: c.check.trim() })).filter((c, i) => {
    if (!c.front || !c.back || seen.has(c.front.toLowerCase())) return false;
    seen.add(c.front.toLowerCase());
    if (c.check && o.isTrue(c.check) === false) { problems.push(`Card ${i + 1}: "${c.check}" is false. Compute it again and correct the card.`); return false; }
    if (POINTS_BACK.test(c.front)) { problems.push(`Card ${i + 1} only makes sense right after watching or listening: "${c.front.slice(0, 80)}". Name the thing itself.`); return false; }
    return true;
  }).slice(0, MAX_KEEP_CARDS);
  if (cards.length && !o.inLanguage(cards.map((c) => `${c.front} ${c.back}`).join(' '))) { problems.push('The cards are in the wrong language.'); cards = []; }
  if (!cards.length && !problems.length) problems.push('"cards" is empty: write 3–5 flashcards.');
  return { cards, problems };
};

export interface KeptLecture { title: string; segments: Segment[]; notes: Notes; flashcards?: Flashcards }

const deckOf = (cards: KeepCard[] | undefined): Pick<KeptLecture, 'flashcards'> => (cards?.length ? { flashcards: { cards: cards.map(({ front, back }) => ({ front, back })) } } : {});
const chaptersOf = <T,>(list: T[], name: (x: T) => string): { name: string; of: T[] }[] => {
  const out: { name: string; of: T[] }[] = [];
  for (const x of list) { if (name(x) || !out.length) out.push({ name: name(x), of: [x] }); else out[out.length - 1].of.push(x); }
  return out;
};
const pair = (a: string, b: string) => (b ? `${a} — ${b}` : a);

/** What a scene leaves in the notes: what stood on the board, or, for a drawing, what was said about it. */
const scenePoints = (s: LessonScene): string[] => {
  if (s.kind === 'compare') return [];
  if (s.kind === 'term') return [pair(s.heading, s.items[0]?.text || spoken(s.say))];
  if (s.kind === 'bars') return s.items.map((i) => pair(i.text, `${i.value} ${i.note}`.trim()));
  if (['math', 'timeline', 'flow', 'cycle', 'list', 'sentence'].includes(s.kind) && s.items.length) return s.items.map((i) => pair(i.text, i.note));
  return [spoken(s.say)];
};

/** A video lesson as a lecture: its board as notes, its words as the transcript, its cards as flashcards. No AI. */
export const lessonAsLecture = (lesson: VideoLesson): KeptLecture => {
  const recap = lesson.scenes.findLast((s) => s.kind === 'recap');
  const summary = (recap?.items.map((i) => i.text) ?? []).map((t) => (/[.!?؟]$/.test(t) ? t : `${t}.`)).join(' ') || spoken((recap ?? lesson.scenes[lesson.scenes.length - 1]).say);
  const teaching = lesson.scenes.filter((s) => !['hook', 'question', 'place', 'recap'].includes(s.kind));
  const sections = teaching.map((s): Notes['sections'][number] => {
    const compare = s.kind === 'compare' && s.items.length > 0;
    const points = scenePoints(s).filter(Boolean).slice(0, 15).map((p) => p.slice(0, 1500));
    return {
      heading: (s.heading || s.chapter).slice(0, 200),
      points: points.length ? points : [spoken(s.say)],
      ...(compare ? { visual: { kind: 'table' as const, title: '', items: [], rows: [[0, 1].map((i) => s.columns[i] ?? ''), ...s.items.slice(0, 6).map((i) => [i.text, i.note])], fn: '', xMin: 0, xMax: 0 } } : {}),
    };
  });
  return {
    title: lesson.title,
    segments: chaptersOf(lesson.scenes, (s) => s.chapter).map((c) => ({ start: 0, text: [c.name, ...c.of.map((s) => spoken(s.say))].filter(Boolean).join('\n\n') })),
    notes: {
      title: lesson.title, summary: summary.slice(0, 3000),
      sections: (sections.length ? sections : [{ heading: lesson.title, points: lesson.scenes.map((s) => spoken(s.say)).filter(Boolean).slice(0, 15) }]).slice(0, 20),
      keyTerms: lesson.scenes.filter((s) => s.kind === 'term' && s.heading && s.items[0]?.text).map((s) => ({ term: s.heading.slice(0, 200), definition: s.items[0].text })),
      reminders: [],
    },
    ...deckOf(lesson.cards),
  };
};

const REMEMBER: Record<Locale, string> = { en: 'Worth remembering', he: 'כדאי לזכור', ar: 'يستحق أن تتذكره', ru: 'Стоит запомнить' };
/** An episode as a lecture: what to remember as notes, the talk as the transcript, its cards as flashcards. */
export const episodeAsLecture = (p: PodcastScript, locale: Locale): KeptLecture => {
  const takeaways = p.takeaways?.length ? p.takeaways : [p.title];
  return {
    title: p.title,
    segments: chaptersOf(p.lines, (l) => l.chapter).map((c) => ({ start: 0, text: [c.name, ...c.of.map((l) => `${p.hosts[l.speaker]?.name}: ${l.text}`)].filter(Boolean).join('\n\n') })),
    notes: { title: p.title, summary: takeaways[0], sections: [{ heading: REMEMBER[locale], points: takeaways }], keyTerms: [], reminders: [] },
    ...deckOf(p.cards),
  };
};
