import { describe, expect, it } from 'vitest';
import { alreadySolved, exercisesIn, OWN_COUNT } from '../../shared/onMyOwn';
import { onMyOwnOp } from '../../server/ai/ops/onMyOwn';
import type { Question } from '../../shared/learn';
import { OWN_TEXTS } from '../../src/features/tutor/ownTexts';
import { LOCALES } from '../../shared/locales';

const chat = [
  { role: 'user' as const, content: 'How do I solve 2(x + 3) = 10?' },
  { role: 'assistant' as const, content: 'What does the 2 do to the bracket? $2 \\cdot (x+3) = 10$ becomes $2x + 6 = 10$.' },
  { role: 'user' as const, content: 'x = 2! And 13 + 45?' },
  { role: 'assistant' as const, content: 'Right. $\\frac{3}{4} + \\frac{1}{6}$ comes next.' },
];
const q = (prompt: string, answer = '4', over: Partial<Question> = {}): Question => ({
  kind: 'input', prompt, options: [], correctIndex: -1, answer, accepted: [], check: '', hint: 'h', explanation: 'Because.', ...over,
});
const ctx = { userId: 'u', demo: true, locale: 'en' as const, grade: '8' as const };
const input = onMyOwnOp.input.parse({ turns: chat });
const through = (questions: Question[], nothing = false) => onMyOwnOp.review!(onMyOwnOp.post!({ nothing, questions }, input, false), input, ctx) as
  { output: { nothing: boolean; questions: Question[] }; problems: string[]; usable: boolean };

describe('an exercise from the chat is not asked again', () => {
  it.each([
    'Solve $2(x+3)=10$.', 'Solve 2 · (x + 3) = 10 for x.', 'Solve $2\\left(x+3\\right) = 10$', 'What is 13 + 45?', 'Work out $\\frac34 + 1$ and $\\frac{3}{4}+\\frac{1}{6}$.', 'כמה זה 13 + 45?', 'Сколько будет 13+45?',
  ])('finds it: %s', (p) => expect(alreadySolved(p, chat)).toBe(true));
  it.each([
    'Solve $3(x+2)=18$.', 'What is 3 + 4?', 'What is 13 + 4?', 'What is 23 + 45?', 'Which sides does $a^2 + b^2 = c^2$ need?', 'Why does a leaf look green?', 'In 1914 a war began. Name one reason.', 'A pen costs 2 and a book 10. How much together?',
  ])('lets a new one through: %s', (p) => expect(alreadySolved(p, chat)).toBe(false));
  it('reads sums with and without dollar signs', () => {
    expect(exercisesIn('Work out $5 \\cdot 7 - 2$ now.')).toEqual(['5*7-2']);
    expect(exercisesIn('Work out 5 × 7 − 2 now.')).toEqual(['5*7-2']);
  });
});

describe('three questions to answer alone', () => {
  it('tells the model what was said, what the tutor got wrong, and to ask for something new', () => {
    const turns = [...chat, { role: 'user' as const, content: 'and 3 x 14?' }, { role: 'assistant' as const, content: 'That is 3 · 14 = 44.' }];
    const said = onMyOwnOp.build(onMyOwnOp.input.parse({ turns, topicId: 'math-m-t1' }), ctx).map((m) => String(m.content)).join('\n');
    expect(said).toContain('STUDENT: How do I solve 2(x + 3) = 10?');
    expect(said).toMatch(/slip here, use the right value: .*42, not 44/);
    expect(said).toContain('Never ask again what was solved');
  });
  it('keeps three new ones and drops what was solved in the chat', () => {
    const r = through([q('Solve 2(x+3) = 10', '2'), q('Solve 3(x+2) = 18'), q('Solve 5(x-1) = 15'), q('Solve 4(x+1) = 20'), q('Tell me all.', 'x', { kind: 'open' })]);
    expect(r.usable).toBe(true);
    expect(r.problems).toEqual([]);
    expect(r.output.questions.map((x) => x.prompt)).toEqual(['Solve 3(x+2) = 18', 'Solve 5(x-1) = 15', 'Solve 4(x+1) = 20']);
  });
  it('asks again when too few are new, and never hands over two', () => {
    const r = through([q('Solve 2(x+3) = 10', '2'), q('What is 13 + 45?', '58'), q('Solve 5(x-1) = 15'), q('Solve 4(x+1) = 20')]);
    expect(r.usable).toBe(false);
    expect(r.problems.join()).toMatch(/Only 2[\s\S]*Use other numbers/);
  });
  it('says so when there was nothing to ask about, but an empty answer alone is not that', () => {
    expect(through([], true)).toMatchObject({ usable: true, output: { nothing: true, questions: [] } });
    expect(through([])).toMatchObject({ usable: false });
  });
});

it('has words for every guess and result in every language', () => {
  for (const l of LOCALES) {
    const t = OWN_TEXTS[l], n = OWN_COUNT;
    expect(t.message([{ question: 'Q1', said: '7' }, { question: 'Q2', said: '' }])).toMatch(/- Q1[\s\S]*7[\s\S]*- Q2[\s\S]*\(.+\)/);
    for (const s of [t.as(n), t.more(1, 2), t.fewer(3, 1), t.guess(0)]) expect(s).not.toMatch(/undefined|—/);
  }
});
