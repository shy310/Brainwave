import { describe, expect, it } from 'vitest';
import { claimTex, claimsOf, wrongClaims } from '../../shared/math/claims';

const wrong = (s: string) => wrongClaims(s).map((c) => [c.value, c.said]);

describe('sums in a text are worked out', () => {
  it.each([
    ['So $3 \\times 14 = 44$, and we go on.', 42, 44],
    ['First 3 · 14 = 44. Then add 2.', 42, 44],
    ['**12 + 9 = 22**', 21, 22],
    ['- 7 × 8 = 54', 56, 54],
    ['1. 100 − 37 = 73', 63, 73],
    ['$$\\frac{3}{4} + \\frac{1}{4} = \\frac{4}{8}$$', 1, 0.5],
    ['$2(3+4) = 6 + 4$', 14, 10],
    ['$44 = 3 \\cdot 14$', 42, 44],
    ['לכן 6 × 7 = 43, ואז ממשיכים.', 42, 43],
    ['إذن 6 × 7 = 43.', 42, 43],
    ['Значит, 0,5 · 4 = 3.', 2, 3],
    ['We get $\\sqrt{49} + 1 = 9$', 8, 9],
    ['$2^5 = 10$', 32, 10],
    ['$5 + 3 = 8$, so $8 \\cdot 1{,}000 = 80{,}000$', 8000, 80000],
  ])('%s', (text, value, said) => expect(wrong(text)).toEqual([[value, said]]));

  it.each([
    'x + 3 = 5', '$x + 3 = 5$', '$2x = 3 + 4$', '2x = 3 + 4', 'Take f(2) = 5.', '3 + 4 ≠ 8', // unknowns
    'Is 3 + 4 = 8?', 'Is $3 + 4 = 8$?', 'هل 3 + 4 = 8؟', // questions
    '17 ÷ 5 = 3, remainder 2', '$17 \\div 5 = 3$ R 2', // left over
    '2/3 = 0.67', '$\\frac{2}{3} = 0.66$', '$\\sqrt{2} = 1.41$', '$3.14 \\cdot 25 = 78.54$', '$\\pi = 3.14$', '10/3 = 3.33', // rounded
    '$2\\frac{1}{2} = 2.5$', '1 1/2 = 3/2', '$2½ = 2.5$', // mixed numbers
    '0.2 = 20%', '100 cm = 1 m', '2 km + 300 m = 2300 m', '$\\sin(30) = 0.5$', '$101_2 = 5$', '$5! = 120$', '12 : 4 = 3', 'At 7:30 = half past seven', // other meanings
    '$1 + 2 + \\dots + 10 = 55$', '$1/3 = 0.333...$', '1 + 2 + … = 9', '`3 + 4 = 9`', '```\nx = 3 + 4 = 9\n```', // not said in full
    '$3 + 4 \\neq 8$', '$3 + 4 >= 8$', 'Version 2.0 (2024) = new', '1939-1945 = war', '$7 \\approx 6 + 2$', '1,000 + 1 = 1001', '1 000 + 1 = 1001',
    'Скорость 1,000 + 1 = 2', 'So a = 3 + 4 = 9 is a chain', '3 + 4 = 7x', '$a^2 = 9 + 16 = 25$',
  ])('is quiet about: %s', (text) => expect(wrong(text)).toEqual([]));

  it('checks a student’s question, and a letter x for times', () => {
    expect(claimsOf('is 3 x 14 = 44?', true).map((c) => [c.value, c.said])).toEqual([[42, 44]]);
    expect(claimsOf('هل 6 × 7 = 42؟', true).map((c) => c.right)).toEqual([true]);
    expect(claimsOf('2x = 6?', true)).toEqual([]);
    expect(claimsOf('is 3 x 14 = 44?')).toEqual([]);
  });
  it('says which sums were right', () => {
    expect(claimsOf('$3 \\cdot 4 = 12$ and 12 + 5 = 17').map((c) => c.right)).toEqual([true, true]);
    expect(claimsOf('The answer is $x = 4$.')).toEqual([]);
  });
  it('does not give away the answer when the tutor talks about the student’s own mistake', () => {
    expect(wrongClaims('You wrote 3 · 14 = 44. How did you get there?', ['I think 3*14=44'])).toEqual([]);
    expect(wrongClaims('You wrote 3 · 14 = 44.', ['is it 44?'])).toEqual([]);
    expect(wrongClaims('That makes 3 · 14 = 44.', ['what is 3*14'])).toHaveLength(1);
  });
  it('shows the sum with its right result', () => {
    expect(claimTex(claimsOf('$3 \\cdot 14 = 44$')[0])).toEqual({ right: '3 \\cdot 14 = 42', said: '44' });
    expect(claimTex(claimsOf('Итого $3 \\cdot 4{,}5 = 12{,}5$')[0], true)).toEqual({ right: '3 \\cdot 4{,}5 = 13{,}5', said: '12{,}5' });
    expect(claimTex(claimsOf('$1 / 3 = 2$')[0] ?? { sum: { t: 'num', v: 1 }, value: 1 / 3, said: 2, right: false }).right).toContain('\\approx 0.3333');
  });
});
