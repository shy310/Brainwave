import { describe, expect, it } from 'vitest';
import { formulasInWords, sayMath, saySigns } from '@shared/say';
import { cleanSpoken } from '@shared/media';

describe('maths in ordinary text, as a voice says it', () => {
  it.each([
    ['en', 'It is -5 degrees', 'It is minus 5 degrees'],
    ['en', 'x = -5', 'x equals minus 5'],
    ['en', '3 - -2 = 5', '3 minus minus 2 equals 5'],
    ['en', '2x - 3 = 7', '2x minus 3 equals 7'],
    ['en', '5 > 3, but 2 < 4', '5 is greater than 3, but 2 is less than 4'],
    ['en', '2 * 3 = 6', '2 times 3 equals 6'],
    ['en', '1/2 + 1/4 = 3/4', '1 over 2 plus 1 over 4 equals 3 over 4'],
    ['en', '√16 = 4', 'the square root of 16 equals 4'],
    ['en', '10⁻³', '10 to the power of minus 3'],
    ['en', 'Ca²⁺ and Cl⁻ meet', 'Ca 2 plus and Cl minus meet'],
    ['he', 'הטמפרטורה היא -5 מעלות', 'הטמפרטורה היא מינוס 5 מעלות'],
    ['he', '8 - 3 = 5', '8 פחות 3 שווה 5'],
    ['ar', 'درجة الحرارة -5', 'درجة الحرارة سالب 5'],
    ['ru', 'Сейчас -5 градусов', 'Сейчас минус 5 градусов'],
  ])('%s: %s', (lang, text, said) => expect(saySigns(text, lang)).toBe(said));

  it.each([
    ['he', 'נוגעים ב-5 נקודות'], ['he', 'בשנים 1939-1945'], ['en', 'COVID-19 and a well-known a - b'], ['en', 'about 1/2 of 10, and/or 24/7'], ['en', 'on 3/4/2024'], ['en', 'if a < b then'],
    ['en', 'call 050-1234567'], ['ru', 'кто-то из-за 5-го'],
  ])('%s, left alone: %s', (lang, text) => expect(saySigns(text, lang)).toBe(text));

  it('saying it twice changes nothing: lines may already be in words', () => {
    for (const x of ['x = -5, 13 - 5 = 8', '1/2 + √9 > 3²', 'Ca²⁺ → 5 + ___ = 8']) for (const l of ['en', 'he', 'ar', 'ru']) expect(saySigns(saySigns(x, l), l)).toBe(saySigns(x, l));
  });

  it('a number below zero and a charge have their own words in Hebrew and Arabic', () => {
    expect(sayMath('x = -5', 'he')).toBe('x שווה מינוס 5');
    expect(sayMath('7 - 5', 'he')).toBe('7 פחות 5');
    expect(sayMath('Ca^{2+}', 'he')).toBe('C a 2 פלוס');
    expect(sayMath('10^{-3}', 'ar')).toBe('10 أس سالب 3');
    expect(sayMath('-x + 3', 'ru')).toBe('минус x плюс 3');
  });
});

describe('a sum inside something can be heard as one', () => {
  it.each([
    ['2(x + 1)', '2 open bracket, x plus 1, close bracket'], ['(a + b)^2', 'open bracket, a plus b, close bracket squared'], ['(x+1)(x-2) = 0', 'open bracket, x plus 1, close bracket, open bracket, x minus 2, close bracket, equals 0'],
    ['\\sqrt{x + 1} + 2', 'the square root of x plus 1, plus 2'], ['2^{n-1} + 3', '2 to the power of n minus 1, plus 3'], ['1 + \\frac{x}{2}', '1 plus x over 2'],
    ['\\frac{1}{x + 1}', 'the fraction with numerator 1, and denominator x plus 1'], ['f(x) + 1', 'f of x plus 1'], ['f(x + 1) = 3', 'f of x plus 1, equals 3'], ['(-3)^2', 'open bracket, minus 3, close bracket squared'], ['-3^2', 'minus 3 squared'],
  ])('%s', (tex, said) => expect(sayMath(tex, 'en')).toBe(said));
  it('also in plain text, and in every language', () => {
    expect(saySigns('(3 + 4) × 2 = 14', 'en')).toBe('open bracket, 3 plus 4, close bracket times 2 equals 14');
    expect(saySigns('(-3)² = 9', 'en')).toBe('open bracket, minus 3, close bracket squared equals 9');
    expect(saySigns('-3² = -9', 'en')).toBe('minus 3 squared equals minus 9');
    expect(saySigns('x = 3 (see page 5 + notes)', 'en')).toContain('(see page 5');
    expect(sayMath('\\frac{x+1}{2}', 'he')).toBe('שבר שבמונה שלו x ועוד 1, ובמכנה שלו 2');
    expect(sayMath('2(x+1)', 'ar')).toBe('2 نفتح قوسًا، x زائد 1، نغلق القوس');
    expect(sayMath('\\frac{x+1}{2}', 'ru')).toBe('дробь, в числителе x плюс 1, в знаменателе 2');
  });
});

describe('a formula the AI wrote into a spoken line', () => {
  it('becomes words, instead of losing its marks', () => {
    expect(cleanSpoken('So $\\frac{1}{2}$ is bigger than $\\frac{1}{4}$.')).toBe('So 1 over 2 is bigger than 1 over 4.');
    expect(cleanSpoken('אז \\frac{1}{2} מהעוגה')).toBe('אז 1 חלקי 2 מהעוגה');
    expect(cleanSpoken('Площадь \\(x^2\\)')).toBe('Площадь x в квадрате');
  });
  it('a price and a plain line stay as they are', () => {
    for (const x of ['It costs $5, not $7.', 'Nothing here - really.', 'שלום לכולם']) { expect(formulasInWords(x)).toBe(x); expect(cleanSpoken(x)).toBe(x); }
  });
});
