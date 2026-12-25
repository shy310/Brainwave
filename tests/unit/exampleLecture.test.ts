import { describe, expect, it } from 'vitest';
import { EXAMPLE_LECTURES } from '../../shared/examples/lecture';
import { FlashcardsSchema, NotesSchema, QuizSchema, sanitizeNoteVisual } from '../../shared/lectures';
import { findQuotes } from '../../shared/lectureQuotes';
import { LOCALES } from '../../shared/locales';

const SCRIPT = { en: /[a-z]/i, he: /[א-ת]/, ar: /[ء-ي]/, ru: /[а-я]/i };

describe.each(LOCALES)('the example lecture (%s)', (locale) => {
  const l = EXAMPLE_LECTURES[locale];
  const all = JSON.stringify(l);
  it('fits what the app saves, and its pictures can be drawn', () => {
    expect(NotesSchema.safeParse(l.notes).success).toBe(true);
    expect(QuizSchema.safeParse(l.quiz).success).toBe(true);
    expect(FlashcardsSchema.safeParse(l.flashcards).success).toBe(true);
    const visuals = l.notes.sections.flatMap((s) => s.visual ?? []);
    expect(visuals).toHaveLength(2);
    for (const v of visuals) expect(sanitizeNoteVisual(v)).toEqual(v);
  });
  it('has one right answer to each question, not always in the same place', () => {
    for (const q of l.quiz.questions) {
      expect(new Set(q.options).size).toBe(4);
      expect(q.answer).toBe(q.options[q.correctIndex]);
    }
    expect(new Set(l.quiz.questions.map((q) => q.correctIndex)).size).toBeGreaterThan(2);
    expect(new Set(l.flashcards.cards.map((c) => c.back)).size).toBe(l.flashcards.cards.length);
  });
  it('shows for each question the very words of the talk that hold the answer', () => {
    for (const q of l.quiz.questions) expect(findQuotes([q.from!], { segments: l.segments })).toEqual({ found: [{ words: q.from!.replace(/\.$/, ''), start: 0 }], invented: false });
  });
  it('gives the study\'s numbers the same way in the talk, the notes and the quiz', () => {
    const talk = l.segments[0].text;
    for (const n of ['1885', '2006', '83', '71', '40', '61']) expect(talk).toContain(n);
    const [, reread, recalled] = l.notes.sections.flatMap((s) => (s.visual?.kind === 'table' ? s.visual.rows : []));
    expect(reread.slice(1)).toEqual(['83%', '40%']);
    expect(recalled.slice(1)).toEqual(['71%', '61%']);
  });
  it('is written in its own language and has the same parts as the others', () => {
    expect(l.title).toMatch(SCRIPT[locale]);
    if (locale !== 'en') expect(all.replace(/"[a-zA-Z]+":|"(flow|table|choice)"/g, '')).not.toMatch(/[a-z]{3}/);
    const en = EXAMPLE_LECTURES.en;
    expect(l.quiz.questions.map((q) => q.correctIndex)).toEqual(en.quiz.questions.map((q) => q.correctIndex));
    expect(l.flashcards.cards).toHaveLength(en.flashcards.cards.length);
    expect(l.notes.sections.map((s) => s.points.length)).toEqual(en.notes.sections.map((s) => s.points.length));
  });
});
