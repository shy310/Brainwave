// Written text (with its small markdown and formulas) as sentences for a voice.
import { sayMath, saySigns } from '@shared/say';
import { splitSentences } from '@shared/speech';
import { parseInline, type Inline } from '@/lib/rich';

export const sayInline = (nodes: Inline[], lang: string): string => nodes.map((n) => {
  switch (n.t) {
    case 'text': case 'code': return n.v;
    case 'br': return '. ';
    case 'math': return ` ${sayMath(n.v, lang)} `;
    default: return sayInline(n.c, lang);
  }
}).join('');

const SCRIPT: [string, RegExp][] = [['he', /[\u0590-\u05ff]/g], ['ar', /[\u0600-\u06ff]/g], ['ru', /[\u0400-\u04ff]/g], ['', /[a-z\u00c0-\u024f]/gi]];
/** The language of one part: the text's own, unless this part is clearly in another script (an English term in Hebrew notes). */
export const langOf = (text: string, main: string): string => {
  const words = parseInline(text).filter((n) => n.t !== 'math' && n.t !== 'code').map((n) => ('v' in n ? n.v : 'c' in n ? sayInline(n.c, main) : ' ')).join('');
  const counts = SCRIPT.map(([lang, re]) => [lang, words.match(re)?.length ?? 0] as const);
  const own = counts.find(([lang]) => lang === (SCRIPT.some(([l]) => l === main) ? main : main === 'uk' ? 'ru' : ''))![1];
  const [best, n] = counts.reduce((a, b) => (b[1] > a[1] ? b : a));
  return own > 0 || n < 3 ? main : best || 'en';
};

/** The sentences of one part, as they are said. */
export const sentencesOf = (nodes: Inline[], lang: string): string[] =>
  splitSentences(saySigns(sayInline(nodes, lang), lang)).filter((x) => /[\p{L}\p{N}]/u.test(x));

/** A question, an answer or one side of a card, ready to be said. */
export const linesOf = (text: string, main: string): { text: string; lang: string; last: boolean }[] => {
  const lang = langOf(text, main);
  const said = sentencesOf(parseInline(text), lang);
  return said.map((x, i) => ({ text: x, lang, last: i === said.length - 1 }));
};
