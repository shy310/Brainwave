import { describe, expect, it, vi } from 'vitest';
import { givesAway, mixAnswers, pickQuestions, quizProblems } from '../../shared/fairQuiz';
import { sanitizeQuestion } from '../../shared/math/validate';
import { seeded } from '../../shared/numbers';
import type { Question } from '../../shared/learn';
import { buildGame, lookalikes } from '../../src/features/game/game';
import { practicePool } from '../../src/features/exams/practice';
import type { StudyLecture } from '../../src/features/lectures/repo';

const q = (over: Partial<Question> = {}): Question => ({
  kind: 'choice', prompt: 'What do plants take in?', options: ['Oxygen', 'Carbon dioxide', 'Nitrogen', 'Helium'], correctIndex: 1, answer: 'Carbon dioxide',
  accepted: [], check: '', hint: '', explanation: 'They build sugar from it.',
  whyNot: ['They give it off.', '', 'It is most of the air, but leaves can’t use it.', 'There is hardly any.'], ...over,
});
const long = (n: number) => q({ prompt: `Long ${n}`, options: ['Water', 'Because the leaf takes carbon out of the air and builds sugar with it', 'Soil', 'Heat'] });

describe('the order of the answers', () => {
  it('spreads the right answer over all places and keeps every reason with its answer', () => {
    const rand = seeded('order'), at = [0, 0, 0, 0];
    for (let i = 0; i < 400; i++) {
      const m = mixAnswers(q(), rand);
      at[m.correctIndex]++;
      expect(m.options[m.correctIndex]).toBe('Carbon dioxide');
      m.options.forEach((o, k) => expect(m.whyNot![k]).toBe(q().whyNot![q().options.indexOf(o)]));
    }
    expect(Math.min(...at)).toBeGreaterThan(60);
  });
  it.each([
    ['Option B is right because of the leaves.'], ['Both A and C are gases.'], ['The second option is a gas.'], ['תשובה ב נכונה.'], ['האפשרות: תשובה השנייה היא גז.'],
    ['الخيار ب صحيح.'], ['الإجابة الثانية غاز.'], ['Вариант Б верный.'], ['Второй вариант — газ.'],
  ])('leaves the order alone when a text points at a place: %s', (explanation) => {
    for (let i = 0; i < 20; i++) expect(mixAnswers(q({ explanation })).options).toEqual(q().options);
  });
  it.each([['The answer a student gives most is oxygen.'], ['The options are gases.'], ['התשובה היא פחמן דו־חמצני.'], ['الإجابة هي ثاني أكسيد الكربون.'], ['Ответ в том, что листья берут углерод.']])('an ordinary sentence is no reason to: %s', (explanation) => {
    expect(new Set(Array.from({ length: 60 }, () => mixAnswers(q({ explanation })).correctIndex)).size).toBe(4);
  });
  it('typed and written questions stay as they are', () => {
    const typed = q({ kind: 'input', options: [], correctIndex: -1 });
    expect(mixAnswers(typed)).toBe(typed);
  });
});

describe('answers that give themselves away', () => {
  it('sees the only long answer, not the ordinary difference', () => {
    expect(givesAway(long(1))).toBe(true);
    expect(givesAway(q())).toBe(false);
    expect(givesAway(q({ options: ['$\\frac{1}{2}$', '$\\frac{\\sqrt{3}}{2}$', '$1$', '$0$'] }))).toBe(false);
    // A long wrong answer is fine: it only tempts.
    expect(givesAway({ ...long(1), correctIndex: 0 })).toBe(false);
  });
  it('drops those first, and keeps the written questions at the end', () => {
    const open = q({ kind: 'open', prompt: 'Explain why.', options: [], correctIndex: -1 });
    const list = [q({ prompt: '1' }), long(2), q({ prompt: '3' }), q({ prompt: '4' }), open];
    expect(pickQuestions(list, 4).map((x) => x.prompt)).toEqual(['1', '3', '4', 'Explain why.']);
    expect(pickQuestions(list, 3).at(-1)).toBe(open);
    expect(pickQuestions(list, 9)).toEqual(list);
  });
  it('asks the model again only when it is worth it', () => {
    expect(quizProblems([long(1), q(), q()])).toEqual([]);
    expect(quizProblems([long(1), long(2), q(), q(), q(), q()])).toEqual([]);
    expect(quizProblems([long(1), long(2), q()])).toHaveLength(2);
  });
});

