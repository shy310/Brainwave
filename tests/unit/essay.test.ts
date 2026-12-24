import { describe, expect, it } from 'vitest';
import { alike, answerTip, countWords, gaps, newEssay, newPoint, partsOf, readEssay, tasksIn, TASKS, textOf, wantsOpinion } from '../../shared/essay';
import { merge } from '../../src/features/essay/plans';
import { ESSAY_TEXTS } from '../../src/features/essay/essayTexts';
import { TutorInputSchema } from '../../shared/learn';
import { tutorOp } from '../../server/ai/ops/tutor';
import { LOCALES } from '../../shared/locales';

const tasks = (q: string) => tasksIn(q).map((t) => t.task);
describe('what a question asks for', () => {
  it.each([
    ['To what extent should cities ban cars?', ['extent']],
    ['Compare the French and the Russian Revolution.', ['compare']],
    ['Discuss the role of fate in Oedipus Rex.', ['discuss']],
    ['Why did Rome fall?', ['explain']],
    ['Should homework be abolished?', ['agree']],
    ['Compare and evaluate the two poems.', ['compare', 'evaluate']],
    ['The children had a discussion about discussants.', []],
    ['באיזו מידה השפיעה המהפכה על אירופה?', ['extent']],
    ['השוו בין שני השירים.', ['compare']],
    ['האם צריך לבטל שיעורי בית?', ['agree']],
    ['הסבירו מדוע נפלה רומא', ['explain']],
    ['إلى أي مدى نجحت الثورة؟', ['extent']],
    ['قارن بين القصيدتين.', ['compare']],
    ['صف المدينة في الرواية.', ['describe']],
    ['ما هي قيم المجتمع في الصف الخامس؟', []],
    ['Согласны ли вы с автором?', ['agree']],
    ['Сравните двух героев.', ['compare']],
    ['Почему пал Рим?', ['explain']],
  ])('%s', (q, want) => { expect(tasks(q)).toEqual(want); });
  it('quotes the words as the student wrote them', () => { expect(tasksIn('TO WHAT EXTENT was it fair?')[0].words).toBe('TO WHAT EXTENT'); });
  it('only a question about an opinion needs someone who disagrees', () => {
    expect(wantsOpinion('Describe the water cycle.')).toBe(false);
    expect(wantsOpinion('Was it fair? Discuss.')).toBe(true);
    expect(wantsOpinion('The role of women in Macbeth')).toBe(true);
  });
});

describe('tips under the answer', () => {
  it.each([
    ['Yes', null], ['The plague changed England very much', 'reason'], ['It improved life, because workers were rare', null], ['Did it improve life?', 'question'],
    ['המגפה שינתה מאוד את אנגליה', 'reason'], ['החיים השתפרו כי היו מעט עובדים', null], ['לדעתי כדאי מאוד לבטל, מפני שזה מעייף', null],
    ['غيّر الطاعون إنجلترا كثيرًا جدًا', 'reason'], ['تحسنت الحياة لأن العمال قليلون', null], ['هل تحسنت الحياة؟', 'question'],
    ['Чума сильно изменила жизнь Англии', 'reason'], ['Жизнь стала лучше, потому что работников было мало', null],
  ])('%s', (a, want) => { expect(answerTip(a)).toBe(want); });
});

it('two points that say the same are noticed, different ones are not', () => {
  const p = (text: string) => newPoint({ text });
  expect(alike([p('Workers became rare after the plague'), p('Prices went up'), p('After the plague workers became very rare')])).toEqual([0, 2]);
  expect(alike([p('Workers became rare after the plague'), p('Wages went up after the plague')])).toBeNull();
  expect(alike([p(''), p('')])).toBeNull();
});

describe('what is still missing', () => {
  it('goes from the question to the one who disagrees', () => {
    const e = newEssay('a');
    expect(gaps(e).map((g) => g.kind)).toEqual(['question', 'answer', 'text', 'evidence', 'why', 'more', 'other', 'reply']);
    expect(gaps({ ...e, question: 'Describe a volcano.' }).map((g) => g.kind)).not.toContain('other');
  });
  it.each(LOCALES)('the finished example misses nothing (%s)', (l) => {
    const { points, ...rest } = ESSAY_TEXTS[l].sample, e = newEssay('a', { ...rest, points: points.map(newPoint) });
    expect(gaps(e)).toEqual([]);
    expect(answerTip(e.answer)).toBeNull();
    expect(alike(e.points)).toBeNull();
    expect(tasks(e.question)).toEqual(['extent']);
    for (const task of TASKS) expect(ESSAY_TEXTS[l].task[task]).toBeTruthy();
  });
});

it('the text is its parts in the order of the plan', () => {
  const a = newPoint(), b = newPoint(), e = newEssay('a', { points: [b, a], draft: { opening: 'One. ', [a.id]: 'Three.', [b.id]: 'Two.', ending: 'Four.', old: 'gone' } });
  expect(textOf(e)).toBe('One.\n\nTwo.\n\nThree.\n\nFour.');
  expect(partsOf(e)).not.toContain('other');
  expect(countWords("It wasn't a well-known 1351 law. זה צה״ל")).toBe(8);
});

it('a broken essay from storage becomes a whole one', () => {
  expect(readEssay(null)).toBeNull();
  expect(readEssay({ id: 'a', points: [null, { text: 5 }], draft: { x: 3, y: 'ok' } })).toMatchObject({ id: 'a', at: 0, question: '', points: [{ text: '' }], draft: { y: 'ok' } });
});

describe('two devices', () => {
  const e = (id: string, at: number) => ({ ...newEssay(id), at });
  it('the newest version wins, and nothing unsent is lost', () => {
    expect(merge([{ essay: e('a', 5), sent: 3 }], [e('a', 4)])).toMatchObject([{ essay: { at: 5 }, sent: 4 }]);
    expect(merge([{ essay: e('a', 3), sent: 3 }], [e('a', 4)])).toMatchObject([{ essay: { at: 4 }, sent: 4 }]);
    expect(merge([{ essay: e('new', 3) }], [e('b', 1)]).map((k) => k.essay.id)).toEqual(['new', 'b']);
  });
  it('deleted elsewhere goes here too, unless it was changed here since', () => {
    expect(merge([{ essay: e('a', 3), sent: 3 }], [])).toEqual([]);
    expect(merge([{ essay: e('a', 6), sent: 3 }], [])).toHaveLength(1);
    expect(merge([{ essay: e('a', 3), sent: 3, gone: true }], [e('a', 3)])[0].gone).toBe(true);
  });
});

it('the tutor sees the plan and is told to leave the words to the student', () => {
  const input = TutorInputSchema.parse({ messages: [{ role: 'user', content: 'Write my thesis' }], essay: { question: 'Was it fair?', answer: '', points: [{ text: 'It was cheap', evidence: '', why: '' }], other: '', reply: '' } });
  const system = String((tutorOp.build(input, { locale: 'en', grade: 'high910' } as never) as { content: unknown }[])[0].content);
  expect(system).toContain('Question they were given: Was it fair?');
  expect(system).toContain('Point 1: It was cheap');
  expect(system).toContain('Never write any part of the essay');
});
