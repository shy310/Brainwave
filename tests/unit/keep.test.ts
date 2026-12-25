import { describe, expect, it } from 'vitest';
import { LESSON_EXAMPLES, fullLesson } from '../../shared/examples/lessons';
import { PODCAST_EXAMPLES } from '../../shared/examples/podcasts';
import { episodeAsLecture, lessonAsLecture, prepareCards, type KeepCard } from '../../shared/keep';
import { FlashcardsSchema, NotesSchema } from '../../shared/lectures';
import { LOCALES } from '../../shared/locales';
import { preparePodcast } from '../../shared/podcast';
import { checkEquation, prepareLesson } from '../../shared/videoLesson';

const check = (cards: KeepCard[] | undefined) => prepareCards(cards, { clean: (s) => s.trim(), isTrue: checkEquation, inLanguage: () => true });
const card = (front: string, back = 'Because.', check = ''): KeepCard => ({ front, back, check });

describe('the cards that come with a video or an episode', () => {
  for (const l of LOCALES) {
    it(`${l}: the examples keep all of theirs, and become a lecture the app can show`, () => {
      const lesson = prepareLesson(fullLesson(LESSON_EXAMPLES[l]), l).lesson;
      const { script } = preparePodcast(PODCAST_EXAMPLES[l], { locale: l });
      expect(lesson.cards).toHaveLength(LESSON_EXAMPLES[l].cards!.length);
      expect(script.cards).toHaveLength(PODCAST_EXAMPLES[l].cards!.length);
      expect(check(lesson.cards).problems).toEqual([]);
      expect(check(script.cards).problems).toEqual([]);
      for (const made of [lessonAsLecture(lesson), episodeAsLecture(script, l)]) {
        expect(NotesSchema.safeParse(made.notes).error).toBeUndefined();
        expect(FlashcardsSchema.safeParse(made.flashcards).error).toBeUndefined();
        const text = JSON.stringify(made);
        // Stage directions stay behind.
        expect(text).not.toMatch(/\{-?[a-z]\w*(>[\d.,]+)?\}/);
        expect(text).not.toContain('undefined');
      }
    });
  }

  it('drops false maths, repeats and questions that lean on the video, and says why', () => {
    const { cards, problems } = check([
      card('What is 3 × 4?', '13', '3*4 = 13'), card('What did the video say about osmosis?'), card('מה למדנו בסרטון?'), card('Что было в этом видео?'), card('ماذا تعلمنا في الفيديو؟'),
      card('Why does ice float?'), card('why does ice float?'), card('', 'x'), card('x', ''),
    ]);
    expect(cards.map((c) => c.front)).toEqual(['Why does ice float?']);
    expect(problems.join('\n')).toContain('"3*4 = 13" is false');
    expect(problems.filter((p) => p.includes('only makes sense right after'))).toHaveLength(4);
  });
  it('a lesson word inside another word is no reason to drop a card', () => {
    expect(check([card('What is an episodic memory?'), card('מה קורה בפרקטל?'), card('How do video codecs save space?')]).cards).toHaveLength(3);
  });
  it('a script isn’t written again only because its cards are bad', () => {
    const good = fullLesson(LESSON_EXAMPLES.en);
    expect(prepareLesson({ ...good, cards: [] }, 'en').problems).toEqual([]);
    expect(prepareLesson({ ...good, cards: undefined }, 'en').lesson.cards).toEqual([]);
    const greeted = { ...good, cards: [], scenes: good.scenes.map((s, i) => (i ? s : { ...s, say: 'Hello! {car} Today we look at speed.' })) };
    expect(prepareLesson(greeted, 'en').problems.join('\n')).toContain('"cards" is empty');
  });
  it('without cards there is no empty deck', () => {
    const lesson = prepareLesson(fullLesson({ ...LESSON_EXAMPLES.en, cards: [] }), 'en').lesson;
    expect('flashcards' in lessonAsLecture(lesson)).toBe(false);
  });
});
