// Inline tokens, in priority order: code, display-ish \( \), $math$, **bold**, *em*.
export const INLINE = /(`[^`\n]+`)|\\\((.+?)\\\)|(?<![\\$\w])\$(?!\s)([^$\n]+?)(?<!\s)\$(?!\d)|\*\*(.+?)\*\*|(?<![*\w])\*(?!\s)([^*\n]+?)(?<!\s)\*(?![*\w])/g;

/**
 * AI text without its Markdown and math marks, for places that show plain text
 * (search results). Only marks the app would render are dropped, so "$5" keeps its sign.
 */
export const plain = (s: string): string => s
  .replace(INLINE, (_m, code?: string, paren?: string, math?: string, bold?: string, em?: string) =>
    code?.slice(1, -1) ?? paren ?? math ?? plain(bold ?? em ?? ''))
  .trim();
