// Maths written as plain text ("13 - 5 = 8") inside a Hebrew or Arabic sentence.
// The browser lays out such a line from the right, number by number, so the reader
// sees "8 = 5 - 13", and "-5" becomes "5-". This finds those pieces, so that they
// can be kept from left to right, the way maths is written in all four languages.

/** A number with its unit, or a single Latin letter: "3.5", "20%", "2x", "5 cm", "x²". */
const VALUE = '[-−+]?(?:\\d+(?:[.,:]\\d+)*(?:\\s?(?:[%°‰]|[A-Za-z]{1,3}(?![A-Za-z])))?|[A-Za-z](?![A-Za-z]))[⁰¹²³⁴-⁹₀-₉]*';
const PART = `[(\\[√|]*${VALUE}(?:[)\\]|]+[⁰¹²³⁴-⁹]*)?`;
/** A hyphen counts as minus only with spaces around it: "1939-1945" and a phone number are left alone. */
const SIGN = '\\s*[=+±×÷·∙*/^<>≤≥≈≠−]\\s*|\\s+[-–]\\s+|(?=\\()';
const RUN = new RegExp(`${PART}(?:(?:${SIGN})${PART})+(?:\\s*=(?:\\s*(?:\\?|_+|…|□))?)?|\\([-−]\\d+(?:[.,]\\d+)*\\)[⁰¹²³⁴-⁹]+|[-−]\\d+(?:[.,]\\d+)*[⁰¹²³⁴-⁹]*%?`, 'g');
const RTL = /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufefc]/;
const PAIRS: Record<string, string> = { ')': '(', ']': '[' };

/** Brackets that belong to the sentence around it: "(כמו 3 + 4)" ends with one. */
const trimmed = (s: string): [start: number, end: number] => {
  let start = 0, end = s.length;
  const count = (c: string) => s.slice(start, end).split(c).length - 1;
  while (end > start && PAIRS[s[end - 1]] && count(s[end - 1]) > count(PAIRS[s[end - 1]])) end--;
  while (end > start && ((s[start] === '(' && count('(') > count(')')) || (s[start] === '[' && count('[') > count(']')))) start++;
  return [start, end];
};

export interface Piece { text: string; math: boolean }

/** The text cut into maths and everything else. Joined again it is the same text, character for character. */
export const mathRuns = (text: string): Piece[] => {
  // In a sentence of Latin or Cyrillic words nothing can turn round.
  if (!/\d/.test(text) || !/[-−+±=<>×÷·∙*/^≤≥≈≠(]/.test(text) || (!RTL.test(text) && /\p{L}{4,}/u.test(text))) return [{ text, math: false }];
  const out: Piece[] = [];
  let last = 0;
  for (const m of text.matchAll(RUN)) {
    const [from, to] = trimmed(m[0]);
    let start = m.index + from;
    const end = m.index + to, before = text[start - 1] ?? ' ';
    // "speed = 5" is a Latin word and stays in order by itself.
    if (/[A-Za-z\d]/.test(before)) continue;
    // "ב-5 נקודות": this hyphen joins a word to the number.
    if (/[-−+]/.test(text[start]) && /[\p{L}\p{M}"'׳״]/u.test(before)) {
      start++;
      if (!/[^\d.,%\s]/.test(text.slice(start, end))) continue;
    }
    if (start > last) out.push({ text: text.slice(last, start), math: false });
    out.push({ text: text.slice(start, end), math: true });
    last = end;
  }
  if (last < text.length) out.push({ text: text.slice(last), math: false });
  return out;
};
