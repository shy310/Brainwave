import { describe, expect, it } from 'vitest';
import { sayMath, saySigns } from '@shared/say';
import { LOCALES } from '@shared/locales';
import type { Notes } from '@shared/lectures';
import { lessonParts, notesParts } from '@/features/reading/parts';
import { langOf } from '@/features/reading/sayText';
import { READ_TEXTS } from '@/features/reading/readTexts';

describe('formulas as a voice says them', () => {
  it.each([
    ['E = mc^2', 'E equals m c squared'],
    ['\\frac{a}{b}', 'a over b'],
    ['\\frac{x^2 + 1}{2} = 5', 'the fraction with numerator x squared plus 1, and denominator 2, equals 5'],
    ['x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}', 'x equals the fraction with numerator minus b plus or minus the square root of b squared minus 4 a c, and denominator 2 a'],
    ['\\sqrt[3]{8} = 2', 'the cube root of 8 equals 2'],
    ['x^{n-1}', 'x to the power of n minus 1'],
    ['2^{10} \\geq 1000', '2 to the power of 10 is at least 1000'],
    ['90^\\circ', '90 degrees'],
    ['f(x) = 2x', 'f of x equals 2 x'],
    ["f'(x)", 'f prime x'],
    ['\\int_0^1 x\\,dx', 'the integral from 0 to 1 x d x'],
    ['\\lim_{x \\to 0} x', 'the limit, x goes to 0, x'],
    ['2\\text{H}_2 + \\text{O}_2 \\rightarrow 2\\text{H}_2\\text{O}', '2 H 2 plus O 2 gives 2 H 2 O'],
    ['\\mathrm{NaCl}', 'NaCl'],
    ['Ca^{2+}', 'C a 2 plus'],
    ['3.5 \\times 10^{-3}', '3.5 times 10 to the power of minus 3'],
    ['\\left( \\alpha + \\beta \\right)', 'alpha plus beta'],
    ['v_0', 'v 0'],
  ])('%s', (tex, said) => expect(sayMath(tex, 'en')).toBe(said));

  it('speaks the language of the text', () => {
    expect(sayMath('x^2 \\le 9', 'he')).toBe('x בריבוע קטן או שווה ל־9');
    expect(sayMath('\\frac{1}{2} > x', 'he')).toBe('1 חלקי 2, גדול מ־x');
    expect(sayMath('\\sqrt{x} = 3', 'ar')).toBe('الجذر التربيعي لـ x يساوي 3');
    expect(sayMath('x^3 + \\pi \\ne 0', 'ru')).toBe('x в кубе плюс пи не равно 0');
  });

  it('never leaves LaTeX in what is said, also when it is broken', () => {
    for (const lang of [...LOCALES, 'es']) {
      for (const tex of ['\\frac{1}{', '\\sqrt', '{{{', '}}', '^', '_', '\\text{a', '\\int', '\\begin{cases} x \\\\ y \\end{cases}', '\\frac12', 'a^', '\\lim_{x \\to']) {
        expect(sayMath(tex, lang), `${lang} ${tex}`).not.toMatch(/[\\{}^_$]|undefined/);
      }
    }
  });

  it('turns signs in ordinary text into words, and leaves dashes alone', () => {
    expect(saySigns('5 ≥ 3 and x² = 9 → x = 3', 'en')).toBe('5 is at least 3 and x squared equals 9, x equals 3');
    expect(saySigns('A well-known rule 🎉 and/or a note – see https://www.example.com/a/b?c=1.', 'en')).toBe('A well-known rule and/or a note – see example.com');
    expect(saySigns('H₂O', 'en')).toBe('H 2O');
  });
});

const NOTES: Notes = {
  title: 'Photosynthesis', summary: 'Plants turn **light** into sugar. They use water.',
  sections: [{ heading: 'Stages', points: ['Light comes first.', 'Energy is $E = mc^2$'], visual: { kind: 'flow', title: 'The way', items: ['Light', 'Sugar'] } as never }],
  keyTerms: [{ term: 'Stroma', definition: 'The fluid inside' }], practice: [{ question: 'Where?', answer: 'In the leaf' }], mistakes: ['Mixing them up'], reminders: ['Read page 5'],
};

describe('the parts that are read', () => {
  it('follow the notes from top to bottom, and never give away an answer', () => {
    const parts = notesParts(NOTES, 'en');
    expect(parts.map((p) => p.id)).toEqual(['hs', 'summary', 'h0', 's0.0', 's0.1', 'v0', 'hk', 'k0', 'hp', 'p0', 'hm', 'm0', 'hr', 'r0']);
    expect(parts[1].sentences).toEqual(['Plants turn light into sugar.', 'They use water.']);
    expect(parts[4].sentences).toEqual(['Energy is E equals m c squared']);
    expect(parts[4].under).toBe('Stages');
    expect(JSON.stringify(parts)).not.toContain('In the leaf');
  });

  it('are read in their own language, also when the app is in another', () => {
    const he = notesParts({ ...NOTES, summary: 'הצמח הופך אור לסוכר.', sections: [{ heading: 'שלבים', points: ['האור (light) קודם', 'Photosystem'] }] }, 'en');
    expect(he.find((p) => p.id === 'summary')!.lang).toBe('he');
    expect(he[0].sentences).toEqual(['תקציר']);
    expect(he.find((p) => p.id === 's0.0')!.lang).toBe('he');
    expect(he.find((p) => p.id === 's0.1')!.lang).toBe('en');
  });

  it('guess nothing from a lone letter or a formula', () => {
    expect(langOf('$x = 5$', 'ar')).toBe('ar');
    expect(langOf('A', 'he')).toBe('he');
  });

  it('cover a lesson of Learn: paragraphs, lists and formulas on their own line', () => {
    const parts = lessonParts({ hook: 'Why is the sky blue?', sections: [{ heading: 'Light', body: 'First.\n\n- One\n- Two\n\n$$x^2$$\n\n```js\ncode()\n```' }], example: { problem: 'Find $x$', steps: ['Do this'], answer: '4' }, keyPoints: ['Blue scatters'] }, 'en', { example: 'Example', answer: 'Answer', keyPoints: 'Key points' });
    expect(parts.map((p) => p.id)).toEqual(['hook', 'h0', 'b0.0', 'b0.1.0', 'b0.1.1', 'b0.2', 'hx', 'x.0', 'x0.0', 'xa', 'hk', 'k0']);
    expect(parts.find((p) => p.id === 'b0.2')!.sentences).toEqual(['x squared']);
  });
});

it('has every text in every language', () => {
  for (const l of LOCALES) for (const [k, v] of Object.entries(READ_TEXTS[l])) {
    expect(Array.isArray(v), k).toBe(Array.isArray(READ_TEXTS.en[k as keyof typeof READ_TEXTS.en]));
    if (typeof v === 'string') expect(v.trim(), `${l}.${k}`).not.toBe('');
  }
});
