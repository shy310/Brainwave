// A podcast episode: two hosts talk about one question. This file holds the
// format, the pauses between lines, and the checks that keep a script from
// sounding written by a machine. The checks are plain rules (counting openers,
// stock phrases, who talks how much), so they are free, fast and tested.
import { z } from 'zod';
import { LikesSchema } from './profile.js';
import type { Locale } from './locales.js';
import { PODCAST_LENGTHS, PODCAST_STYLES, type PodcastLength, type PodcastStyle } from './limits.js';
import { KeepCardsSchema, prepareCards, type KeepCard } from './keep.js';
import { MediaSourceSchema, cleanSpoken } from './media.js';
import { canQuote, checkQuotes, quoteReader } from './quotes.js';
import { spokenProblems } from './math/claims.js';
import { splitSentences } from './speech.js';
import { TONES, type Tone } from './tone.js';
import { checkEquation, inLanguage } from './videoLesson.js';
export { PODCAST_LENGTHS, PODCAST_STYLES, type PodcastLength, type PodcastStyle } from './limits.js';

/** How a line follows the one before it. */
export const PACES = ['', 'quick', 'beat', 'think'] as const;
export type Pace = (typeof PACES)[number];

const text = (max: number) => z.string().max(max).default('').catch('');

/**
 * The listener's own answer to the question just asked: two or three things a listener could think.
 * They tap one, and the host who asked reacts to exactly that before the episode goes on.
 */
export interface Guess { options: string[]; /** Which one is right. */ answer: number; /** What the host says to each. */ replies: string[] }
const GuessSchema = z.object({
  options: z.array(z.string().max(80)).max(4),
  answer: z.number().int(),
  replies: z.array(z.string().max(300)).max(4),
});

/** A debate without one right answer: the listener takes a side before it and is asked again after it. */
export interface Stand { question: string; /** The side of host 0, and of host 1. */ sides: string[]; /** The strongest point for each side. */ best: string[] }
const StandSchema = z.object({ question: z.string().max(160), sides: z.array(z.string().max(80)).max(3), best: z.array(z.string().max(320)).max(3) });

export const PodcastLineSchema = z.object({
  speaker: z.number().int().min(0).max(1),
  text: z.string().min(1).max(1200),
  /** Set on the first line of a new chapter; otherwise "". */
  chapter: text(120),
  /** quick: jumps right in. beat: after a short silence. think: after time for the listener to answer. */
  pace: z.enum(PACES).default('').catch(''),
  /** How the host says it: laughing, doubtful, caught out. Most lines have none. */
  tone: z.enum(TONES).default('').catch(''),
  /** A calculation said in this line, as plain maths ("3*4 = 12"), for the checker. */
  check: text(160),
  /** Made from a lecture: the lecture's own words for this. */
  from: text(300),
  /** On a "think" line: the answers the listener can choose from. */
  guess: GuessSchema.nullish().catch(null),
});

export const PodcastScriptSchema = z.object({
  title: z.string().min(1).max(160),
  hosts: z.array(z.object({ name: z.string().min(1).max(40), role: text(80) })).length(2),
  lines: z.array(PodcastLineSchema).min(8).max(140),
  /** What to remember, for the card at the end. */
  takeaways: z.array(z.string().max(200)).max(5).default([]).catch([]),
  stand: StandSchema.nullish().catch(null),
  /** For Review, days later. */
  cards: KeepCardsSchema,
});
/** A saved episode; ones made before paces existed lack the newer fields. */
export interface PodcastLine { speaker: number; text: string; chapter: string; pace?: Pace; tone?: Tone; check?: string; from?: string; guess?: Guess | null }
export interface PodcastScript { title: string; hosts: { name: string; role: string }[]; lines: PodcastLine[]; takeaways?: string[]; cards?: KeepCard[]; stand?: Stand | null }

export const PodcastInputSchema = z.object({
  source: MediaSourceSchema,
  length: z.enum(PODCAST_LENGTHS).default('short'),
  style: z.enum(PODCAST_STYLES).default('chat'),
  likes: LikesSchema,
});

// ── Pauses ────────────────────────────────────────────────────────────────

