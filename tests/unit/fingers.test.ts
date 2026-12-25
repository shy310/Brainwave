import { describe, expect, it } from 'vitest';
import { LOCALES } from '../../shared/locales';
import { seeded } from '../../shared/numbers';
import { EASY_FINGER_QUESTIONS, FINGER_QUESTIONS } from '../../src/features/game/fingerQuestions';
import { FINGER_TEXTS } from '../../src/features/game/fingerTexts';
import { asQuestion, canPlay, fingerRound, ROUND } from '../../src/features/game/fingers';
import type { Question } from '../../shared/learn';

const ask = (n: number, over: Partial<Question> = {}): Question => ({ kind: 'choice', prompt: `Question ${n}?`, options: ['yes', 'no', 'maybe', 'never'], correctIndex: 1, answer: 'no', accepted: [], check: '', hint: '', explanation: 'Because.', ...over });

describe('fingers up', () => {
  it('has the same questions in every language, each with three different answers', () => {
    for (const l of LOCALES) {
      expect(FINGER_QUESTIONS[l]).toHaveLength(FINGER_QUESTIONS.en.length);
      expect(EASY_FINGER_QUESTIONS[l]).toHaveLength(EASY_FINGER_QUESTIONS.en.length);
      for (const q of [...FINGER_QUESTIONS[l], ...EASY_FINGER_QUESTIONS[l]]) { expect(new Set(q.options).size).toBe(3); expect(q.explanation.length).toBeGreaterThan(30); }
      expect(FINGER_TEXTS[l].steps).toHaveLength(3);
    }
  });
  it('keeps to sums that are true', () => {
    expect(100 * 1.2 * 0.8).toBeCloseTo(96);
    expect(0.5 + 10.5).toBe(11);
    expect((23 * 22) / 2).toBe(253);
    let none = 1; for (let i = 0; i < 23; i++) none *= (365 - i) / 365;
    expect(1 - none).toBeGreaterThan(0.5); expect(1 - none).toBeLessThan(0.52);
  });
  it('takes at most five questions, mixed, and the right answer stays right', () => {
    const all = Array.from({ length: 12 }, (_, i) => ask(i));
    for (let s = 0; s < 40; s++) {
      const round = fingerRound(all, seeded(`f${s}`));
      expect(round).toHaveLength(ROUND);
      expect(new Set(round.map((q) => q.prompt)).size).toBe(ROUND);
      for (const q of round) expect(q.options[q.correctIndex]).toBe('no');
    }
    const first = FINGER_QUESTIONS.en.map(asQuestion);
    expect(new Set(Array.from({ length: 40 }, (_, s) => fingerRound(first, seeded(`g${s}`))[0].correctIndex)).size).toBe(3);
  });
  it('leaves out what can’t be shown on one hand', () => {
    const odd = [ask(1, { kind: 'open', options: [] }), ask(2, { options: ['a', 'b', 'c', 'd', 'e', 'f'] }), ask(3, { correctIndex: -1 }), ask(4)];
    expect(fingerRound(odd).map((q) => q.prompt)).toEqual(['Question 4?']);
    expect(canPlay(odd)).toBe(false);
    expect(canPlay([ask(1), ask(2), ask(3)])).toBe(true);
    expect(canPlay(null)).toBe(false);
  });
});
