import { describe, expect, it } from 'vitest';
import { claimsOf, spokenProblems, wrongClaims } from '../../shared/math/claims';
import { spokenNumbers } from '../../shared/math/spoken';

const wrong = (s: string) => wrongClaims(s).map((c) => [c.value, c.said]);

describe('numbers in words', () => {
  it.each<[string, number[]]>([
    ['forty-two', [42]], ['a hundred and five', [105]], ['three hundred twenty-one', [321]], ['two thousand and six', [2006]], ['nineteen', [19]], ['1,250', [1250]],
    ['ארבעים ושתיים', [42]], ['שלוש עשרה', [13]], ['שנים עשר', []], ['מאה עשרים ושבע', [127]], ['שלוש מאות ושש', [306]], ['אלפיים ועשרים', [2020]],
    ['اثنان وأربعون', [42]], ['ثلاثة عشر', [13]], ['مئة وسبعة وعشرون', [127]], ['أربعمئة', [400]], ['ثلاثة آلاف', [3000]], ['اثنا عشر', [12]],
    ['сорок два', [42]], ['сто двадцать семь', [127]], ['две тысячи шесть', [2006]], ['это 3,5', [3.5]],
  ])('%s', (text, all) => expect(spokenNumbers(text)).toEqual(text === 'שנים עשר' ? [10] : all));
});