/** Silence for the listener to answer in, whatever the playing speed. */
export const THINK_MS = 4500;
/** With answers to choose from on the screen: long enough to read them, short enough for someone who only listens. */
export const CHOOSE_MS = 9000;

/** The silence before line `i`, in ms. People leave about a fifth of a second between turns. */
export const gapBefore = (lines: PodcastLine[], i: number, rate = 1): number => {
  const line = lines[i], before = lines[i - 1];
  if (!line || !before) return 0;
  if (line.pace === 'think') return THINK_MS;
  const ms = line.chapter ? 1000 : line.pace === 'quick' ? 30 : line.pace === 'beat' ? 750 : line.speaker === before.speaker ? 380 : 220;
  return ms / rate;
};

// ── Checks ────────────────────────────────────────────────────────────────

/** Words an episode should have, for about 2, 4 and 9 minutes of talk. */
export const WORD_RANGE: Record<PodcastLength, [number, number]> = { quick: [240, 340], short: [480, 680], long: [1150, 1600] };
/** Hebrew, Arabic and Russian say the same in fewer words. */
const DENSITY: Record<Locale, number> = { en: 1, he: 0.78, ar: 0.78, ru: 0.8 };
export const wordRange = (length: PodcastLength, locale: Locale) => WORD_RANGE[length].map((n) => Math.round((n * DENSITY[locale]) / 10) * 10) as [number, number];

/** Phrases that make every generated podcast sound the same. */
const STOCK: Record<Locale, RegExp> = {
  en: /deep dive|\bdiv(?:e|ing) (?:right |straight )?in(?:to)?\b|let[’']?s unpack|(?:great|good|excellent|fantastic) question|mind[- ]?blow(?:n|ing)|game[- ]changer|buckle up|(?:in )?today[’']?s episode|stay curious|until next time|key takeaway|\bfascinating\b|in a nutshell|thanks for (?:listening|joining|tuning)/gi,
  he: /שאלה (?:מצוינת|מעולה|נהדרת|טובה)|(?:בואו |בוא )?נצלול|צלילה לעומק|מרתק|בפרק (?:הזה|של היום)|תודה שהאזנתם|עד הפעם הבאה|תישארו סקרנים|מפוצץ את המוח|בקצרה ולעניין/g,
  ar: /سؤال (?:رائع|ممتاز|جيد|جميل)|لنغ[وص]+|لنتعمق|نغوص|مذهل|في حلقة اليوم|حلقتنا اليوم|شكر[ًا]* (?:على|ل)\s?(?:الاستماع|استماعكم)|إلى اللقاء|ابقوا فضوليين/g,
  ru: /(?:отличный|хороший|прекрасный|замечательный) вопрос|(?:давай(?:те)?|мы) (?:нырн|погруз|окун)\S*|потрясающ\S*|взрыв мозга|в сегодняшнем выпуске|спасибо,? что слуша\S*|до новых встреч|оставайтесь с нами|увлекательн\S*/gi,
};
/** An opening that only says hello. */
const GREETING: Record<Locale, RegExp> = {
  en: /^(?:hi|hey|hello|welcome|good (?:morning|evening))\b/i,
  he: /^(?:שלום|היי|ברוכים|ברוכות|אהלן|בוקר טוב|ערב טוב)/,
  ar: /^(?:مرحب|أهل|السلام عليكم|صباح الخير|مساء الخير)/,
  ru: /^(?:привет|здравствуй|добро пожаловать|доброе утро|добрый (?:день|вечер)|всем привет)/i,
};
/** Agreeing as a reflex. */
const AGREE: Record<Locale, RegExp> = {
  en: /^(?:exactly|absolutely|totally|precisely|definitely|right|that[’']?s right|yes, exactly)\b/i,
  he: /^(?:בדיוק|לגמרי|נכון|בהחלט|ממש ככה|כן, בדיוק)/,
  ar: /^(?:بالضبط|تمام[ًا]*|صحيح|بالتأكيد|طبع[ًا]*|نعم، بالضبط)/,
  ru: /^(?:именно|точно|верно|абсолютно|совершенно верно|да, именно|безусловно)/i,
};

const words = (s: string) => s.split(/\s+/).filter(Boolean).length;
/** "Wait, really?" → "wait really": how a line begins, without punctuation. */
const opening = (s: string, n: number) => s.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, '').split(/\s+/).filter(Boolean).slice(0, n).join(' ');
const most = (list: string[]): [string, number] => {
  const n = new Map<string, number>();
  for (const x of list) if (x) n.set(x, (n.get(x) ?? 0) + 1);
  return [...n].sort((a, b) => b[1] - a[1])[0] ?? ['', 0];
};

/** "(laughs)", "[sighs]", "*pause*": directions a voice would read out loud. */
const stageDirections = (s: string) => s.replace(/\[[^\]]{1,40}\]|\*[^*\s][^*]{0,40}\*(?!\*)/g, ' ').replace(/^\s*\([^)]{1,30}\)\s*/, '');

