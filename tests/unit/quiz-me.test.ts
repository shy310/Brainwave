import { describe, expect, it } from 'vitest';
import { startOf } from '../../src/features/lectures/quizMeTexts';

describe('a hint that doesn’t tell', () => {
  it.each([
    ['Jupiter', 'J'], ['Their surface grows more slowly than their inside.', 'Their surface grows'], ['The French Revolution, 1789', 'The French'],
    ['$56$', ''], ['1789', ''], ['pH', ''], ['„Война и мир“', 'В'], ['צדק', 'צ'], ['The value $x^2$ is always positive for real numbers', ''], ['', ''],
  ])('%s → %s', (back, hint) => expect(startOf(back)).toBe(hint));
});