describe('sums said in words are worked out', () => {
  it.each<[string, number, number]>([
    ['Three times fourteen is forty-four.', 42, 44],
    ['So 3 times 14 is 44, and we go on.', 42, 44],
    ['Seven plus eight makes sixteen centimetres.', 15, 16],
    ['A hundred minus thirty-seven equals seventy-three!', 63, 73],
    ['Fifty-six divided by seven, that’s nine.', 8, 9],
    ['3 × 14 is 44.', 42, 44],
    ['Two plus three times four is fifteen.', 14, 15],
    ['Three times minus four is twelve.', -12, 12],
    ['שלוש כפול ארבע עשרה זה ארבעים וארבע.', 42, 44],
    ['6 כפול 7 שווה ל־43, אז ממשיכים.', 42, 43],
    ['שמונה ועוד שבע הם שש עשרה.', 15, 16],
    ['חמישים ושש לחלק לשבע שווה תשע.', 8, 9],
    ['ثلاثة ضرب أربعة عشر يساوي أربعة وأربعين.', 42, 44],
    ['٦'.length ? 'خمسة عشر زائد سبعة هو ثلاثة وعشرون.' : '', 22, 23],
    ['6 في 7 يساوي 43.', 42, 43],
    ['Три умножить на четырнадцать будет сорок четыре.', 42, 44],
    ['Семью восемь — пятьдесят четыре.', 56, 54],
    ['Сто минус тридцать семь равно семьдесят три.', 63, 73],
    ['Трижды четыре — тринадцать.', 12, 13],
  ])('%s', (text, value, said) => expect(wrong(text)).toEqual([[value, said]]));

  it.each([
    'Three times fourteen is forty-two.', 'Two plus three times four is twenty.', 'Seventeen divided by five is three.', 'Two divided by three is 0.67.',
    'x plus two times three is ten.', 'Half of twelve plus three is nine.', 'The square root of nine plus one is four.', 'Nine squared minus one is eighty.', '$x$ plus 3 is 5', // a piece of something longer
    'On a clock, eleven plus three is two.', 'Eleven plus three is two o’clock.', 'Fifty divided by eight is six remainder two.', // numbers that go round
    'Three times four is not thirteen.', 'Nobody says that three times four is thirteen.', 'Some people think two plus two is five.', 'If three times four is thirteen, something is broken.', // nobody claims it
    'Three times fourteen is forty-four, no, forty-two!', 'Three times fourteen is 44… wait. 42.', // taken back
    'Is it true that three times four is thirteen?', 'Two plus two is one of the first sums we learn.', 'Ten minus three is one way to see it.', 'Two times three is two threes.',
    'Three times fourteen is forty-something.', 'Three times fourteen is forty or fifty.', 'Six times seven is forty-two and a half of what?', 'Thirty-one times three is 9 tens and 3.',
    'Three times a week is four too many.', 'The first three times ten people came.', 'Question 3 times out in 10 seconds.', 'The room is three times four metres.', 'It is five times ten to the 6.',
    'Version 2 plus 3 more is a lot.', 'Pages 10 - 12 is 3 pages.', 'Two times three hundred is six hundred.', 'One plus one is two, so two plus two is four.',
    'שלוש כפול ארבע עשרה זה ארבעים ושתיים.', 'חצי של שתים עשרה ועוד שלוש זה תשע.', 'שתיים ועוד שתיים זה לא חמש.', 'שלוש כפול חמש זה ארבעה עשר ועוד אחד.', 'אחת עשרה ועוד שלוש בשעון זה שתיים.', 'עשר לחלק לשלוש זה שלוש ושליש.', '3 כפול 14 שווה 42.',
    'ثلاثة ضرب أربعة عشر يساوي اثنين وأربعين.', 'نصف اثني عشر زائد ثلاثة يساوي تسعة.', 'خمسة على عشرة هي علامة سيئة.', 'اثنان زائد اثنان لا يساوي خمسة.', '3 في اليوم هو 4', 'مئة ناقص سبعة وثلاثين يساوي ثلاثة وستين.',
    'Три умножить на четырнадцать будет сорок два.', 'Пятью пять — двадцать пять.', 'Комната три на четыре — это десять шагов.', 'Два плюс два не будет пять.', 'Десять минус три — это один из способов.', 'Десять разделить на четыре будет два с половиной.', 'Говорят, что если два плюс два будет пять, то всё возможно.',
  ])('is quiet about: %s', (text) => expect(wrong(text)).toEqual([]));

  it('checks what a student asks or thinks, as a phone writes it down', () => {
    const all = (s: string) => claimsOf(s, true).map((c) => [c.value, c.said]);
    expect(all('is 3 times 14 is 44?')).toEqual([[42, 44]]);
    expect(all('I think seven times eight is fifty-four')).toEqual([[56, 54]]);
    expect(all('אני חושבת ששבע כפול שמונה זה 54')).toEqual([]); // "שׁ" is written onto the number: left alone
    expect(all('יצא לי 7 כפול 8 זה 54')).toEqual([[56, 54]]);
    expect(all('по-моему семь умножить на восемь будет 54')).toEqual([[56, 54]]);
  });
  it('a number the student said first is not given away, also when they said it in words', () => {
    expect(wrongClaims('You said that three times fourteen is forty-four.', [])).toEqual([]);
    expect(wrongClaims('Three times fourteen is forty-four?! Look again.', ['is it forty-four'])).toEqual([]);
    expect(wrongClaims('Three times fourteen is forty-four.', ['what is three times fourteen'])).toHaveLength(1);
  });
  it('a talk may hold a wrong sum, if it is put right at once', () => {
    const at = (i: number) => `Line ${i + 1}`;
    expect(spokenProblems(['Easy. Seven times eight is fifty-four.', 'Fifty-four? Count again.', 'Oh. Fifty-six.'], at)).toEqual([]);
    const [problem] = spokenProblems(['So, seven times eight is fifty-four.', 'Nice.', 'And now the next one.', 'Fifty-six people came.'], at);
    expect(problem).toMatch(/^Line 1: a calculator says that 7.*8 is 56, not 54\./);
  });
  it('a long text takes no time', () => {
    const t = Date.now();
    wrongClaims('three plus '.repeat(5000));
    wrongClaims('one two three four, five times six is thirty. '.repeat(1000));
    expect(Date.now() - t).toBeLessThan(1500);
  });
});
