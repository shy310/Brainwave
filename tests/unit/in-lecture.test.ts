import { describe, expect, it, vi } from 'vitest';
import type { Lecture } from '../../src/features/lectures/repo';
import { lectureShare } from '../../src/features/groups/share';
import type { Question } from '../../shared/learn';

const TALK = 'Plants take in carbon dioxide through tiny holes in their leaves. ⭐ At night they close most of these holes to save water. The sugar they make moves down to the roots. '
  + 'Light gives the energy for all of this, and the green colour comes from chlorophyll. Without water the leaves hang down, because the cells lose their pressure and no longer push against each other.';
const q = (prompt: string, from?: string): Question => ({ kind: 'choice', prompt, options: ['red', 'blue', 'green', 'grey'], correctIndex: 1, answer: 'blue', accepted: [], check: '', hint: 'h', explanation: 'Because.', ...(from !== undefined && { from }) });

const make = async (transcript: string, questions: Question[]) => {
  vi.resetModules();
  const asked: string[] = [];
  vi.doMock('../../server/ai/openrouter.js', async (original) => ({
    ...(await original<object>()),
    complete: async ({ messages }: { messages: { content: string }[] }) => { asked.push(messages.at(-1)!.content); return { cut: false, text: JSON.stringify({ questions }) }; },
  }));
  const { runStructured } = await import('../../server/ai/run');
  const { lectureQuizOp } = await import('../../server/ai/ops/lectures');
  const out = await runStructured(lectureQuizOp, { transcript, count: 3 } as never, { locale: 'en', grade: '7' } as never);
  vi.doUnmock('../../server/ai/openrouter.js');
  return { out, asked };
};

describe('where the lecture says the answer to a quiz question', () => {
  it('keeps the lecture’s own words, and drops words it never said', async () => {
    const { out, asked } = await make(TALK, [q('One', 'plants take in carbon dioxide through tiny holes'), q('Two', 'plants eat small insects during the whole night'), q('Three', 'holes in their leaves. At night they close most')]);
    expect(asked[0]).toContain('put in "from"');
    expect(asked).toHaveLength(1);
    expect(out.questions.map((x) => x.from)).toEqual(['Plants take in carbon dioxide through tiny holes', undefined, 'holes in their leaves. At night they close most']);
  });
  it('does not ask for any when hardly anything was said, and a quiz without them is fine', async () => {
    const { out, asked } = await make('Two plus two is four, always.', [q('One'), q('Two'), q('Three')]);
    expect(asked[0]).not.toContain('"from"');
    expect(out.questions).toHaveLength(3);
  });
  it('is not part of what a study group gets: the transcript stays private', () => {
    const shared = lectureShare({ notes: null, flashcards: null, quiz: { questions: [q('One', 'Plants take in carbon dioxide')] } } as unknown as Lecture, 'T');
    expect(shared.quiz!.questions[0].prompt).toBe('One');
    expect(JSON.stringify(shared)).not.toContain('carbon dioxide');
  });
});
