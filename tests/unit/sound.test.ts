import { describe, expect, it } from 'vitest';
import { soundShare } from '../../src/features/groups/sound';
import type { Share } from '../../src/features/groups/groupsRepo';
import { buildGame } from '../../src/features/game/game';
import { EXAMPLE_LECTURES } from '../../shared/examples/lecture';

const share = (over: object): Share => ({ id: 's', group_id: 'g', shared_by: 'u', sharer_name: 'Dana', title: 'Cells', notes: null, flashcards: null, quiz: null, created_at: '2026-01-01', ...over });
const { notes, flashcards, quiz } = EXAMPLE_LECTURES.en;

describe('what classmates share', () => {
  it('sound notes, cards and quizzes stay exactly as they are', () => {
    const s = share({ notes, flashcards, quiz });
    expect(soundShare(s)).toEqual(s);
    // Notes from before there were practice questions, topics and styles.
    const old = { title: 'x', summary: 'y', sections: [{ heading: 'h', points: ['p'] }], keyTerms: [], reminders: [] };
    expect(soundShare(share({ notes: old })).notes).toEqual(old);
  });

  it('a part that can’t be drawn is left out, and the rest stays', () => {
    const s = soundShare(share({ notes: { ...notes, sections: [null] }, flashcards, quiz: { questions: [{ prompt: 7 }] } }));
    expect(s).toMatchObject({ notes: null, quiz: null, flashcards });
    for (const bad of ['text', 5, [], { cards: 'all' }, { cards: [null] }, { cards: [{ front: 'a' }] }]) expect(soundShare(share({ flashcards: bad })).flashcards).toBeNull();
    for (const bad of [{ kind: 'table', rows: [] }, 'x', { kind: 'flow', title: 't', items: [1], rows: [], fn: '', xMin: 0, xMax: 1 }]) {
      const n = soundShare(share({ notes: { ...notes, sections: [{ heading: 'h', points: ['p'], visual: bad }] } })).notes!;
      expect(n.sections[0]).toMatchObject({ heading: 'h', points: ['p'], visual: undefined });
    }
    const q = quiz.questions[0];
    expect(soundShare(share({ quiz: { questions: [{ ...q, kind: 'choice', correctIndex: 9 }] } })).quiz).toBeNull();
    // The question of the day is made from everything that was shared.
    expect(() => buildGame([{ ...s, status: 'ready', folder_id: null } as never], (l) => l.title)).not.toThrow();
  });
});