describe('the reasons', () => {
  it('are kept when there is one for every wrong answer and none for the right one', () => {
    expect(sanitizeQuestion(q())?.whyNot).toEqual(q().whyNot);
  });
  it.each([
    ['one is missing', { whyNot: ['They give it off.', '', ''] }], ['one says the right answer is wrong', { whyNot: ['a reason', 'a reason', 'a reason', 'a reason'] }],
    ['the model marked the wrong answer', { options: ['7', '12', '34', '1'], correctIndex: 0, check: '3*4', whyNot: ['', 'too big', 'too big', 'too small'] }],
    ['it is a typed question', { kind: 'input' as const, options: [], correctIndex: -1 }],
  ])('are left out when %s', (_, over) => {
    const out = sanitizeQuestion(q(over));
    expect(out).not.toBeNull();
    expect(out).not.toHaveProperty('whyNot');
  });
});

describe('questions made from cards and saved quizzes', () => {
  const lecture = (id: string, cards: [string, string][], questions: Question[] = []) =>
    ({ id, title: id, created_at: '2026-12-01', flashcards: { cards: cards.map(([front, back]) => ({ front, back })) }, quiz: { questions } }) as unknown as StudyLecture;
  it('puts answers of about the same length together', () => {
    const others = ['a'.repeat(4), 'b'.repeat(5), 'c'.repeat(6), 'd'.repeat(7), 'e'.repeat(8), 'f'.repeat(9), 'g'.repeat(90), 'h'.repeat(95), 'i'.repeat(100)];
    for (let i = 0; i < 30; i++) expect(lookalikes('Paris', others, 3, Math.random).every((x) => x.length < 10)).toBe(true);
    expect(new Set(Array.from({ length: 60 }, () => lookalikes('Paris', others, 3, Math.random)[0])).size).toBeGreaterThan(3);
  });
  it('takes wrong answers from the same lecture', () => {
    const geo = lecture('geo', [['France?', 'Paris'], ['Japan?', 'Tokyo'], ['Peru?', 'Lima'], ['Italy?', 'Rome']]), bio = lecture('bio', [['Cell wall?', 'Cellulose'], ['Energy?', 'ATP'], ['Code?', 'DNA'], ['Leaf?', 'Chlorophyll']]);
    for (const g of buildGame([geo, bio], (l) => l.title)) expect(g.options.every((o) => (g.from === 'geo' ? ['Paris', 'Tokyo', 'Lima', 'Rome'] : ['Cellulose', 'ATP', 'DNA', 'Chlorophyll']).includes(o))).toBe(true);
  });
  it('a practice exam keeps the explanation and the reasons of a quiz question', () => {
    const [{ question: one, lectureId }] = practicePool([lecture('bio', [], [q()])], (l) => l.title, (x) => `From ${x}`);
    expect(lectureId).toBe('bio');
    expect(one).toMatchObject({ explanation: 'They build sugar from it.', answer: 'Carbon dioxide' });
    expect(one.options[one.correctIndex]).toBe('Carbon dioxide');
    expect(one.whyNot![one.options.indexOf('Oxygen')]).toBe('They give it off.');
  });
});

describe('the server', () => {
  it('asks once more when several answers can be guessed, and keeps the better quiz', async () => {
    vi.resetModules();
    const asked: string[] = [];
    const reply = (questions: Question[]) => JSON.stringify({ questions });
    vi.doMock('../../server/ai/openrouter.js', async (original) => ({
      ...(await original<object>()),
      complete: async ({ messages }: { messages: { content: string }[] }) => {
        asked.push(messages.at(-1)!.content);
        return { cut: false, text: reply(asked.length === 1 ? [long(1), long(2), q({ prompt: 'Three' })] : [q({ prompt: 'One' }), q({ prompt: 'Two' }), q({ prompt: 'Three' })]) };
      },
    }));
    const { runStructured } = await import('../../server/ai/run');
    const { lectureQuizOp } = await import('../../server/ai/ops/lectures');
    const out = await runStructured(lectureQuizOp, { transcript: 'Plants take in carbon dioxide. '.repeat(20), count: 3 } as never, { locale: 'en', grade: '7' } as never);
    expect(asked).toHaveLength(2);
    expect(asked[1]).toContain('much longer');
    expect(out.questions.map((x) => x.prompt)).toEqual(['One', 'Two', 'Three']);
    expect(out.questions[0].whyNot).toHaveLength(4);
    vi.doUnmock('../../server/ai/openrouter.js');
  });
});
