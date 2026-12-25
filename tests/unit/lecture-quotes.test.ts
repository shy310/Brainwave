import { describe, expect, it } from 'vitest';
import { tutorOp } from '../../server/ai/ops/tutor';
import { findQuotes, splitQuotes } from '../../shared/lectureQuotes';

const lecture = { segments: [
  { start: 0, text: 'Today we talk about enzymes. An enzyme is a protein that speeds up a reaction.' },
  { start: 95, text: 'Above forty degrees most human enzymes lose their shape, and then they stop working.' },
], slides: 'Slide 2: the active site fits only one kind of molecule' };

describe('the marks around the words of a lecture', () => {
  it('are taken out of the text a student reads', () => {
    const r = splitQuotes('Heat breaks them.\n{{lecture: enzymes lose their shape, and then they stop working}}\n\nSo fever is dangerous.');
    expect(r).toEqual({ text: 'Heat breaks them.\n\nSo fever is dangerous.', quotes: ['enzymes lose their shape, and then they stop working'] });
  });
  it('never show, however far the answer has come', () => {
    const reply = 'Heat breaks them.\n{{lecture: enzymes lose their shape}}\nDone.';
    for (let n = 1; n <= reply.length; n++) expect(splitQuotes(reply.slice(0, n)).text).not.toMatch(/\{|lecture/);
  });
  it('may hold LaTeX, and two may share a line', () => {
    expect(splitQuotes('A {{lecture: so $\\frac{a}{b^{2}}$ is the slope}} B {{lecture: two three four five}} C')).toEqual({ text: 'A B C', quotes: ['so $\\frac{a}{b^{2}}$ is the slope', 'two three four five'] });
  });
  it('leave other text with two braces alone', () => {
    for (const s of ['In Python: `f"{{{x}}}"` prints {5}.', '$\\sqrt{{x}}$ is', '```\na = {{1, 2}, {3, 4}}\n```\n\n\n\nEnd']) expect(splitQuotes(s)).toEqual({ text: s, quotes: [] });
  });
});

describe('looking up what the tutor quoted', () => {
  it('shows the words as the lecture has them, with their place', () => {
    expect(findQuotes(['above 40 degrees most human enzymes lose their shape and then stop working'], lecture).found[0]).toMatchObject({ start: 95 });
    expect(findQuotes(['An enzyme is a protein that speeds up'], lecture)).toEqual({ found: [{ words: 'An enzyme is a protein that speeds up', start: 0 }], invented: false });
  });
  it('finds words from the slides, without a place to open', () => {
    expect(findQuotes(['the active site fits only one kind of molecule'], lecture).found).toEqual([{ words: 'the active site fits only one kind of molecule' }]);
  });
  it('never shows words that are not there, and says so when none is', () => {
    const made = 'enzymes are used up completely during every single reaction';
    expect(findQuotes([made], lecture)).toEqual({ found: [], invented: true });
    expect(findQuotes([made, 'An enzyme is a protein that speeds up'], lecture)).toMatchObject({ invented: false, found: [{ start: 0 }] });
  });
  it('says nothing about a quote too short to judge', () => expect(findQuotes(['an enzyme'], lecture)).toEqual({ found: [], invented: false }));
});

it('the tutor is asked for them only about a lecture with enough text, and never when it speaks', () => {
  const text = `${lecture.segments[0].text} `.repeat(8);
  const prompt = (x: object) => String(tutorOp.build(tutorOp.input.parse({ messages: [{ role: 'user', content: 'why?' }], mode: 'explain', ...x }), { userId: 'u', demo: true, locale: 'en', grade: '10' })[0].content);
  expect(prompt({ lecture: { title: 'E', text } })).toContain('{{lecture: the exact words}}');
  expect(prompt({ lecture: { title: 'E', text }, spoken: true })).not.toContain('{{lecture');
  expect(prompt({ lecture: { title: 'E', text: 'Too short.' } })).not.toContain('{{lecture');
  expect(prompt({})).not.toContain('{{lecture');
});
