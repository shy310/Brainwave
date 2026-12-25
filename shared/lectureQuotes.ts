// The tutor's answers about a lecture: it marks the lecture's own words, code takes the marks out of the text and looks the words up.
import { regex } from './regex.js';
import { MIN_QUOTE_WORDS, placesInLecture, quoteReader } from './quotes.js';

const OPEN = '{{lecture:';
// Up to the last "}}" before the next mark: a quote may hold LaTeX like \frac{a}{b^{2}}.
const MARK = /[ \t]*\{\{\s*lecture:((?:(?!\{\{\s*lecture:)[^\n])*)\}\}/gi;

export const QUOTE_MARKS = `When you use what the lecture says, copy 5–25 words in a row from it exactly, in the lecture's own language, and put them on a line of their own after that paragraph, like this:
${OPEN} the exact words}}
The app hides this line, looks the words up and shows the student the place in the lecture. At most three in a reply, only words that say the same as your paragraph. Never invent, translate or shorten them; without a fitting place, leave the line out. Don't mention these lines.`;

/** The answer as a student reads it, and the words it says are the lecture's. Also while it is still being written. */
export const splitQuotes = (reply: string): { text: string; quotes: string[] } => {
  const quotes: string[] = [];
  let text = reply.replace(MARK, (_, words: string) => { const q = words.trim().replace(/^["“„«]|["”“»]$/g, '').trim(); if (q) quotes.push(q); return ''; });
  // A mark that isn't finished yet, or never will be.
  const at = text.lastIndexOf('{{');
  if (at >= 0) {
    const rest = text.slice(at).replace(/^\{\{\s*/, '{{').toLowerCase();
    if (OPEN.startsWith(rest) || (rest.startsWith(OPEN) && !rest.includes('\n'))) text = text.slice(0, at);
  }
  text = text.replace(/\n[ \t]*\{$/, '\n');
  if (quotes.length || text.length !== reply.length) text = text.replace(/\n{3,}/g, '\n\n').trimEnd();
  return { text, quotes: [...new Set(quotes)] };
};

const count = regex(String.raw`[\p{L}\p{N}]+`, 'gu');
export interface FoundQuote { words: string; /** The part of the transcript; none for words from the slides. */ start?: number }

/** Only words that really are in the lecture, as the lecture has them. `invented`: it quoted, and none of it is there. */
export const findQuotes = (quotes: string[], lecture: { segments: { start: number; text: string }[]; slides?: string | null }): { found: FoundQuote[]; invented: boolean } => {
  const asked = quotes.filter((q) => (q.match(count)?.length ?? 0) >= MIN_QUOTE_WORDS);
  if (!asked.length) return { found: [], invented: false };
  const said = quoteReader(lecture.segments.map((s) => s.text).join('\n\n')), shown = quoteReader(lecture.slides ?? '');
  const places = placesInLecture(lecture.segments, asked);
  const found = asked.flatMap((q, i): FoundQuote[] => {
    const at = places[i];
    if (at) return [{ words: said(q), start: at.start }];
    const words = shown(q);
    return words ? [{ words }] : [];
  });
  return { found: found.filter((f, i) => found.findIndex((g) => g.words === f.words) === i).slice(0, 3), invented: !found.length };
};