/** Cut a long turn after a sentence, so the transcript stays readable and jumping is precise. */
const pieces = (t: string): string[] => {
  if (words(t) <= 55) return [t];
  const out: string[] = [];
  for (const s of splitSentences(t)) {
    if (out.length && words(out[out.length - 1]) + words(s) <= 40) out[out.length - 1] += ` ${s}`; else out.push(s);
  }
  return out;
};

/** The number an answer names: "1 500 ₽" → 1500, "0,75" → 0.75. */
const numberIn = (s: string): number | null => {
  const m = /-?\d+(?:\.\d+)?/.exec(s.replace(/(\d)[ \u00a0\u202f,](?=\d{3}(?!\d))/g, '$1').replace(/(\d),(?=\d)/g, '$1.').replace('−', '-'));
  return m ? Number(m[0]) : null;
};

/** Answers the listener can choose from, or null when they can't be trusted. */
const prepareGuess = (l: PodcastLine, where: string, problems: string[]): Guess | null => {
  const g = l.guess;
  if (!g) return null;
  const options = g.options.map(cleanSpoken), replies = options.map((_, i) => cleanSpoken(stageDirections(g.replies[i] ?? '')));
  const bad = l.pace !== 'think' ? '"guess" belongs on the line with "pace": "think"'
    : options.length < 2 || options.length > 3 || options.some((o) => !o) || new Set(options.map((o) => opening(o, 20) || o)).size < options.length ? '"guess" needs two or three different answers'
    : !options[g.answer] ? '"answer" in "guess" must be the number of the right option, counted from 0'
    : replies.some((r) => !r) || g.replies.length !== options.length ? '"guess" needs one reply for each option' : '';
  if (bad) { problems.push(`${where}: ${bad}.`); return null; }
  const values = options.map(numberIn);
  const result = l.check?.includes('=') && checkEquation(l.check) ? numberIn(l.check.slice(l.check.lastIndexOf('=') + 1)) : null;
  if (result !== null && values[g.answer] !== result && values.includes(result)) {
    problems.push(`${where}: "${l.check}" says another option of "guess" is right than "answer" does.`);
    return null;
  }
  // Writers put the right answer first. Numbers go by size, anything else starts at a place that depends on the words.
  const at = options.map((_, i) => i);
  if (values.every((v) => v !== null)) at.sort((a, b) => values[a]! - values[b]!);
  else { const turn = [...options.join('')].reduce((n, c) => n + c.codePointAt(0)!, 0) % at.length; at.push(...at.splice(0, turn)); }
  return { options: at.map((i) => options[i]), answer: at.indexOf(g.answer), replies: at.map((i) => replies[i]) };
};

/** The question before a debate, or null when a part is missing. An episode is as good without it, so that's no reason for a second try. */
const prepareStand = (s: Stand | null | undefined): Stand | null => {
  if (!s) return null;
  const [question, sides, best] = [cleanSpoken(s.question), s.sides.map(cleanSpoken), s.best.map(cleanSpoken)];
  return question && sides.length === 2 && best.length === 2 && [...sides, ...best].every(Boolean) && opening(sides[0], 20) !== opening(sides[1], 20) ? { question, sides, best } : null;
};

