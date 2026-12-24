/**
 * Written text as a voice should say it. Notes hold formulas ("$E = mc^2$") and
 * signs ("5 ≥ 3") that a device's voice would skip or spell out letter by
 * letter; here they become words, in the language of the text.
 */
import { LOCALES, type Locale } from './locales.js';

interface Words {
  /** Signs, by the LaTeX name of each. */
  signs: Record<'eq' | 'ne' | 'approx' | 'lt' | 'gt' | 'le' | 'ge' | 'plus' | 'minus' | 'pm' | 'times' | 'div' | 'to' | 'infty' | 'deg' | 'percent' | 'int' | 'sum' | 'lim' | 'from' | 'until' | 'near' | 'prime' | 'of', string>;
  squared: string; cubed: string; power: (n: string) => string;
  over: (a: string, b: string) => string; root: (x: string) => string; rootN: (n: string, x: string) => string;
  /** "5 + ___ = 8" */ blank: string;
  sin: string; cos: string; tan: string; log: string; ln: string;
  greek: Partial<Record<string, string>>;
}

const WORDS: Record<Locale, Words> = {
  en: {
    signs: { eq: 'equals', ne: 'is not equal to', approx: 'is about', lt: 'is less than', gt: 'is greater than', le: 'is at most', ge: 'is at least', plus: 'plus', minus: 'minus', pm: 'plus or minus', times: 'times', div: 'divided by', to: 'gives', infty: 'infinity', deg: 'degrees', percent: 'percent', int: 'the integral', sum: 'the sum', lim: 'the limit', from: 'from', until: 'to', near: 'goes to', prime: 'prime', of: 'of' },
    squared: 'squared', cubed: 'cubed', power: (n) => `to the power of ${n}`, over: (a, b) => `${a} over ${b}`,
    root: (x) => `the square root of ${x}`, rootN: (n, x) => (n === '3' ? `the cube root of ${x}` : `the root of degree ${n} of ${x}`),
    blank: 'blank', sin: 'sine', cos: 'cosine', tan: 'tangent', log: 'log', ln: 'natural log',
    greek: { epsilon: 'epsilon', mu: 'mu', nu: 'nu', xi: 'xi', rho: 'rho', phi: 'phi', chi: 'chi', psi: 'psi' },
  },
  he: {
    signs: { eq: 'שווה', ne: 'שונה מ־', approx: 'שווה בערך ל־', lt: 'קטן מ־', gt: 'גדול מ־', le: 'קטן או שווה ל־', ge: 'גדול או שווה ל־', plus: 'ועוד', minus: 'פחות', pm: 'פלוס מינוס', times: 'כפול', div: 'חלקי', to: 'נותן', infty: 'אינסוף', deg: 'מעלות', percent: 'אחוז', int: 'האינטגרל', sum: 'הסכום', lim: 'הגבול', from: 'מ־', until: 'עד', near: 'שואף ל־', prime: 'תג', of: 'של' },
    squared: 'בריבוע', cubed: 'בשלישית', power: (n) => `בחזקת ${n}`, over: (a, b) => `${a} חלקי ${b}`,
    root: (x) => `השורש של ${x}`, rootN: (n, x) => `השורש מסדר ${n} של ${x}`,
    blank: 'מקום ריק', sin: 'סינוס', cos: 'קוסינוס', tan: 'טנגנס', log: 'לוג', ln: 'לן',
    greek: { alpha: 'אלפא', beta: 'בטא', gamma: 'גמא', delta: 'דלתא', epsilon: 'אפסילון', theta: 'תטא', lambda: 'למדא', mu: 'מיו', pi: 'פאי', rho: 'רו', sigma: 'סיגמא', phi: 'פי', omega: 'אומגה' },
  },
  ar: {
    signs: { eq: 'يساوي', ne: 'لا يساوي', approx: 'يساوي تقريبًا', lt: 'أصغر من', gt: 'أكبر من', le: 'أصغر من أو يساوي', ge: 'أكبر من أو يساوي', plus: 'زائد', minus: 'ناقص', pm: 'زائد أو ناقص', times: 'ضرب', div: 'مقسوم على', to: 'يعطي', infty: 'ما لا نهاية', deg: 'درجة', percent: 'بالمئة', int: 'التكامل', sum: 'المجموع', lim: 'النهاية', from: 'من', until: 'إلى', near: 'يقترب من', prime: 'فتحة', of: 'لـ' },
    squared: 'تربيع', cubed: 'تكعيب', power: (n) => `أس ${n}`, over: (a, b) => `${a} على ${b}`,
    root: (x) => `الجذر التربيعي لـ ${x}`, rootN: (n, x) => (n === '3' ? `الجذر التكعيبي لـ ${x}` : `الجذر من الدرجة ${n} لـ ${x}`),
    blank: 'فراغ', sin: 'جيب', cos: 'جيب التمام', tan: 'ظل', log: 'لوغاريتم', ln: 'اللوغاريتم الطبيعي',
    greek: { alpha: 'ألفا', beta: 'بيتا', gamma: 'غاما', delta: 'دلتا', epsilon: 'إبسلون', theta: 'ثيتا', lambda: 'لامدا', mu: 'ميو', pi: 'باي', rho: 'رو', sigma: 'سيغما', phi: 'فاي', omega: 'أوميغا' },
  },
  ru: {
    signs: { eq: 'равно', ne: 'не равно', approx: 'примерно равно', lt: 'меньше', gt: 'больше', le: 'меньше или равно', ge: 'больше или равно', plus: 'плюс', minus: 'минус', pm: 'плюс-минус', times: 'умножить на', div: 'разделить на', to: 'даёт', infty: 'бесконечность', deg: 'градусов', percent: 'процентов', int: 'интеграл', sum: 'сумма', lim: 'предел', from: 'от', until: 'до', near: 'стремится к', prime: 'штрих', of: 'от' },
    squared: 'в квадрате', cubed: 'в кубе', power: (n) => `в степени ${n}`, over: (a, b) => `${a} делить на ${b}`,
    root: (x) => `корень из ${x}`, rootN: (n, x) => `корень степени ${n} из ${x}`,
    blank: 'пропуск', sin: 'синус', cos: 'косинус', tan: 'тангенс', log: 'логарифм', ln: 'натуральный логарифм',
    greek: { alpha: 'альфа', beta: 'бета', gamma: 'гамма', delta: 'дельта', epsilon: 'эпсилон', theta: 'тета', lambda: 'лямбда', mu: 'мю', pi: 'пи', rho: 'ро', sigma: 'сигма', phi: 'фи', omega: 'омега' },
  },
};
const wordsFor = (lang: string): Words => WORDS[(LOCALES as readonly string[]).includes(lang) ? lang as Locale : 'en'];

