/**
 * Amounts as strips, drawn as long as they are: what is left and what is gone, what is more and how much more, and
 * percentages next to what they are percentages of. One moment is one line of text, its strips separated by ";":
 *   '"Price" 40 + 40 gone = 40'                  80, of which 40 is taken away; "=" is what is left
 *   '"Price" 80; "Percent" 25% + 75% gone of 80' the second strip in percent, 100% as long as 80
 *   '"Now" 60? + 60 gone; "Sara" 3x5 = 15?'      "?" hides a number, but the true one is always written down
 * So the app draws true lengths, adds up by itself, and knows the answer to every question about the picture.
 */
export interface Piece { value: number; times: number; gone: boolean; hidden: boolean }
export interface Strip { name: string; pieces: Piece[]; /** In percent of this number. */ of: number | null; total: { value: number; hidden: boolean } | null }
export type Strips = Strip[];

export const STRIPS_MOST = 3, NAME_MOST = 18;
/** Of a picture 100 wide: the longest strip, and what one letter of a number on it takes. */
export const STRIP_WIDE = 74, LETTER = 2.5;
const near = (a: number, b: number) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(a), Math.abs(b));
const tidy = (n: number) => Number(n.toFixed(6));

export const leftOf = (s: Strip) => tidy(s.pieces.reduce((n, p) => n + (p.gone ? 0 : p.value * p.times), 0));
const wholeOf = (s: Strip) => s.pieces.reduce((n, p) => n + p.value * p.times, 0);
/** How long one of its numbers is, in the numbers of the others. */
const unitOf = (s: Strip) => (s.of === null ? 1 : s.of / 100);
export const longest = (all: readonly Strips[]) => Math.max(...all.flat().map((s) => wholeOf(s) * unitOf(s)));
export const lengthOf = (s: Strip, value: number, most: number) => (value * unitOf(s) / most) * STRIP_WIDE;

export const shownNumber = (n: number, percent: boolean, comma = false) => `${comma ? String(n).replace('.', ',') : n}${percent ? '%' : ''}`;

