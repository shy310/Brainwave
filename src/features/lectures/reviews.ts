import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { storage } from '@/lib/storage';
import { allRows } from '@/lib/allRows';
import { useReturns } from '@/lib/useReturns';
import { withCopy } from '@/lib/copies';
import { isConnectionError } from '@/lib/connection';
import { saveRow, waiting } from '@/lib/outbox';
import { cardKey, dueCount, review, type CardState, type Rating } from '@shared/srs';
import type { StudyLecture } from './repo';
import { track } from '@/features/stats/activity';

const DEMO_KEY = 'bw.cardReviews';
const readDemo = (): Record<string, CardState> => {
  try { return JSON.parse(storage.get(DEMO_KEY) ?? '{}') as Record<string, CardState>; } catch { return {}; }
};

interface Row { card_key: string; lecture_id: string; box: number; due_at: string; reviews: number; lapses: number; last_at: string; first_at: string }
const fromRow = (r: Row): CardState => ({
  key: r.card_key, lectureId: r.lecture_id, box: r.box, due: Date.parse(r.due_at), reviews: r.reviews, lapses: r.lapses,
  last: Date.parse(r.last_at), first: Date.parse(r.first_at),
});
const toRow = (s: CardState) => ({
  card_key: s.key, lecture_id: s.lectureId, box: s.box, due_at: new Date(s.due).toISOString(), reviews: s.reviews,
  lapses: s.lapses, last_at: new Date(s.last).toISOString(), first_at: new Date(s.first).toISOString(),
});

/** Flashcard review schedules. In Supabase, or this browser in demo mode. */
export const reviewRepo = {
  async list(): Promise<Map<string, CardState>> {
    if (!supabase) return new Map(Object.entries(readDemo()));
    const db = supabase;
    const rows = await withCopy('reviews', async () => {
      const { data, error } = await allRows<Row>((from, to) => db.from('card_reviews').select('card_key, lecture_id, box, due_at, reviews, lapses, last_at, first_at').order('card_key').range(from, to));
      // No connection isn't "nothing reviewed yet": treating every card as new would overwrite real progress.
      if (error && isConnectionError(error)) throw error;
      if (error) console.warn('Card reviews unavailable (migration 0010 not run?)', error.message);
      return data ?? [];
    });
    const all = new Map(rows.map((r) => [r.card_key, fromRow(r)]));
    // Answers the server doesn't have yet.
    for (const { table, row } of Object.values(waiting().rows)) {
      if (table !== 'card_reviews') continue;
      const mine = fromRow(row as unknown as Row);
      if (mine.last >= (all.get(mine.key)?.last ?? 0)) all.set(mine.key, mine);
    }
    return all;
  },

  async save(s: CardState) {
    if (!supabase) { storage.set(DEMO_KEY, JSON.stringify({ ...readDemo(), [s.key]: s })); return; }
    saveRow('card_reviews', toRow(s));
  },
};

/** A flashcard with what's needed to schedule it. */
export interface ReviewCard { key: string; lectureId: string; lectureTitle: string; front: string; back: string }

/** Every flashcard of these lectures, de-duplicated by key. */
export const reviewCards = (lectures: StudyLecture[], title: (l: StudyLecture) => string): ReviewCard[] => {
  const seen = new Set<string>();
  const out: ReviewCard[] = [];
  for (const l of lectures) {
    for (const c of l.flashcards?.cards ?? []) {
      const key = cardKey(l.id, c.front);
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ key, lectureId: l.id, lectureTitle: title(l), front: c.front, back: c.back });
    }
  }
  return out;
};

/** The last answer, so a slip can be taken back: what the card was before it. */
let last: { key: string; before: CardState | undefined } | null = null;
/** A card taken back is answered again; it still counts once in the day's activity. */
let counted: string | null = null;

/** Record a rating now and return the new state. */
export const rate = async (states: Map<string, CardState>, card: { key: string; lectureId: string }, rating: Rating) => {
  last = { key: card.key, before: states.get(card.key) };
  const next = review(last.before, rating, Date.now(), card.key, card.lectureId);
  states.set(card.key, next);
  if (counted !== card.key) track({ cards: 1 });
  counted = null;
  await reviewRepo.save(next);
  return next;
};

/**
 * Take back the last answer. The card is as it was before; a card that was new
 * is stored as due now, because a stored answer can't be unstored offline.
 */
export const unrate = async (states: Map<string, CardState>, card: { key: string; lectureId: string }) => {
  if (last?.key !== card.key) return;
  const now = Date.now();
  const { before } = last;
  last = null;
  counted = card.key;
  if (before) states.set(card.key, before); else states.delete(card.key);
  // The time of taking it back, so it wins over the answer it replaces.
  await reviewRepo.save(before ? { ...before, last: now } : { key: card.key, lectureId: card.lectureId, box: 0, due: now, reviews: 0, lapses: 0, last: now, first: now });
};

/** Record a rating from a game or a lecture, loading the review history once per page (kept in `states`). */
export const rateFrom = (states: { current: Promise<Map<string, CardState>> | null }, card: { key: string; lectureId: string }, rating: Rating) => {
  states.current ??= reviewRepo.list();
  return states.current.then((st) => rate(st, card, rating).then(() => st), (err: unknown) => {
    states.current = null; // try again with the next card
    console.warn('Review history not available, so this answer was not counted', err);
    return null;
  });
};

/** Take back the last answer given through `rateFrom`. */
export const unrateFrom = (states: { current: Promise<Map<string, CardState>> | null }, card: { key: string; lectureId: string }) =>
  (states.current ?? Promise.resolve(null)).then((st) => (st ? unrate(st, card).then(() => st) : null), () => null);

/** How many flashcards are due for review now, across all lectures. Null while that isn't known: loading, or the list couldn't be loaded. */
export const useDueCount = () => {
  const [due, setDue] = useState<number | null>(null);
  const returns = useReturns();
  useEffect(() => {
    let alive = true;
    void import('./repo').then(({ lectureRepo }) => Promise.all([lectureRepo.studyMaterial('all'), reviewRepo.list()]))
      .then(([lectures, states]) => { if (alive) setDue(dueCount(reviewCards(lectures, (l) => l.title), states, Date.now())); })
      .catch(() => { if (alive) setDue(null); });
    return () => { alive = false; };
  }, [returns]);
  return due;
};