type Sign = keyof Words['signs'];
const COMMANDS: Record<string, Sign> = {
  times: 'times', cdot: 'times', div: 'div', pm: 'pm', le: 'le', leq: 'le', ge: 'ge', geq: 'ge', ne: 'ne', neq: 'ne', approx: 'approx', sim: 'approx',
  to: 'to', rightarrow: 'to', longrightarrow: 'to', Rightarrow: 'to', infty: 'infty', circ: 'deg', degree: 'deg', prime: 'prime', lt: 'lt', gt: 'gt', '%': 'percent',
};
const CHARS: Record<string, Sign> = {
  '=': 'eq', '≠': 'ne', '≈': 'approx', '<': 'lt', '>': 'gt', '≤': 'le', '≥': 'ge', '+': 'plus', '-': 'minus', '−': 'minus', '±': 'pm', '×': 'times', '·': 'times', '⋅': 'times', '*': 'times', '÷': 'div', '/': 'div',
  '→': 'to', '∞': 'infty', '°': 'deg', '%': 'percent', "'": 'prime', '′': 'prime',
};

/** Join words; a Hebrew prefix that ends in a maqaf ("מ־") stays attached to what follows. */
const join = (parts: string[]) => parts.filter(Boolean).join(' ').replace(/\s+/g, ' ').replace(/־ /g, '־').replace(/ ([,.;:)])/g, '$1').trim();

