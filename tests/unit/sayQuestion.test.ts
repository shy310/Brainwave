import { describe, expect, it } from 'vitest';
import type { Question } from '../../shared/learn';
import { saySigns } from '../../shared/say';
import { questionBits, questionLang } from '../../src/features/learn/sayQuestion';

const q = (x: Partial<Question>): Question => ({ kind: 'choice', prompt: '', options: [], correctIndex: 0, answer: '', accepted: [], explanation: '', hint: '', ...x } as Question);

describe('a question read aloud', () => {
  it('says the question, then each answer, and knows which one it is on', () => {
    const bits = questionBits(q({ prompt: 'Look at the picture. **Which** animal can fly?', options: ['A dog', 'A bird'] }), 'en');
    expect(bits.map((b) => [b.at, b.text])).toEqual([['q', 'Look at the picture.'], ['q', 'Which animal can fly?'], [0, 'A dog'], [1, 'A bird']]);
    expect(bits.map((b) => b.last)).toEqual([false, true, true, true]);
  });
  it('a sum is said whole: voices leave out a plain minus', () => {
    expect(questionBits(q({ prompt: '7 - 2 = ?', options: ['$5$', '9'] }), 'en').map((b) => b.text)).toEqual(['7 minus 2 equals?', '5', '9']);
    expect(saySigns('8 − 3', 'he')).toContain('פחות');
    expect(saySigns('4 + 4', 'ru')).toContain('плюс');
  });
  it('a place to fill in has a name in every language', () => {
    expect(saySigns('5 + ___ = 8', 'en')).toBe('5 plus blank equals 8');
    for (const l of ['he', 'ar', 'ru']) expect(saySigns('5 + ___ = 8', l)).not.toContain('_');
  });
  it('years, ranges and joined words keep their line', () => {
    for (const x of ['1914-1918', '1914–1918', '10 – 12', 'well-known', 'a - b']) expect(saySigns(x, 'en')).toBe(x);
  });
  it('is read in its own language, and a sum in the student’s', () => {
    expect(questionLang(q({ prompt: 'איזו חיה יכולה לעוף?', options: ['כלב', 'ציפור'] }), 'en')).toBe('he');
    expect(questionLang(q({ prompt: '3 + 4 = ?', options: ['6', '7'] }), 'ar')).toBe('ar');
  });
  it('an English word in a Hebrew question gets an English voice', () => {
    expect(questionBits(q({ prompt: 'איך אומרים חתול?', options: ['The cat', 'The dog'] }), 'he').map((b) => b.lang)).toEqual(['he', 'en', 'en']);
  });
  it('pictures alone are not said', () => {
    expect(questionBits(q({ prompt: 'How many? 🍎🍎🍎', options: ['🍎', '3'] }), 'en').map((b) => b.text)).toEqual(['How many?', '3']);
  });
});
