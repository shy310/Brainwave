import { describe, expect, it } from 'vitest';
import { givesAway } from '../../shared/givesAway';

const choice = (options: string[], correctIndex = 0) => ({ kind: 'choice' as const, options, correctIndex, answer: options[correctIndex], accepted: [] });

describe('a reason that says the right answer', () => {
  it.each([
    ['That is mitosis. Meiosis makes four different cells.', choice(['Meiosis', 'Mitosis', 'Fusion']), true],
    ['That one makes two cells that are the same.', choice(['Meiosis', 'Mitosis', 'Fusion']), false],
    ['You added 3 and 4. The answer is 12.', choice(['12', '7', '1']), true],
    ['You counted to 120.', choice(['12', '7', '1']), false],
    ['Это глюкоза, а нужен кислород.', choice(['Кислород', 'Глюкоза', 'Азот']), true],
    ['זה הגרעין, והאנרגיה מגיעה מהמיטוכונדריה.', choice(['מיטוכונדריה', 'גרעין', 'קרום']), true],
    ['هذه الجذور، أما الأوراق فتلتقط الضوء.', choice(['أوراق', 'الجذور', 'الساق']), true],
    ['In → the other way.', choice(['→', '←', '↑']), true],
  ])('%s', (text, q, says) => expect(givesAway(text, q)).toBe(says));

  it('looks at every accepted form of a typed answer', () => {
    expect(givesAway('Half would be 0.5.', { kind: 'input', options: [], correctIndex: 0, answer: '1/2', accepted: ['0.5'] })).toBe(true);
  });
});