/** A formula in words: `\frac{a}{b} = c^2` → "a over b equals c squared". */
export const sayMath = (tex: string, lang: string): string => {
  const w = wordsFor(lang);
  const found = [...tex.matchAll(/\\[a-zA-Z]+|\\.|\d+(?:[.,]\d+)*|[^\s]/gu)], tokens = found.map((m) => m[0]);
  let i = 0;

  /** One argument: a group in braces, or the next single thing. */
  const arg = (): string => (tokens[i] === '{' ? (i++, until('}')) : i < tokens.length ? one() : '');
  /** The letters of \text{…} and \mathrm{…}, which belong together ("NaCl"). */
  const raw = (): string => {
    if (tokens[i] !== '{') return arg();
    const from = found[i].index + 1;
    let open = 0;
    do { if (tokens[i] === '{') open++; else if (tokens[i] === '}') open--; i++; } while (open > 0 && i < tokens.length);
    return tex.slice(from, open ? tex.length : found[i - 1].index).replace(/[_^{}\\]/g, ' ').trim();
  };
  const until = (end: string): string => {
    const out: string[] = [];
    while (i < tokens.length && tokens[i] !== end) out.push(one());
    i++;
    return join(out);
  };
  /** "from 0 to 1" after an integral or a sum; "x goes to 0" after a limit. */
  const limits = (kind: 'int' | 'sum' | 'lim'): string => {
    let low = '', high = '';
    for (let n = 0; n < 2; n++) {
      if (tokens[i] === '_') { i++; approaching = kind === 'lim'; low = arg(); approaching = false; } else if (tokens[i] === '^') { i++; high = arg(); }
    }
    return join([w.signs[kind], low && (kind === 'lim' ? `, ${low},` : `${w.signs.from} ${low}`), high && `${w.signs.until} ${high}`]);
  };
  let approaching = false;

  const one = (): string => {
    const tk = tokens[i++];
    if (tk === '{') return until('}');
    if (tk === '}') return '';
    if (tk === '^') {
      const p = arg();
      if (p === '2') return w.squared;
      if (p === '3') return w.cubed;
      // Degrees, primes, and the charge of an ion ("Ca 2 plus") are said as they stand.
      if (p === w.signs.deg || p === w.signs.prime || p === w.signs.plus || p === w.signs.minus || p.endsWith(` ${w.signs.plus}`) || p.endsWith(` ${w.signs.minus}`)) return p;
      return p && w.power(p);
    }
    if (tk === '_') return arg();
    if (!tk.startsWith('\\')) {
      if (approaching && tk === '→') return w.signs.near;
      if (/^[fghFGP]$/.test(tk) && tokens[i] === '(') return `${tk} ${w.signs.of}`;
      return CHARS[tk] ? w.signs[CHARS[tk]] : /[[\]&~|()]/.test(tk) ? '' : tk;
    }
    const name = tk.slice(1);
    if (/^[dt]?frac$/.test(name)) { const a = arg(), b = arg(); return `${w.over(a, b)},`; }
    if (name === 'sqrt') {
      if (tokens[i] === '[') { i++; const n = until(']'); return w.rootN(n, arg()); }
      return w.root(arg());
    }
    if (/^(text|mathrm|mathbf|operatorname|textbf|mathit|ce)$/.test(name)) return raw();
    if (name === 'int' || name === 'sum' || name === 'lim') return limits(name);
    if (/^(to|rightarrow)$/.test(name) && approaching) return w.signs.near;
    if (name === 'sin' || name === 'cos' || name === 'tan' || name === 'log' || name === 'ln') return w[name];
    if (COMMANDS[name]) return w.signs[COMMANDS[name]];
    if (/^(var)?(alpha|beta|gamma|delta|epsilon|zeta|eta|theta|iota|kappa|lambda|mu|nu|xi|pi|rho|sigma|tau|upsilon|phi|chi|psi|omega)$/i.test(name)) {
      const letter = name.replace(/^var/, '').toLowerCase();
      return w.greek[letter] ?? letter;
    }
    return ''; // \left, \quad and other layout has nothing to say
  };

  const out: string[] = [];
  while (i < tokens.length) out.push(one());
  return join(out).replace(/,$/, '').replace(/,+/g, ',');
};

/** Signs in ordinary text that voices skip or misread. A plain "-" or "/" stays: there it is a dash or "and/or". */
export const saySigns = (text: string, lang: string): string => {
  const w = wordsFor(lang);
  return text
    .replace(/https?:\/\/(?:www\.)?([^\s/]+)\S*/g, '$1')
    .replace(/\p{Extended_Pictographic}\uFE0F?/gu, ' ')
    .replace(/\s*[→⇒⟶]\s*/g, ', ')
    .replace(/²/g, ` ${w.squared} `).replace(/³/g, ` ${w.cubed} `)
    .replace(/[₀-₉]/g, (c) => ` ${c.charCodeAt(0) - 0x2080}`)
    // "7 - 2" is a sum; voices leave the minus out.
    .replace(/(\d|\))\s+[-−]\s+(?=[\d(_?])/g, `$1 ${w.signs.minus} `).replace(/(\d)−(?=\d)/g, `$1 ${w.signs.minus} `)
    .replace(/(\d|\))\s*\+\s*(?=[\d(_?])/g, `$1 ${w.signs.plus} `)
    // A place to fill in.
    .replace(/_{2,}/g, ` ${w.blank} `)
    .replace(/\s*([=≠≈≤≥×÷±∞])\s*/g, (_m, c: string) => ` ${w.signs[CHARS[c]]} `)
    .replace(/(\d)\s*°(?![CFС])/g, `$1 ${w.signs.deg} `)
    .replace(/\s+/g, ' ').replace(/־ /g, '־').replace(/ ([,.;:!?)])/g, '$1').trim();
};
