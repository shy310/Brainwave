import { describe, expect, it } from 'vitest';
import { REST_MS, cardRests, fixedMistakes, isFixed, isResting, isWeakCard, mistakeKey, openMistakes, recordAnswer, weakSession, type Mistake } from '../../shared/mistakes';

const q = (prompt: string) => ({ kind: 'choice', prompt, options: ['a', 'b'], correctIndex: 0, answer: 'a', accepted: [], check: '', hint: '', explanation: 'x' }) as never;

describe('weak spots', () => {
  it('a miss adds a question; a right answer to a new question leaves nothing', () => {
    expect(recordAnswer(undefined, q('Q1'), 'l1', true, 1)).toBeUndefined();
    const m = recordAnswer(undefined, q('Q1'), 'l1', false, 5)!;
    expect(m).toMatchObject({ lectureId: 'l1', wrong: 1, streak: 0, lastWrong: 5, resolved: false, key: mistakeKey('l1', 'Q1') });
  });

  it('right twice within minutes is not enough: after a right answer it rests, and only then counts again', () => {
    let m = recordAnswer(undefined, q('Q'), null, false, 1000, 'b')!;
    expect(m.picked).toBe('b');
    expect(isResting(m, 1000)).toBe(false);
    m = recordAnswer(m, q('Q'), null, true, 2000)!;
    expect(isResting(m, 2000)).toBe(true);
    // Practised again while it rests: nothing changes.
    expect(recordAnswer(m, q('Q'), null, true, 3000)).toBe(m);
    const later = 2000 + REST_MS;
    expect(isResting(m, later)).toBe(false);
    expect(recordAnswer(m, q('Q'), null, true, later)!.resolved).toBe(true);
    // Forgotten after all: it doesn't rest, and starts over.
    const again = recordAnswer(m, q('Q'), null, false, later, 'c')!;
    expect(again).toMatchObject({ wrong: 2, streak: 0, picked: 'c', resolved: false });
    expect(isResting(again, later)).toBe(false);
  });

  it('putting a question aside is not the same as knowing it', () => {
    const m = recordAnswer(undefined, q('Q'), null, false, 1)!;
    expect(isFixed({ ...m, resolved: true })).toBe(false);
    expect(isFixed({ ...m, streak: 2, resolved: true })).toBe(true);
  });

  it('answers kept before there was a rest still count', () => {
    const old = { key: 'k', lectureId: null, question: q('Q'), wrong: 1, streak: 1, lastWrong: 1, resolved: false } as Mistake;
    expect(isResting(old, 2)).toBe(false);
    expect(recordAnswer(old, q('Q'), null, true, 2)!.resolved).toBe(true);
  });

  it('two right answers in a row clear it; a miss in between starts over', () => {
    let m = recordAnswer(undefined, q('Q'), null, false, 1)!;
    m = recordAnswer(m, q('Q'), null, true, 2)!;
    expect(m.resolved).toBe(false);
    m = recordAnswer(m, q('Q'), null, false, 3)!;
    expect(m).toMatchObject({ wrong: 2, streak: 0, resolved: false });
    m = recordAnswer(m, q('Q'), null, true, 4)!;
    m = recordAnswer(m, q('Q'), null, true, 4 + REST_MS)!;
    expect(m.resolved).toBe(true);
    expect(recordAnswer(m, q('Q'), null, false, 6)!.resolved).toBe(false); // missed again: back on the list
  });

  it('keys are stable and ignore case and spaces at the ends', () => {
    expect(mistakeKey('l', ' What is X? ')).toBe(mistakeKey('l', 'what is x?'));
    expect(mistakeKey('l', 'A')).not.toBe(mistakeKey('m', 'A'));
  });

  it('weak flashcards are forgotten ones not yet known well', () => {
    const s = (box: number, lapses: number) => ({ key: 'k', lectureId: 'l', box, due: 0, reviews: 3, lapses, last: 0, first: 0 });
    expect(isWeakCard(s(0, 1))).toBe(true);
    expect(isWeakCard(s(1, 2))).toBe(true);
    expect(isWeakCard(s(3, 2))).toBe(false);
    expect(isWeakCard(s(0, 0))).toBe(false);
    expect(isWeakCard(undefined)).toBe(false);
    // Right once: it waits for its day. Forgotten: it is there at once.
    expect(cardRests({ ...s(1, 1), due: 10 }, 5)).toBe(true);
    expect(cardRests({ ...s(1, 1), due: 10 }, 10)).toBe(false);
    expect(cardRests({ ...s(0, 1), due: 10 }, 5)).toBe(false);
  });

  it('orders open mistakes by how often and how recently they were missed, and mixes a round', () => {
    const mk = (key: string, wrong: number, lastWrong: number, resolved = false) => ({ key, wrong, lastWrong, resolved }) as Mistake;
    expect(openMistakes([mk('a', 1, 9), mk('b', 3, 1), mk('c', 1, 20), mk('d', 5, 5, true)]).map((m) => m.key)).toEqual(['b', 'c', 'a']);
    expect(weakSession(['m1', 'm2', 'm3'], ['c1'], 10)).toEqual(['m1', 'c1', 'm2', 'm3']);
    expect(weakSession(['m1', 'm2'], ['c1', 'c2', 'c3'], 4)).toEqual(['m1', 'c1', 'm2', 'c2']);
  });
  it('what was sorted out: the newest first, without what was only put aside', () => {
    const mk = (key: string, streak: number, resolved: boolean, rightAt?: number, lastWrong = 0) => ({ key, streak, resolved, rightAt, lastWrong }) as Mistake;
    expect(fixedMistakes([mk('old', 2, true, 5), mk('aside', 0, true), mk('open', 1, false, 9), mk('new', 2, true, 8), mk('no time', 2, true, undefined, 6)]).map((m) => m.key)).toEqual(['new', 'no time', 'old']);
  });
});
