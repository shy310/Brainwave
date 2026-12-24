import { describe, expect, it } from 'vitest';
import { pickWarmUp } from '../../src/features/home/warmUp';
import { cardKey, type CardState } from '../../shared/srs';
import type { StudyLecture } from '../../src/features/lectures/repo';
import type { Mistake } from '../../shared/mistakes';
import type { Question } from '../../shared/learn';

const seeded = (seed = 1) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const NOW = Date.parse('2026-12-24T10:00:00Z');
const lecture = (id: string, day: number, n = 4, quiz: unknown[] = []) => ({
  id, title: id, created_at: `2026-12-0${day}T10:00:00Z`, status: 'ready', folder_id: null,
  flashcards: { cards: Array.from({ length: n }, (_, i) => ({ front: `${id}${i}?`, back: `${id} answer ${i}` })) }, quiz: quiz.length ? { questions: quiz } : null,
}) as unknown as StudyLecture;
const quiz = (prompt: string) => ({ kind: 'choice', prompt, options: ['x', 'y'], correctIndex: 1, answer: 'y', accepted: [], hint: '', explanation: '' }) as unknown as Question;
const mistake = (prompt: string, lectureId: string) => ({ key: prompt, lectureId, question: quiz(prompt), wrong: 1, streak: 0, lastWrong: 1, resolved: false }) as Mistake;
const state = (id: string, front: string, due: number): [string, CardState] => { const key = cardKey(id, front); return [key, { key, lectureId: id, box: 1, due, reviews: 1, lapses: 0, last: 1, first: 1 } as CardState]; };
const pick = (pool: StudyLecture[], states: [string, CardState][] = [], ms: Mistake[] = []) => pickWarmUp(pool, new Map(states), ms, (l) => l.title, NOW, seeded());

describe('the warm-up on Home', () => {
  it('asks what was missed, what is due and what is new, from different lectures', () => {
    const qs = pick([lecture('a', 1), lecture('b', 2), lecture('c', 3)], [state('b', 'b1?', NOW - 1000)], [mistake('missed?', 'a')]);
    expect(qs.map((q) => q.lectureId)).toEqual(['a', 'b', 'c']);
    expect(qs[0].prompt).toBe('missed?');
    expect(qs[1].prompt).toBe('b1?');
    expect(qs[2].from).toBe('c');
  });

  it('takes wrong answers only from the same lecture, and never the right one twice', () => {
    for (const q of pick([lecture('a', 1), lecture('b', 2)])) {
      expect(new Set(q.options).size).toBe(3);
      expect(q.options.every((o) => o.startsWith(q.lectureId!))).toBe(true);
      expect(q.options[q.correct]).toBe(q.prompt.replace(/(\d)\?/, ' answer $1'));
    }
  });

  it('leaves out cards seen lately, texts too long for the bubble and fronts with two answers', () => {
    const l = lecture('a', 1, 6);
    l.flashcards!.cards[0].front = 'long '.repeat(50);
    l.flashcards!.cards[1].back = 'long '.repeat(50);
    l.flashcards!.cards[2].front = l.flashcards!.cards[3].front;
    expect(pick([l])).toEqual([]); // two cards left is not a warm-up
    const seen = lecture('b', 1, 4);
    expect(pick([seen], ['b0?', 'b1?'].map((f) => state('b', f, NOW + 9e8)))).toEqual([]);
  });

  it('asks nothing without enough material', () => {
    expect(pick([])).toEqual([]);
    expect(pick([lecture('a', 1, 2)])).toEqual([]);
  });

  it('fills up from one lecture when there is only one', () => {
    const qs = pick([lecture('a', 1, 4, [quiz('q1?')])]);
    expect(qs).toHaveLength(3);
    expect(new Set(qs.map((q) => q.prompt)).size).toBe(3);
  });
});
