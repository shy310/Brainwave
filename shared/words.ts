// Word lists: reading a pasted list (also from Quizlet, Anki or a spreadsheet), checking a written word,
// and the order of a short round. Pure functions, shared by the app and tests.
import type { Locale } from './locales.js';

/** Kept with a list's flashcards, so it needs no table of its own. */
export interface WordInfo {
  /** The language of the words, e.g. "fr". */
  lang: string;
  /** A spelling list: words without a meaning. */
  spell?: string[];
  /** Other answers the student said are right, by word. */
  also?: Record<string, string[]>;
}
export interface Pair { word: string; meaning: string }

/** As many as a set of flashcards holds. */
export const MOST_WORDS = 100;
export const LONGEST_WORD = 120;
export const LONGEST_MEANING = 300;

// ── Reading a list ──────────────────────────────────────────────────────────

const ENTITIES: Record<string, string> = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" };
const plain = (s: string) => s.replace(/\[sound:[^\]]*\]/g, '').replace(/<br\s*\/?>|<\/?div>/gi, ' ').replace(/<\/?[a-z][^>]*>/gi, '').replace(/&(nbsp|amp|lt|gt|quot|#39);/g, (_, e: string) => ENTITIES[e])
  .replace(/^"(.*)"$/s, '$1').replace(/""/g, '"').replace(/\s+/g, ' ').trim();

/** The signs that can stand between a word and its meaning, the surest first. */
const BETWEEN: RegExp[] = [/\t+/, /\s*=\s*/, /\s+[-–—]+\s+|\s*[–—]\s*/, /\s*:\s+|\s+:\s*/, /\s*;\s*/, /\s*\|\s*/, /[-–—]\s+|\s+[-–—]/, /\s*[:,،]\s*/];

/** "dog כלב", "собака / dog": two alphabets and nothing else in between. */
const twoScripts = (line: string): [string, string] | null => {
  const words = line.trim().split(/\s+(?:\/\s+)?/), kinds = words.map((w) => (/\p{L}/u.test(w) ? scriptOf(w) : ''));
  const first = kinds.find(Boolean), at = kinds.findIndex((k) => k && k !== first);
  return at > 0 && kinds.slice(at).every((k) => k !== first) ? [words.slice(0, at).join(' '), words.slice(at).join(' ')] : null;
};
/** Copied from a page of cards: a word, its meaning on the next line, the next word… */
const inTurns = (lines: string[]) => {
  if (lines.length < 4 || lines.length % 2) return false;
  const kinds = lines.map(scriptOf);
  return kinds.every((k, i) => k === kinds[i % 2]) && kinds[0] !== kinds[1];
};

const clip = (s: string, n: number) => (s.length > n ? s.slice(0, n).trimEnd() : s);

/** What a pasted text holds: words with meanings, or only words (a spelling list). Nothing is dropped silently: a line without a meaning stays, with an empty one. */
export const readList = (text: string): { pairs: Pair[]; spelling: boolean; tooMany: number } => {
  let lines = text.replace(/\r\n?/g, '\n').replace(/[\u200e\u200f\ufeff]/g, '').split('\n').filter((l) => l.trim() && !/^#(separator|html|tags|deck|notetype|columns|guid|if matches)\b.*:/i.test(l));
  const most = (n: number) => n >= Math.max(1, lines.length * 0.6);
  // "1. dog", "• dog"
  const numbered = /^\s*(?:\d{1,3}[.)]\s+|[•·*▪]\s*|[-–]\s+)/;
  if (lines.length > 1 && most(lines.filter((l) => numbered.test(l)).length)) lines = lines.map((l) => l.replace(numbered, ''));
  // A quoted table: "dog","Hund"
  const quoted = /^\s*("(?:[^"]|"")*")\s*[,;]\s*("(?:[^"]|"")*")/;
  if (lines.length && lines.every((l) => quoted.test(l))) lines = lines.map((l) => quoted.exec(l)!.slice(1, 3).join('\t'));
  // One line "dog, cat, bird" is a list of words, not one pair.
  const sign = BETWEEN.find((re, i) => most(lines.filter((l) => re.test(l.trim())).length) && !(i === BETWEEN.length - 1 && lines.length === 1));
  let raw: Pair[];
  if (sign) {
    raw = lines.map((l) => {
      const at = sign.exec(l.replace(/^ +| +$/g, ''));
      const s = l.replace(/^ +| +$/g, '');
      // Anki files can have more columns (tags): only the first two are the card.
      return at ? { word: plain(s.slice(0, at.index)), meaning: plain(s.slice(at.index + at[0].length).split('\t')[0]) } : { word: plain(s), meaning: '' };
    });
  } else if (most(lines.filter(twoScripts).length)) {
    raw = lines.map((l) => { const two = twoScripts(l); return two ? { word: plain(two[0]), meaning: plain(two[1]) } : { word: plain(l), meaning: '' }; });
  } else if (inTurns(lines)) {
    raw = lines.flatMap((l, i) => (i % 2 ? [] : [{ word: plain(l), meaning: plain(lines[i + 1]) }]));
  } else {
    const one = lines.length === 1 ? lines[0].split(/[,;،]/) : lines;
    raw = (one.length === 1 && one[0].trim().split(/\s+/).length >= 4 ? one[0].trim().split(/\s+/) : one).map((w) => ({ word: plain(w), meaning: '' }));
  }
  const byWord = new Map<string, Pair>();
  for (const p of raw) {
    const word = clip(p.word, LONGEST_WORD), meaning = clip(p.meaning, LONGEST_MEANING);
    if (!word && !meaning) continue;
    const key = word.toLocaleLowerCase(), had = word ? byWord.get(key) : undefined;
    // The same word twice is one card with both meanings.
    if (!had) byWord.set(key || `?${byWord.size}`, { word, meaning });
    else if (meaning && !had.meaning.split(' / ').includes(meaning)) had.meaning = had.meaning ? `${had.meaning} / ${meaning}` : meaning;
  }
  const pairs = [...byWord.values()];
  return { pairs: pairs.slice(0, MOST_WORDS), spelling: pairs.length > 0 && pairs.every((p) => !p.meaning), tooMany: Math.max(0, pairs.length - MOST_WORDS) };
};

// ── Which language the words are in ─────────────────────────────────────────

export const WORD_LANGUAGES = ['en', 'he', 'ar', 'ru', 'fr', 'es', 'de', 'it', 'pt', 'nl', 'sv', 'pl', 'uk', 'tr', 'el', 'la', 'ja', 'ko', 'zh', 'hi'] as const;

const SCRIPTS: [string, RegExp][] = [['he', /[\u0590-\u05ff]/g], ['ar', /[\u0600-\u06ff]/g], ['ru', /[\u0400-\u04ff]/g], ['el', /[\u0370-\u03ff]/g], ['ja', /[\u3040-\u30ff]/g], ['ko', /[\uac00-\ud7af]/g], ['zh', /[\u4e00-\u9fff]/g], ['hi', /[\u0900-\u097f]/g], ['latin', /[a-z\u00c0-\u024f]/gi]];
const scriptOf = (text: string) => SCRIPTS.map(([name, re]) => [name, text.match(re)?.length ?? 0] as const).reduce((a, b) => (b[1] > a[1] ? b : a), ['latin', 0] as const)[0];
const LATIN: [string, RegExp][] = [
  ['es', /[ñ¿¡]|(?:^|\n)(?:el|los|las)\s/gi], ['de', /[ßäöü]|(?:^|\n)(?:der|die|das)\s/gi], ['pt', /[ãõ]|ção/gi], ['pl', /[ąęłńśźż]/gi], ['tr', /[ğışİ]/g], ['sv', /å/gi],
  ['it', /(?:^|\n)(?:il|lo|gli)\s|zione(?:\n|$)/gi], ['fr', /[çêèœàùûîë]|(?:^|\n)(?:le|les|une|du)\s|(?:^|\n)l['’]/gi], ['nl', /ij|(?:^|\n)(?:het|een)\s/gi], ['en', /(?:^|\n)(?:the|to|a)\s|th|sh|wh|ght/gi],
];

/** A guess, which the student can change. */
export const guessLanguage = (words: string[]): string => {
  const text = words.join('\n'), script = scriptOf(text);
  if (script !== 'latin') return script === 'ru' && /[іїєґ]/i.test(text) ? 'uk' : script;
  const best = LATIN.map(([l, re]) => [l, text.match(re)?.length ?? 0] as const).reduce((a, b) => (b[1] > a[1] ? b : a), ['en', 0] as const);
  return best[1] > 0 ? best[0] : 'en';
};

/** The words to learn come first. Lists are often written the other way round: the student's own language first. */
export const isTurned = (pairs: Pair[], locale: Locale): boolean => {
  const a = pairs.map((p) => p.word).join('\n'), b = pairs.map((p) => p.meaning).join('\n');
  if (!b.trim()) return false;
  const own = locale === 'en' ? 'latin' : locale;
  if (scriptOf(a) !== scriptOf(b)) return scriptOf(a) === own;
  return own === 'latin' && guessLanguage(a.split('\n')) === 'en' && guessLanguage(b.split('\n')) !== 'en';
};
export const turned = (pairs: Pair[]): Pair[] => pairs.map(({ word, meaning }) => ({ word: clip(meaning, LONGEST_WORD), meaning: word }));

export const isRtlLanguage = (lang: string) => lang === 'he' || lang === 'ar';

// ── A list read from a photo ────────────────────────────────────────────────

export interface ReadPair extends Pair { unsure: boolean }
const letters = (s: string) => s.match(/\p{L}+/gu) ?? [];
/** Signs of a misread word that need no dictionary: two alphabets inside one word, a digit between letters, a mark for "can't read". */
const looksMisread = (s: string) => /\[\?\]|\ufffd|\p{L}\d\p{Ll}/u.test(s) || letters(s).some((w) => { const own = scriptOf(w); return own !== 'latin' && own !== 'ja' && /[a-z]/i.test(w); });

/** What a model read in a photo, tidied, with every line marked that the student has to compare with the photo. Models sometimes write a word in the wrong alphabet and sound sure of it. */
export const markDoubts = (read: ReadPair[]): ReadPair[] => {
  const tidyText = (s: string, n: number) => clip(s.replace(/[\u200e\u200f\ufeff]/g, '').replace(/\s+/g, ' ').trim(), n);
  const rows = read.map((r) => ({ word: tidyText(r.word, LONGEST_WORD), meaning: tidyText(r.meaning, LONGEST_MEANING), unsure: r.unsure })).filter((r) => r.word || r.meaning);
  // A side that is nearly always in one alphabet makes the odd one out suspicious.
  const usual = (side: 'word' | 'meaning') => {
    const kinds = rows.map((r) => r[side]).filter((s) => letters(s).length).map(scriptOf);
    const most = kinds.find((k) => kinds.filter((x) => x === k).length >= kinds.length * 0.7);
    return kinds.length >= 5 ? most : undefined;
  };
  const [w, m] = [usual('word'), usual('meaning')];
  const odd = (s: string, k: string | undefined) => Boolean(k && letters(s).length && scriptOf(s) !== k);
  const someMeaning = rows.filter((r) => r.meaning).length > rows.length / 2;
  return rows.map((r) => {
    const unsure = r.unsure || !r.word || (someMeaning && !r.meaning) || looksMisread(r.word) || looksMisread(r.meaning) || odd(r.word, w) || odd(r.meaning, m);
    return { word: r.word.replace(/\[\?\]/g, '').trim(), meaning: r.meaning.replace(/\[\?\]/g, '').trim(), unsure };
  }).filter((r) => r.word || r.meaning);
};

// ── Checking a written word ─────────────────────────────────────────────────

/** `right`; or almost: only the accents, only "der/die/das", or one letter; or `wrong`. Almost is never counted as right: it gets another try. */
export type Verdict = 'right' | 'accents' | 'article' | 'letter' | 'wrong';

/** Marks nobody types: vowel points in Hebrew and Arabic, the stress sign in Russian. Russian ё is mostly written е. */
const unpointed = (s: string) => s.replace(/[\u0591-\u05bd\u05bf-\u05c7\u064b-\u0652\u0670\u0640]/g, '').replace(/([\u0400-\u04ff])\u0301/g, '$1').replace(/ё/g, 'е');
const tidy = (s: string, lang: string) => unpointed(s.normalize('NFC').toLocaleLowerCase(lang).replace(/[’‘ʼ´`׳]/g, "'").replace(/[״“”„]/g, '"').replace(/[‐-–—-]/g, ' ').replace(/[.!?¿¡,،؟]/g, ' ')).replace(/\s+/g, ' ').trim();
/** Letters without their accents; in Arabic, the forms of alef, ى and ة. */
const bare = (s: string) => s.replace(/ß/g, 'ss').replace(/œ/g, 'oe').replace(/æ/g, 'ae').replace(/ø/g, 'o').replace(/ł/g, 'l').replace(/ı/g, 'i').normalize('NFD').replace(/[\u0300-\u036f\u0653-\u0655]/g, '').normalize('NFC').replace(/[آأإٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
const ARTICLES: Record<string, RegExp> = {
  de: /^(?:der|die|das|ein|eine) /, fr: /^(?:(?:le|la|les|un|une|des) |l')/, es: /^(?:el|la|los|las|un|una) /, it: /^(?:(?:il|lo|la|i|gli|le|un|uno|una) |l'|un')/,
  pt: /^(?:o|a|os|as|um|uma) /, nl: /^(?:de|het|een) /, en: /^(?:the|a|an|to) /, sv: /^(?:en|ett|att) /,
};

/** Letters that have to change, with two swapped neighbours as one change. */
export const distance = (a: string, b: string): number => {
  const x = [...a], y = [...b];
  const d = Array.from({ length: x.length + 1 }, (_, i) => Array.from({ length: y.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= x.length; i++) for (let j = 1; j <= y.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
    if (i > 1 && j > 1 && x[i - 1] === y[j - 2] && x[i - 2] === y[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[x.length][y.length];
};

/** Everything that may be written for a word: "colour / color", "(to) run", and what the student added. */
export const formsOf = (word: string, also: string[] = []): string[] => [word, ...word.split(/\s*[/;]\s*/), ...also]
  .flatMap((w) => (/\([^)]*\)/.test(w) ? [w.replace(/[()]/g, ''), w.replace(/\s*\([^)]*\)\s*/g, ' ')] : [w])).map((w) => w.trim()).filter((w, i, all) => w && all.indexOf(w) === i);

const ORDER: Verdict[] = ['right', 'accents', 'article', 'letter', 'wrong'];
export const checkWord = (typed: string, word: string, lang: string, also: string[] = []): Verdict => {
  const said = tidy(typed, lang);
  if (!said) return 'wrong';
  const verdicts = formsOf(word, also).map((form): Verdict => {
    const want = tidy(form, lang);
    // Signs like "C++" or "?" are the whole word.
    if (!want) return typed.trim() === form ? 'right' : 'wrong';
    if (said === want || said.replace(/ /g, '') === want.replace(/ /g, '')) return 'right';
    if (bare(said) === bare(want)) return 'accents';
    const article = ARTICLES[lang];
    if (article && said.replace(article, '') === want.replace(article, '')) return lang === 'en' ? 'right' : 'article';
    const long = [...want].length;
    return long >= 4 && distance(bare(said), bare(want)) <= (long >= 9 ? 2 : 1) ? 'letter' : 'wrong';
  });
  return ORDER.find((v) => verdicts.includes(v))!;
};

/** The written word next to the right one: which letters are right, wrong or missing (a missing one is an empty place). */
export const compare = (typed: string, word: string): { letter: string; ok: boolean }[] => {
  const x = [...typed.normalize('NFC').trim()], y = [...word.normalize('NFC')], eq = (a: string, b: string) => a.toLocaleLowerCase() === b.toLocaleLowerCase();
  const d = Array.from({ length: x.length + 1 }, (_, i) => Array.from({ length: y.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= x.length; i++) for (let j = 1; j <= y.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (eq(x[i - 1], y[j - 1]) ? 0 : 1));
  const out: { letter: string; ok: boolean }[] = [];
  for (let i = x.length, j = y.length; i > 0 || j > 0;) {
    if (i > 0 && j > 0 && d[i][j] === d[i - 1][j - 1] + (eq(x[i - 1], y[j - 1]) ? 0 : 1)) { out.push({ letter: x[i - 1], ok: eq(x[i - 1], y[j - 1]) }); i--; j--; }
    else if (i > 0 && d[i][j] === d[i - 1][j] + 1) { out.push({ letter: x[i - 1], ok: false }); i--; }
    else { out.push({ letter: '', ok: false }); j--; }
  }
  return out.reverse();
};

/** Letters of these words that a plain keyboard hides (é, ß, ñ…), for keys under the box. */
export const specialLetters = (words: string[]): string[] => [...new Set(words.flatMap((w) => [...w.normalize('NFC').toLocaleLowerCase()]).filter((c) => /[\u00c0-\u024f]/.test(c)))].sort((a, b) => a.localeCompare(b)).slice(0, 12);

/** The word's letters in another order, to tap instead of type. */
export const looseLetters = (word: string, random = Math.random): string[] => {
  const letters = [...word.normalize('NFC')].filter((c) => c !== ' '), out = [...letters];
  for (let round = 0; round < 5; round++) {
    for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
    if (out.join('') !== letters.join('')) break;
  }
  return out;
};

// ── A round ─────────────────────────────────────────────────────────────────

/** See it, know it when you see it, write it. */
export type Step = 'meet' | 'pick' | 'write';
export interface Turn { word: number; step: Step }
export const ROUND = 7;

export interface RoundKind {
  /** Can the words be heard? Without a voice a spelling word is written right after looking at it. */
  heard: boolean;
  spelling: boolean;
  /** How many words can stand as answers to choose from. */
  choices: number;
}

/** New words are shown first. Words written before are asked straight away. */
export const startRound = (words: { index: number; isNew: boolean }[], k: RoundKind): Turn[] =>
  words.map(({ index, isNew }) => ({ word: index, step: isNew || (k.spelling && !k.heard) ? 'meet' : 'write' }));

/** What comes after an answer: a word is done once it was written right; a miss comes back after a few others. */
export const nextTurns = (queue: Turn[], right: boolean, k: RoundKind): Turn[] => {
  const [now, ...rest] = queue;
  if (!now) return [];
  const later = (step: Step, gap: number) => [...rest.slice(0, gap), { word: now.word, step }, ...rest.slice(gap)];
  const blind = k.spelling && !k.heard;
  if (now.step === 'meet') return blind ? later('write', 0) : k.spelling || k.choices < 3 ? later('write', 2) : later('pick', 2);
  if (now.step === 'pick') return right ? later('write', 3) : later('pick', 2);
  return right ? rest : later(blind ? 'meet' : 'write', 2);
};
