import type { Flashcards, Notes } from '@shared/lectures';
import type { Quiz } from '@shared/learn';
import type { Share } from './groupsRepo';

/*
 * What a classmate shared is drawn on everyone's screen. The app only ever sends sound notes, cards and quizzes, but the
 * database takes any JSON from a member, and one broken item would take the group's page down for all of them. A part that
 * can't be drawn is left out. It's kept loose on purpose: notes of an older version are fine.
 */
type Any = Record<string, unknown>;
const text = (v: unknown): v is string => typeof v === 'string';
const list = (v: unknown, each: (x: Any) => boolean, needed = true) => (v === undefined || v === null ? !needed : Array.isArray(v) && v.every((x) => x !== null && x !== undefined && each(x as Any)));
const strings = (v: unknown, needed = true) => list(v, (x) => text(x), needed);

const notes = (n: Any) => text(n.summary) && list(n.sections, (s) => text(s.heading) && strings(s.points))
  && list(n.keyTerms, (k) => text(k.term) && text(k.definition)) && strings(n.reminders)
  && list(n.practice, (p) => text(p.question) && text(p.answer), false) && strings(n.mistakes, false) && strings(n.topics, false);
const cards = (f: Any) => list(f.cards, (c) => text(c.front) && text(c.back));
const quiz = (q: Any) => list(q.questions, (x) => text(x.prompt) && strings(x.options) && text(x.answer) && text(x.explanation)
  && typeof x.correctIndex === 'number' && (x.kind !== 'choice' || x.correctIndex in (x.options as string[])) && strings(x.accepted, false) && strings(x.moreHints, false) && strings(x.whyNot, false));

const picture = (v: Any) => typeof v === 'object' && text(v.title) && text(v.fn) && Number.isFinite(v.xMin) && Number.isFinite(v.xMax)
  && strings(v.items) && Array.isArray(v.rows) && v.rows.every((r) => strings(r)) && (v.kind !== 'table' || v.rows.length > 0);

const part = <T>(v: T | null, ok: (x: Any) => boolean): T | null => (v && typeof v === 'object' && ok(v as Any) ? v : null);

export const soundShare = (s: Share): Share => {
  const n = part<Notes>(s.notes, notes);
  return {
    ...s, title: text(s.title) ? s.title : '', flashcards: part<Flashcards>(s.flashcards, cards), quiz: part<Quiz>(s.quiz, quiz),
    // Only a picture that can't be drawn goes; the words around it stay.
    notes: n && { ...n, sections: n.sections.map((x) => (x.visual && !picture(x.visual) ? { ...x, visual: undefined } : x)) },
  };
};