export const parseStrips = (text: string): { strips: Strips } | { error: string } => {
  const strips: Strips = [];
  for (const line of text.split(/;(?=(?:[^"]*"[^"]*")*[^"]*$)/)) {
    const m = /^\s*"([^"]+)"\s*([^="]+?)(?:=\s*([\d.]+)(%?)(\?)?)?\s*$/.exec(line), of = m && /^(.*?)\s+of\s+([\d.]+)$/.exec(m[2].trim());
    if (!m) return { error: 'write every strip as a name in quotes and its parts, like "Price" 40 + 40 gone = 40' };
    const name = m[1].trim(), inPercent = m[2].includes('%');
    if (name.length > NAME_MOST) return { error: `the name "${name}" is longer than ${NAME_MOST} letters` };
    if (inPercent !== Boolean(of)) return { error: inPercent ? 'say what 100% is, like "Percent" 25% + 75% gone of 80' : '"of" belongs to a strip in percent' };
    const pieces: Piece[] = [];
    for (const part of (of ? of[1] : m[2]).split('+')) {
      const p = /^\s*(?:(\d+)\s*[x×]\s*)?(\d+(?:\.\d+)?)(%?)(\?)?\s*(gone)?\s*$/.exec(part);
      if (!p || Boolean(p[3]) !== inPercent) return { error: `"${part.trim()}" is not a part. Write a number, "4x20" for four equal parts, "40 gone" for what is taken away, "40?" to hide it` };
      const value = Number(p[2]), times = Number(p[1] ?? 1);
      if (!(value > 0) || times < 1 || times > 12) return { error: `"${part.trim()}" can't be drawn: a part is more than 0, and at most 12 are equal` };
      pieces.push({ value, times, gone: Boolean(p[5]), hidden: Boolean(p[4]) });
    }
    if (pieces.length > 4) return { error: 'at most 4 different parts in one strip' };
    const strip: Strip = { name, pieces, of: of ? Number(of[2]) : null, total: m[3] ? { value: Number(m[3]), hidden: Boolean(m[5]) } : null }, left = leftOf(strip);
    if (strip.of !== null && !(strip.of > 0)) return { error: '100% must be more than 0' };
    if (strip.total && (Boolean(m[4]) !== inPercent || !near(strip.total.value, left))) return { error: `what is left in "${name}" is ${shownNumber(left, inPercent)}, not ${m[3]}${m[4]}. Correct what you say about it` };
    strips.push(strip);
  }
  if (strips.length > STRIPS_MOST) return { error: `at most ${STRIPS_MOST} strips` };
  if (new Set(strips.map((s) => s.name)).size !== strips.length) return { error: 'every strip needs a name of its own' };
  return { strips };
};

export const stripsText = (all: Strips) => all.map((s) => {
  const n = (v: number, hidden: boolean) => `${v}${s.of === null ? '' : '%'}${hidden ? '?' : ''}`;
  return `"${s.name}" ${s.pieces.map((p) => `${p.times > 1 ? `${p.times}x` : ''}${n(p.value, p.hidden)}${p.gone ? ' gone' : ''}`).join(' + ')}${s.of === null ? '' : ` of ${s.of}`}${s.total ? ` = ${n(s.total.value, s.total.hidden)}` : ''}`;
}).join('; ');
export const stripsOf = (text: string): Strips => { const r = parseStrips(text); if ('error' in r) throw new Error(r.error); return r.strips; };

/** A number that has no room on its part, or null. */
export const tooThin = (all: readonly Strips[]): string | null => {
  const most = longest(all);
  for (const s of all.flat()) for (const p of s.pieces) {
    const word = shownNumber(p.value, s.of !== null);
    if (lengthOf(s, p.value, most) < word.length * LETTER + 1) return word;
  }
  return null;
};

/** For the tutor and the transcript; a hidden number stays hidden. */
export const stripsTold = (all: Strips, comma = false) => all.map((s) => {
  const n = (v: number, hidden: boolean) => (hidden ? '?' : shownNumber(v, s.of !== null, comma));
  return `${s.name}: ${s.pieces.map((p) => { const x = `${p.times > 1 ? `${p.times} × ` : ''}${n(p.value, p.hidden)}`; return p.gone ? `(− ${x})` : x; }).join(' + ')}${s.total ? ` = ${n(s.total.value, s.total.hidden)}` : ''}`;
}).join('; ');

/** The check of a question: "strips ?" (the hidden number), "strips "Price"" (what is left of it), and "next …" for the end of the next scene. */
export const readStripsCheck = (check: string) => { const m = /^\s*(next\s+)?strips\s+(?:(\?)|"([^"]+)")\s*$/i.exec(check); return m && { next: Boolean(m[1]), name: m[3]?.trim() ?? null }; };
export const stripsAnswer = (all: Strips, name: string | null, open: boolean): number | { error: string } => {
  if (name) {
    const s = all.find((x) => x.name === name);
    if (!s) return { error: `there is no strip "${name}"` };
    return open && (s.total ? !s.total.hidden : s.pieces.length === 1 && s.pieces[0].times === 1 && !s.pieces[0].hidden) ? { error: 'the answer is already in the picture. Hide it with "?"' } : leftOf(s);
  }
  const hidden = [...new Set(all.flatMap((s) => [...s.pieces, ...(s.total ? [s.total] : [])].filter((p) => p.hidden).map((p) => tidy(p.value))))];
  return hidden.length === 1 ? hidden[0] : { error: hidden.length ? 'more than one number is hidden' : 'no number is hidden there. Hide it with "?"' };
};
/** Is this option exactly that number, with any sign for money or percent around it? */
export const isAmount = (option: string, n: number): boolean => {
  const all = option.replace(/(\d)[\s\u00a0\u202f](?=\d{3}(?!\d))/g, '$1').match(/\d+(?:[.,]\d+)*/g) ?? [];
  return all.length === 1 && [all[0].replace(',', '.'), all[0].replace(/,/g, '')].some((x) => near(Number(x), n));
};