export interface PreparedPodcast { script: PodcastScript; /** What a second try should fix, worst first. */ problems: string[]; /** Teaches nothing false and is in the right language. */ usable: boolean }

/** Clean an episode, and say what keeps it from sounding like two real people. */
export const preparePodcast = (raw: PodcastScript, o: { locale: Locale; length?: PodcastLength; style?: PodcastStyle; /** The lecture it was made from. */ lecture?: string }): PreparedPodcast => {
  const serious: string[] = [], minor: string[] = [];
  const { locale, length = 'quick', style = 'chat' } = o;

  // What the student gets: clean spoken lines.
  const lecture = canQuote(o.lecture) ? o.lecture : undefined;
  const read = lecture ? quoteReader(lecture) : () => '';
  const turns = raw.lines
    .map(({ from, guess, tone, ...l }) => ({ ...l, ...(tone && { tone }), ...(lecture && from ? { from: read(from) } : {}), ...(guess && { guess }), speaker: l.speaker === 1 ? 1 : 0, text: cleanSpoken(stageDirections(l.text)), chapter: (l.chapter ?? '').trim(), pace: l.pace ?? '', check: (l.check ?? '').trim() }))
    .filter((l) => /[\p{L}\p{N}]/u.test(l.text));
  const lines: PodcastLine[] = turns.flatMap((l) => pieces(l.text).map((t, k) => (k ? { speaker: l.speaker, text: t, chapter: '', pace: '' as const, check: '' } : { ...l, text: t })));
  const chosen: string[] = [];
  for (const [i, l] of lines.entries()) {
    if (!l.guess) continue;
    const guess = i ? prepareGuess(l, `Line ${i + 1}`, chosen) : null;
    if (guess) l.guess = guess; else delete l.guess;
  }
  // A host who laughs at every line sounds mad: the same tone twice in a row counts once.
  const last: (Tone | undefined)[] = [];
  for (const l of lines) {
    const same = l.tone && last[l.speaker] === l.tone;
    last[l.speaker] = l.tone;
    if (same) delete l.tone;
  }
  if (lines[0]) { lines[0].pace = ''; lines[0].chapter ||= raw.title; }
  const kept = prepareCards(raw.cards, { clean: cleanSpoken, isTrue: checkEquation, inLanguage: (x) => inLanguage(x, locale) });
  const stand = prepareStand(raw.stand);
  const script: PodcastScript = {
    ...(stand && { stand }),
    cards: kept.cards,
    title: raw.title.trim(),
    hosts: raw.hosts.map((h) => ({ name: h.name.trim(), role: h.role?.trim() ?? '' })),
    lines,
    takeaways: (raw.takeaways ?? []).map(cleanSpoken).filter(Boolean).slice(0, 4),
  };

  // Is it true, and in the right language?
  let wrong = false;
  turns.forEach((l, i) => {
    if (l.check && checkEquation(l.check) === false) { wrong = true; serious.push(`Line ${i + 1}: "${l.check}" is false. Compute it again and correct what the hosts say.`); }
  });
  // Also the sums nobody wrote into "check".
  serious.push(...spokenProblems(turns.map((l) => l.text), (i) => `Line ${i + 1}`));
  const all = turns.map((l) => l.text).join(' ');
  const aside = [...lines.flatMap((l) => (l.guess ? [...l.guess.options, ...l.guess.replies] : [])), ...(stand ? [stand.question, ...stand.sides, ...stand.best] : [])].join(' ');
  const rightLanguage = inLanguage(all, locale) && (!aside || inLanguage(aside, locale));
  if (!rightLanguage) serious.push('The lines are not in the language that was asked for.');

  // Does it teach what the lecture taught?
  if (lecture) {
    const parts: { name: string; quotes: string[] }[] = [];
    for (const l of raw.lines) {
      if (l.chapter?.trim() || !parts.length) parts.push({ name: l.chapter?.trim() || raw.title, quotes: [] });
      parts[parts.length - 1].quotes.push(l.from ?? '');
    }
    serious.push(...checkQuotes(parts, read));
  }

  // Is it a conversation?
  const total = words(all) || 1;
  const share = words(turns.filter((l) => l.speaker === 0).map((l) => l.text).join(' ')) / total;
  if (share < 0.25 || share > 0.75) serious.push(`${script.hosts[share > 0.5 ? 0 : 1].name} does ${Math.round(Math.max(share, 1 - share) * 100)}% of the talking. Give the other host real thoughts, guesses and objections.`);
  const long = turns.findIndex((l) => words(l.text) > 70 * DENSITY[locale]);
  if (long >= 0) serious.push(`Line ${long + 1} is a speech of ${words(turns[long].text)} words. Break it up: the other host interrupts, guesses or asks.`);
  if (turns.filter((l) => words(l.text) <= 7).length < turns.length * 0.15) minor.push('Every turn has about the same length. Mix in very short ones: a guess, an objection, two words of surprise.');
  if (GREETING[locale].test(turns[0]?.text ?? '')) serious.push('It opens with a greeting. Start in the middle of the conversation, with something that makes the listener want the answer.');

  // Does it sound like every other generated podcast?
  const stock = [...new Set([...`${all} ${aside}`.matchAll(STOCK[locale])].map((m) => m[0].toLowerCase()))];
  if (stock.length) minor.push(`Stock phrases: ${stock.slice(0, 5).map((s) => `"${s}"`).join(', ')}. Say something only these two people would say here.`);
  const agree = turns.filter((l) => AGREE[locale].test(l.text)).length;
  if (agree > Math.max(1, turns.length / 14)) minor.push(`${agree} lines start by agreeing ("${turns.find((l) => AGREE[locale].test(l.text))!.text.split(/\s+/)[0]}"). React to what was said instead, or disagree.`);
  const [two, twoN] = most(turns.filter((l) => words(l.text) > 1).map((l) => opening(l.text, 2)));
  const [one, oneN] = most(turns.map((l) => opening(l.text, 1)));
  if (twoN >= 3) minor.push(`${twoN} lines begin with "${two}". Begin them differently.`);
  else if (oneN >= 5 && oneN > turns.length * 0.2) minor.push(`${oneN} lines begin with "${one}". Begin them differently.`);
  const [again, againN] = most(turns.filter((l) => words(l.text) > 2).map((l) => opening(l.text, 40)));
  if (againN > 1) minor.push(`The same line is said ${againN} times: "${again.slice(0, 60)}".`);
  const acted = turns.filter((l) => l.tone).length;
  if (acted > turns.length * 0.5) minor.push(`${acted} of ${turns.length} lines have a "tone". Keep the ones where something really happens to the host, at most one line in three.`);
  const named = script.hosts.reduce((n, h) => n + turns.filter((l) => l.text.includes(h.name)).length, 0);
  if (named > Math.max(3, turns.length / 6)) minor.push(`The hosts say each other's names ${named} times. Friends rarely do: twice in the whole episode is enough.`);

  // Does it teach?
  const thinks = turns.filter((l) => l.pace === 'think').length;
  const wanted = style === 'exam' ? (length === 'long' ? 4 : 2) : 1;
  if (thinks < wanted) minor.push(`${thinks ? `Only ${thinks}` : 'No'} question for the listener. Ask ${wanted === 1 ? 'one' : `at least ${wanted}`} they can answer from what they heard, and put "pace": "think" on the line that answers it.`);
  minor.push(...chosen);
  if (thinks && !chosen.length && !lines.some((l) => l.guess)) minor.push('No question has answers to choose from. Give one "think" line a "guess": two or three short answers and a reply to each.');
  const [least] = wordRange(length, locale);
  if (total < least * 0.7) serious.push(`Only ${total} words; it should have at least ${least}. Add another example or an objection, not filler.`);
  if (length !== 'quick' && turns.filter((l) => l.chapter).length < 2) minor.push('Give the episode at least two chapters.');
  if (!script.takeaways!.length) minor.push('"takeaways" is empty: list the 2–4 things worth remembering.');

  const problems = [...serious, ...minor];
  return { script, problems: problems.length ? [...problems, ...kept.problems] : [], usable: rightLanguage && !wrong && lines.length >= 8 && share > 0.08 && share < 0.92 };
};

