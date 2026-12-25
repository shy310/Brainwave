import { describe, expect, it } from 'vitest';
import { LOCALES } from '../../shared/locales';
import { prepareAsk, prepareEnd, wordsOf, type GuestEnd } from '../../shared/guest';
import { interviewEpisode, MOST_QUESTIONS } from '../../shared/interview';
import '../../server/ai/registry';
import { getOp } from '../../server/ai/ops';
import { GUEST_TEXTS } from '../../src/features/podcasts/guestTexts';

const turns = [
  { ask: 'Why does a cucumber get soft in salty water?', answer: 'Because the water goes out of the cells to where there is more salt. The skin of the cell only lets water through.' },
  { ask: 'When does it stop?', answer: 'It stops when all the water is gone.' },
];
const lecture = `Transcript:\n${'The membrane lets water through and holds the salt back. '.repeat(6)}Water keeps moving until both sides are equally concentrated, and then it moves both ways.`;
const card = { front: 'When does osmosis stop?', back: 'When both sides are equally concentrated.', check: '' };
const end = (x: Partial<GuestEnd> = {}): GuestEnd => ({
  title: 'The sad cucumber', goodbye: 'So a pickle is a cucumber that lost its water to the salt outside.',
  clear: [{ said: 'the water goes out of the cells to where there is more salt', why: 'It says which way the water goes.' }],
  mend: [{ said: 'It stops when all the water is gone', right: 'It stops when both sides are equally concentrated.' }],
  missing: [{ point: 'Water moves both ways all the time.', from: 'both sides are equally concentrated, and then it moves both ways' }], cards: [card], ...x,
});

describe('the host asks', () => {
  const ask = (x: object, t = turns.slice(0, 1)) => prepareAsk({ react: 'So the salt pulls the water out.', ask: 'What holds the salt back?', tone: '', ...x }, t, 'en');
  it('one short question passes', () => { expect(ask({})).toMatchObject({ problems: [], usable: true }); });
  it('a verdict is taken out: it would end the explaining', () => {
    const r = ask({ react: 'Exactly, well done!' });
    expect(r.problems[0]).toContain('judges');
    expect(r.output.react).toBe('');
    expect(r.usable).toBe(true);
  });
  it('verdicts are known in every language', () => {
    for (const [l, react] of [['he', 'נכון, המים יוצאים.'], ['ar', 'صحيح، الماء يخرج.'], ['ru', 'Верно, вода выходит.']] as const) expect(prepareAsk({ react, ask: 'א?', tone: '' }, turns, l).output.react, l).toBe('');
    expect(prepareAsk({ react: 'Верность ей дорого стоит.', ask: 'А?', tone: '' }, turns, 'ru').output.react).not.toBe('');
  });
  it('several questions, none, or the same one again are sent back', () => {
    expect(ask({ ask: 'Why? And how?' }).problems).toHaveLength(1);
    expect(ask({ ask: 'Tell me more.' }).usable).toBe(false);
    expect(ask({ ask: turns[0].ask }).usable).toBe(false);
  });
  it('the first question has nothing to react to', () => { expect(ask({}, []).output.react).toBe(''); });
});

describe('after the interview', () => {
  it('a good answer passes, with the lecture’s own words', () => {
    const r = prepareEnd(end(), turns, 'en', lecture);
    expect(r.problems).toEqual([]);
    expect(r.output.missing[0].from).toContain('equally concentrated');
  });
  it('nobody is corrected for something they never said', () => {
    const r = prepareEnd(end({ mend: [{ said: 'Salt eats the cell from the inside', right: 'It does not.' }] }), turns, 'en');
    expect(r.output.mend).toEqual([]);
    expect(r.problems[0]).toContain('never said');
  });
  it('the same sentence is not praised and corrected', () => {
    const said = 'It stops when all the water is gone';
    expect(prepareEnd(end({ clear: [{ said, why: 'Clear.' }] }), turns, 'en').output.clear).toEqual([]);
  });
  it('words that are not in the lecture are not shown as its words', () => {
    expect(prepareEnd(end({ missing: [{ point: 'A point.', from: 'the moon is made of very old cheese' }] }), turns, 'en', lecture).output.missing[0].from).toBe('');
  });
  it('an empty result is not usable', () => { expect(prepareEnd(end({ clear: [], mend: [], missing: [] }), turns, 'en').usable).toBe(false); });
  it('finds short quotes too, but only as whole words', () => {
    const said = wordsOf(['Four plus four is nine']);
    expect(said('is nine')).toBe('is nine');
    expect(said('our plus')).toBe('');
  });
});

describe('the interview as an episode', () => {
  for (const l of LOCALES) it(`ends with what is right (${l})`, () => {
    const x = GUEST_TEXTS[l];
    const said = turns.map((t, i) => ({ ask: t.ask, react: i ? 'Hm.' : '', tone: '' as const, answer: i ? '' : t.answer }));
    const p = interviewEpisode(said, end(), [x.host, 'Lea'], { interview: x.interview, after: x.closing, host: x.role, guest: x.yourRole, pass: x.passLine, mend: x.mendLine, missing: x.missingLine });
    expect(p.lines.map((y) => y.speaker)).toEqual([0, 1, 0, 1, 0, 0, 0]);
    expect(p.lines[3].text).toBe(x.passLine);
    expect(p.lines[5].text).toContain('equally concentrated');
    expect(p.lines.filter((y) => y.chapter)).toHaveLength(2);
    expect(p.cards).toHaveLength(1);
    expect(p.takeaways?.[0]).toContain('equally concentrated');
  });
  it('is short', () => { expect(MOST_QUESTIONS).toBeLessThanOrEqual(5); });
});

describe('what the AI is told', () => {
  const ctx = { userId: 'u', demo: true, locale: 'en' as const, grade: '9' as const };
  const prompt = (name: string, input: object) => { const op = getOp(name)!; return op.build(op.input.parse(input), ctx).map((m) => m.content).join('\n'); };
  const base = { source: { lecture: { title: 'Osmosis', text: lecture } }, title: 'Osmosis', host: 'Maya' };
  it('the first question, a middle one and the last one differ', () => {
    expect(prompt('guestAsk', base)).toContain('Open the interview');
    expect(prompt('guestAsk', { ...base, turns })).toContain('When does it stop?');
    expect(prompt('guestAsk', { ...base, turns })).not.toContain('the last one');
    expect(prompt('guestAsk', { ...base, turns: [...turns, ...turns] })).toContain('the last one');
  });
  it('a pass is made light of, and a topic from Learn works too', () => {
    expect(prompt('guestAsk', { ...base, source: { topicId: 'sci-h-t2' }, turns: [{ ask: 'Why?', answer: '' }] })).toContain('They passed');
    expect(prompt('guestEnd', { ...base, turns })).toContain('never had learned'.replace('never had', 'had never'));
  });
});
