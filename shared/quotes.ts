// Where a lecture says it. A video or podcast made from a lecture copies the
// lecture's own words beside what it teaches. AI scripts drift away from their
// source, mostly near the end, so code looks every quote up: words that are not
// in the lecture are never shown, and a part without any goes back to the AI.

/** The transcript starts here in the text sent to the AI; the notes before it were written by an AI too. */
const TRANSCRIPT = 'Transcript:\n';
const GAP = '\n\n[…]\n\n';

/** What the AI reads of a lecture. A long recording loses its middle, not its end: the notes cover all of it. */
export const lectureMaterial = (o: { notes?: string; transcript: string; slides?: string | null }, max = 80_000): string => {
  const notes = o.notes?.trim() ? `Notes:\n${o.notes.trim().slice(0, 25_000)}\n\n` : '';
  const slides = o.slides?.trim() ? `\n\nSlides:\n${o.slides.trim().slice(0, 12_000)}` : '';
  const room = max - notes.length - slides.length - TRANSCRIPT.length;
  const said = o.transcript.trim();
  const head = Math.floor((room - GAP.length) * 0.6);
  return `${notes}${TRANSCRIPT}${said.length <= room ? said : said.slice(0, head) + GAP + said.slice(said.length - (room - GAP.length - head))}${slides}`;
};

/** The part a quote may come from: what was said and shown, not the notes. */
export const quotable = (material: string): string => {
  const at = material.indexOf(TRANSCRIPT);
  return at < 0 ? material : material.slice(at + TRANSCRIPT.length);
};

/** Enough was said or shown to quote from. A lecture that is little more than its notes gets no quotes. */
export const canQuote = (material: string | undefined): material is string => Boolean(material) && (quotable(material!).match(/[\p{L}\p{N}]+/gu)?.length ?? 0) >= 60;

interface Word { w: string; from: number; to: number }
/** Words without case, punctuation or vowel marks, each with its place in the text. */
const wordsOf = (text: string): Word[] => [...text.matchAll(/[\p{L}\p{N}][\p{L}\p{N}\p{M}]*/gu)]
  .map((m) => ({ w: m[0].normalize('NFKD').replace(/\p{M}|ـ/gu, '').toLowerCase(), from: m.index, to: m.index + m[0].length }))
  .filter((x) => x.w);

/** Fewer words than this prove nothing. */
export const MIN_QUOTE_WORDS = 4;
/** The AI tidies a word or two while copying; more than that is another sentence. */
const ENOUGH = 0.8;

/** Reads many quotes against one text. */
export const quoteFinder = (text: string) => {
  const words = wordsOf(text);
  const places = new Map<string, number[]>();
  words.forEach((x, i) => { const at = places.get(x.w); if (at) at.push(i); else places.set(x.w, [i]); });

  /** Follow the quote from word `start` of the text, allowing small gaps on both sides. */
  const follow = (quote: Word[], start: number, first: number) => {
    let hits = 0, at = start - 1;
    for (let q = first; q < quote.length; q++) {
      for (let k = 1; k <= 3 && at + k < words.length; k++) {
        if (words[at + k].w === quote[q].w) { at += k; hits++; break; }
      }
    }
    return { hits, end: at };
  };

  /** Where the quote stands, as a range of the text; null when these words are not there. */
  return (quote: string): { from: number; to: number } | null => {
    const q = wordsOf(quote);
    if (q.length < MIN_QUOTE_WORDS) return null;
    let best: { hits: number; start: number; end: number } | null = null;
    // The first word may be the one that was tidied, so the next two can start it as well.
    for (let first = 0; first < 3; first++) {
      for (const start of places.get(q[first].w) ?? []) {
        const { hits, end } = follow(q, start, first);
        if (!best || hits > best.hits || (hits === best.hits && end - start < best.end - best.start)) best = { hits, start, end };
      }
      if (best?.hits === q.length) break;
    }
    if (!best || best.hits / q.length < ENOUGH) return null;
    // "$40%" is one thing: signs that touch the first and the last word belong to them.
    const { from } = words[best.start], { to } = words[best.end];
    return { from: from - (/[$€£₪₽−(«“"-]*$/u.exec(text.slice(Math.max(0, from - 3), from))?.[0].length ?? 0), to: to + (/^[%°₪₽€)»”"]*/u.exec(text.slice(to, to + 3))?.[0].length ?? 0) };
  };
};

/** The lecture's own words for a quote ("" when it doesn't say this): what a student is shown, never the AI's copy. */
export const quoteReader = (material: string) => {
  const text = quotable(material);
  const find = quoteFinder(text);
  return (quote: string): string => {
    const at = find(quote);
    return at ? text.slice(at.from, at.to).replace(/\s+/g, ' ') : '';
  };
};

interface Part { name: string; quotes: string[] }
/** Check the quotes of a script, chapter by chapter. `read` comes from quoteReader. */
export const checkQuotes = (parts: Part[], read: (quote: string) => string): string[] => {
  const problems: string[] = [];
  const invented = parts.flatMap((p) => p.quotes).filter((x) => x && !read(x));
  for (const x of invented.slice(0, 4)) problems.push(`"from": "${x.slice(0, 120)}" is not in the lecture. Copy the lecture's exact words, or change what is said so that it matches the lecture.`);
  const silent = parts.filter((p) => !p.quotes.some((x) => x && read(x)));
  // The opening may be a puzzle from the student's own world.
  for (const p of silent) if (p !== parts[0] || parts.length < 3) problems.push(`The part "${p.name}" shows no place in the lecture ("from"). Teach what the lecture says there and quote it.`);
  return problems;
};

/** For the prompts, only when the source is a lecture. `on` is where the field goes. */
export const quotePrompt = (on: string) => `
WHERE THE LECTURE SAYS IT
Teach what THIS lecture taught, in its terms, with its method and its examples. The last third is where scripts start to make things up: go back to the lecture for it.
When ${on} first gives an idea from the lecture, put in "from" 5–25 words in a row copied exactly from the Transcript or the Slides (not the Notes), in the lecture's own language, that say the same thing. Every part has at least one. A program looks the words up, and the student can jump to that place. Leave "from" out everywhere else.
You may add an example or a comparison of your own, but no new facts about the topic. If the lecture is wrong about something, don't repeat the mistake: say it correctly, without "from".
`;

/** The segment of a lecture where a quote stands, and its place in that segment's text. */
export const placeInLecture = (segments: { start: number; text: string }[], quote: string): { start: number; from: number; to: number } | null => placesInLecture(segments, [quote])[0];

export const placesInLecture = (segments: { start: number; text: string }[], quotes: string[]) => {
  const begins: number[] = [];
  let text = '';
  for (const s of segments) { begins.push(text.length); text += `${s.text}\n\n`; }
  const find = quoteFinder(text);
  return quotes.map((quote) => {
    const at = quote ? find(quote) : null;
    if (!at) return null;
    const n = begins.findLastIndex((b) => b <= at.from);
    return { start: segments[n].start, from: at.from - begins[n], to: Math.min(at.to - begins[n], segments[n].text.length) };
  });
};
