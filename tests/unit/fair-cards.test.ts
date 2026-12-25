import { describe, expect, it } from 'vitest';
import { cardProblems, tellsItself, tidyCards } from '../../shared/fairCards';
import { EXAMPLE_LECTURES } from '../../shared/examples/lecture';

const c = (front: string, back: string) => ({ front, back });
const fine = [c('Why do cells divide?', 'A big cell can’t take in enough food.'), c('Who wrote Hamlet?', 'William Shakespeare'), c('Who wrote Macbeth?', 'William Shakespeare'), c('What is $2+3$?', '$5$')];

describe('flashcards worth learning', () => {
  it('leaves out second copies, but not cards that only look alike', () => {
    expect(tidyCards([...fine, c('why do cells divide', 'Other words.')])).toEqual(fine);
    expect(tidyCards([c('$2 + 3$?', '5'), c('$2 - 3$?', '-1')])).toHaveLength(2);
  });
  it('leaves out a question that holds its answer', () => {
    expect(tellsItself(c('The powerhouse of the cell is called the powerhouse of what?', 'The powerhouse of the cell'))).toBe(true);
    expect(tellsItself(c('Which is bigger, one third or one quarter?', 'One third'))).toBe(false);
    expect(tellsItself(c('What does the word cell come from?', 'cell'))).toBe(false);
    expect(tellsItself(c('מי כתב את ״מלחמה ושלום״?', 'לב טולסטוי'))).toBe(false);
  });
  it('never empties a deck', () => expect(tidyCards([c('Ohm’s law states what law?', 'Ohm’s law')])).toHaveLength(1));

  it.each([
    'What did we learn in the lecture?', 'What example did the lecturer give? The lecturer gave one', 'מה למדנו בהרצאה?', 'איזו דוגמה המרצה נתן?', 'ما المثال المذكور في المحاضرة؟', 'ما الذي ذكره المحاضر؟', 'О чём говорили в лекции?', 'Что лектор назвал главным?',
  ])('asks for a better card: %s', (front) => expect(cardProblems([c(front, 'x'), c(front + ' ', 'y')])).toHaveLength(2));
  it('asks for one question at a time and a short answer', () => {
    expect(cardProblems([c('What is it? And why?', 'x'), c('Explain osmosis', 'word '.repeat(61))]).join()).toMatch(/more than one[\s\S]*too long/);
  });
  it('one weak card isn’t worth a second call, a wrong sum is', () => {
    expect(cardProblems([...fine, c('What was shown in this lesson?', 'x')])).toEqual([]);
    expect(cardProblems([...fine, c('Area of 3 by 14?', '3 × 14 = 44')]).join()).toContain('42');
  });
  it('has nothing to say about the decks that come with the app', () => {
    for (const { flashcards: { cards } } of Object.values(EXAMPLE_LECTURES)) { expect(cardProblems(cards)).toEqual([]); expect(tidyCards(cards)).toEqual(cards); }
  });
});
