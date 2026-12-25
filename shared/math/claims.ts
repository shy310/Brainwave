import { spokenNumbers, spokenSums } from './spoken.js';
import { parseExpr, evalExpr, show, tidyMath, varsOf, type Expr } from './expr.js';

/**
 * The sums somebody claims in a text: "3 · 14 = 42", also between $…$. Each one with only numbers in it is
 * worked out here, so a slip by the AI can be caught. It is careful: whatever could be meant in another way
 * (rounding, a remainder, units, equations with an unknown) is left alone, because calling a right line wrong
 * would be worse than missing a wrong one.
 */
export interface Claim {
  /** The side with the sum in it, and what it really comes to. */
  sum: Expr; value: number;
  /** What the text says it comes to. */
  said: number;
  right: boolean;
}

/** Signs that make a piece mean something else than plain sums. */
const LEAVE = /[_%!…°#&]|\\(?:[dt]?frac\s*\d|(?:l|c|v|d)?dots|text|mathrm|circ|overline|bmod|pmod|mod|begin|log|ln|sin|cos|tan|sum|int|lim)|\b(?:sin|cos|tan|log|ln|exp|mod)\b|\.\.\.|\d\s+\d|\d\s*\\[dt]?frac|\d[½⅓⅔¼¾⅕⅛]/;
const isNumber = (e: Expr): boolean => e.t === 'num' || (e.t === 'neg' && isNumber(e.a));
const divides = (e: Expr): boolean => e.t === 'div' || e.t === 'fn' || ('a' in e && divides(e.a)) || ('b' in e && divides(e.b));

/** What stands between two "=" signs, if it is a sum. */
const read = (side: string, comma: boolean): { e: Expr; decimals: number } | null => {
  if (LEAVE.test(side)) return null;
  const tidy = tidyMath(side, comma);
  const e = parseExpr(tidy);
  if (!e || varsOf(e).size) return null;
  return { e, decimals: Math.max(0, ...[...tidy.matchAll(/\d\.(\d+)/g)].map((m) => m[1].length)) };
};

const claimsIn = (chain: string, comma: boolean): Claim[] => {
  // "0,333" and, in Russian, "1,000" can be read in two ways.
  if (/(?:^|\D)0,\d{3}(?!\d)/.test(chain) && !comma) return [];
  if (comma && /\d,000(?!\d)/.test(chain)) return [];
  const sides = chain.replace(/!=|<=|>=|=>|==|\\(?:neq?|leq?|geq?)\b/g, '≠').split('=').map((s) => read(s, comma));
  return sides.slice(1).flatMap((b, i): Claim[] => {
    const a = sides[i];
    if (!a || !b || (isNumber(a.e) && isNumber(b.e))) return [];
    const [sum, other] = isNumber(a.e) ? [b, a] : [a, b];
    return judge(sum.e, evalExpr(other.e), isNumber(other.e), Math.max(a.decimals, b.decimals));
  });
};
/** `decimals`: how exactly it is said. */
const judge = (sum: Expr, said: number, plain: boolean, decimals: number): Claim[] => {
  const value = evalExpr(sum), off = Math.abs(value - said);
  if (!Number.isFinite(value) || !Number.isFinite(said)) return [];
  if (off <= 1e-9 * Math.max(1, Math.abs(value))) return [{ sum, value, said, right: true }];
  // 17 ÷ 5 = 3 (and 2 left over), √2 = 1: cut off or rounded to a whole number.
  if (off < 1 && plain && Number.isInteger(said) && divides(sum)) return [];
  // 2 ÷ 3 = 0.67, and 3.14 · 25 = 78.54 (worked out with the whole of π).
  if (decimals && off <= Math.max(1.01 * 10 ** -decimals, 0.002 * Math.abs(value))) return [];
  return [{ sum, value, said, right: false }];
};
/** The ones said in words: "three times fourteen is 44". */
const spokenClaims = (text: string, asking: boolean): Claim[] => spokenSums(text, asking).flatMap(({ sum, inOrder, said }) => {
  const e = parseExpr(sum), other = inOrder ? parseExpr(inOrder) : null;
  if (!e) return [];
  const places = Math.max(...`${sum} ${said}`.split(/[^\d.]+/).map((n) => n.split('.')[1]?.length ?? 0));
  const plain = judge(e, said, true, places), left = other ? judge(other, said, true, places) : plain;
  // "Two plus three times four is twenty": said from left to right it is right.
  return !plain.length || !left.length ? [] : plain[0].right ? plain : left[0].right ? left : plain;
});

/** Digits, signs and brackets with at least one "=" between them, in ordinary text. */
const PLAIN = /[-−]?[\d(√][\d\s.,+\-−–×·*÷/^()²³√]*(?:=\s*[-−]?[\d(√][\d\s.,+\-−–×·*÷/^()²³√]*)+/g;

/** `asking`: also what is asked ("3 · 14 = 44?"): a student's question is worth checking, the AI's claims nothing. */
export const claimsOf = (text: string, asking = false): Claim[] => {
  const comma = /[а-яё]/i.test(text);
  const out: Claim[] = [];
  const clean = text.replace(/```[\s\S]*?(?:```|$)/g, '\n').replace(/`[^`\n]*`/g, ' ~ ').replace(/\*\*|__/g, '').replace(/(\d)[ \t]*[xXхХ][ \t]*(?=\d)/g, '$1×').replace(/\{,\}/g, ',').replace(/^[ \t]*(?:[-*•>]|\d+[.)]|#+)[ \t]+/gm, '');
  // Formulas first; a "~" stays in their place, so that text around one is not read as if it stood alone.
  const plain = clean.replace(/\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$|\\\(([\s\S]+?)\\\)|\\\[([\s\S]+?)\\\]/g, (all, a: string | undefined, b: string | undefined, c: string | undefined, d: string | undefined, at: number) => {
    if (!asking && /^\**\s*[?؟]/.test(clean.slice(at + all.length))) return ' ~ '; // a question claims nothing
    for (const part of (a ?? b ?? c ?? d ?? '').split(/\\(?:Rightarrow|implies|iff|to|quad|qquad|\\)|;|,\s|\n/)) out.push(...claimsIn(part, comma));
    return ' ~ ';
  });
  for (const line of plain.split('\n')) {
    if (line.length > 4000) continue; // no sentence is that long, and looking for sums in it takes too long
    for (const m of line.matchAll(PLAIN)) {
      const chain = m[0].replace(/[\s.,(]+$/, ''), before = line.slice(0, m.index).trimEnd(), after = line.slice(m.index + chain.length).replace(/^[.,)](?=\s|$)/, ' ');
      // "x + 3 = 5", "2x = 3 + 4", "12 : 4 = 3", "~ + 2 = 5": there is more to it than what was found.
      if (/[-−–+×·*÷/^=<>≤≥≈≠~]$|\d\s*:$|(?:^|[^\p{L}\p{M}])\p{L}$/u.test(before) || (m.index > 0 && /[\p{L}\d]/u.test(line[m.index - 1]))) continue;
      if (/^\s*[-−+×·*÷/^=<>≤≥≈≠~%°:]/.test(after) || (!asking && /^\s*[?؟]/.test(after)) || /^[\p{L}\d_]/u.test(after)) continue;
      if ((chain.match(/\(/g)?.length ?? 0) !== (chain.match(/\)/g)?.length ?? 0)) continue;
      out.push(...claimsIn(chain, comma));
    }
  }
  return out.concat(spokenClaims(plain, asking));
};

const shown = (v: number, comma: boolean) => {
  const s = String(Number(v.toFixed(4)));
  return `${Math.abs(v - Number(v.toFixed(4))) > 1e-9 ? '\\approx ' : ''}${comma ? s.replace('.', '{,}') : s}`;
};
/** For KaTeX: the sum with its right value ("3 · 14 = 42"), and the wrong one ("44"). */
export const claimTex = (c: Claim, comma = false): { right: string; said: string } => {
  const v = shown(c.value, comma), sum = show(c.sum, 'tex');
  return { right: `${comma ? sum.replace(/(\d)\.(\d)/g, '$1{,}$2') : sum} ${v.startsWith('\\') ? '' : '= '}${v}`, said: shown(c.said, comma) };
};

/**
 * The sums of a reply that are wrong. One that the student wrote first, or whose wrong result comes from them, is left out:
 * the tutor is talking about it, and the right result would be the answer.
 */
export const wrongClaims = (reply: string, student: string[] = []): Claim[] => {
  const theirs = new Set(student.flatMap((s) => (tidyMath(s, /[а-яё]/i.test(s)).match(/\d+(?:\.\d+)?/g) ?? []).map(Number).concat(spokenNumbers(s))));
  return claimsOf(reply).filter((c) => !c.right && !theirs.has(Math.abs(c.said)));
};

const plainNumber = (v: number) => String(Number(v.toFixed(6)));
/** "3 * 14 is 42, not 44", for the model. */
export const claimLine = (c: Claim): string => `${show(c.sum)} is ${plainNumber(c.value)}${c.right ? '' : `, not ${plainNumber(c.said)}`}`;

/**
 * For the model: the sums in what is said one after another, by hosts or by a teacher. One that is put right in the same
 * line or one of the next two is part of the talk: somebody guesses wrong, and somebody notices.
 */
export const spokenProblems = (lines: string[], name: (i: number) => string): string[] => lines.flatMap((line, i) => {
  const wrong = wrongClaims(line);
  if (!wrong.length) return [];
  const near = spokenNumbers(lines.slice(i, i + 3).join('. '));
  return wrong.filter((c) => !near.some((n) => Math.abs(n - c.value) < 1e-6)).map((c) => `${name(i)}: a calculator says that ${claimLine(c)}. Correct it and everything that follows from it. If it is meant to be wrong, the right number has to be said right after it.`);
});

/** For the model: the sums in its own texts that are wrong. */
export const sumProblems = (texts: (string | undefined)[]): string[] => texts.flatMap((s) => (s ? wrongClaims(s) : [])).map((c) =>
  `A calculator says that ${claimLine(c)}. Correct it and everything that follows from it. (Only leave it if the text says there that it is a mistake.)`);
