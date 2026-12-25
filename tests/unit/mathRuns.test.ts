import { describe, expect, it } from 'vitest';
import { mathRuns } from '@/lib/mathRuns';

const maths = (s: string) => mathRuns(s).filter((p) => p.math).map((p) => p.text);

describe('maths inside a sentence that runs from the right', () => {
  it.each([
    ['כמה הם 13 - 5?', ['13 - 5']],
    ['13 - 5 = 8, ולכן נשארו 8', ['13 - 5 = 8']],
    ['הטמפרטורה היא -5 מעלות', ['-5']],
    ['הפתרון: 3 + x = 7.', ['3 + x = 7']],
    ['לכן 3+4=7', ['3+4=7']],
    ['חישוב: 1/2 + 1/4 = 3/4', ['1/2 + 1/4 = 3/4']],
    ['המחיר 20% * 150 = 30 שקלים', ['20% * 150 = 30']],
    ['כי 5 > 3 וגם 2x = 10', ['5 > 3', '2x = 10']],
    ['(כמו 3 + 4)', ['3 + 4']],
    ['לפי הסדר (3 + 4) × 2 = 14', ['(3 + 4) × 2 = 14']],
    ['נחשב 2(3 + 4) עכשיו', ['2(3 + 4)']],
    ['השלימו: 13 − 5 = ?', ['13 − 5 = ?']],
    ['השלימו: 13 − 5 = ___', ['13 − 5 = ___']],
    ['אורך: 5 cm + 3 cm = 8 cm', ['5 cm + 3 cm = 8 cm']],
    ['كم يساوي 13 - 5؟', ['13 - 5']],
    ['درجة الحرارة -5، ثم 0,75 × 2 = 1,5', ['-5', '0,75 × 2 = 1,5']],
    ['(−3)² זה 9, אבל −3² זה −9.', ['(−3)²', '−3²', '−9']],
    ['הנוסחה x = (−b ± √(b² − 4ac)) / 2a.', ['x = (−b ± √(b² − 4ac)) / 2a']],
    ['כי (−3)² + 1 = 10', ['(−3)² + 1 = 10']],
    ['13 - 5 = 8', ['13 - 5 = 8']],
    ['x² + 3 = 7', ['x² + 3 = 7']],
  ])('%s', (text, found) => expect(maths(text)).toEqual(found));

  it.each(['נוגעים ב-5 נקודות', 'בין 1939-1945', 'בשנים 1939–1945', 'טלפון 03-1234567', 'יש 8 תפוחים (3 אדומים)', 'ה-20% הראשונים', 'اتصل على 050-1234567', 'speed = 5 כאן',
    'How much is 13 - 5 apples?', 'Сколько будет 13 - 5 яблок?', 'בלי מספרים - רק מילים'])('leaves alone: %s', (text) => expect(maths(text)).toEqual([]));

  it('loses nothing, whatever the text', () => {
    const bits = ['13', ' - ', '-', '5', 'ב', ' = ', '(', ')', 'x', '%', ' ', 'שלום', '،', '+', '?', '[', '3.5', 'cm'];
    let n = 7;
    for (let i = 0; i < 3000; i++) {
      let s = '';
      for (let k = 0; k < 9; k++) { n = (n * 1103515245 + 12345) % 2147483648; s += bits[n % bits.length]; }
      expect(mathRuns(s).map((p) => p.text).join('')).toBe(s);
    }
  });
  it('a long text without maths is quick', () => {
    const s = 'הגדרה (חשוב) 5 '.repeat(4000);
    const t = performance.now(); mathRuns(s); expect(performance.now() - t).toBeLessThan(300);
  });
});
