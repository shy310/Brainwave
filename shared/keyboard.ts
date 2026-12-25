/**
 * "akuo" is "שלום" typed with the keyboard still in English, and "фдпуикф" is "algebra" the other way round.
 * Students who write in two alphabets do this all day. The layouts are the usual ones: Israeli, Arabic (101) and Russian.
 */
import { LOCALES, type Locale } from './locales.js';

const KEYS = "`qwertyuiop[]asdfghjkl;'zxcvbnm,./";
/** The letter of each key above, in the same order. One Arabic key writes two letters. */
const LAYOUT: Partial<Record<Locale, string[]>> = {
  he: [...";/'קראטוןםפ][שדגכעיחלךף,זסבהנמצתץ."],
  ar: ['ذ', ...'ضصثقفغعهخحجدشسيبلاتنمكطئءؤر', 'لا', ...'ىةوزظ'],
  ru: [...'ёйцукенгшщзхъфывапролджэячсмитьбю.'],
};

const swap = (text: string, from: string[], to: string[]): string => {
  let out = '';
  for (let i = 0; i < text.length;) {
    // The key with two letters first, or it would be read as two keys.
    const two = from.indexOf(text.slice(i, i + 2)), n = two >= 0 && text.length > i + 1 ? 2 : 1, at = n === 2 ? two : from.indexOf(text[i]);
    out += at >= 0 ? to[at] : text[i];
    i += n;
  }
  return out;
};

/** What the same keys write with another keyboard switched on, the app's own language first. Empty when there is nothing to guess. */
export const otherKeyboards = (typed: string, locale: Locale): string[] => {
  const text = typed.trim().toLocaleLowerCase(), keys = [...KEYS];
  if ((text.match(/\p{L}/gu) ?? []).length < 3) return [];
  // Two keys write the same letters as one in Arabic: "لا" is B, and also G and then H ("right").
  const latins = (letters: string[]) => [swap(text, letters, keys), ...(text.includes('لا') ? [swap(text, letters.map((x) => (x === 'لا' ? '' : x)), keys)] : [])];
  const own = [locale, ...LOCALES.filter((l) => l !== locale)].flatMap((l) => { const letters = LAYOUT[l]; return letters ? [letters] : []; });
  const latin = /[a-z]/.test(text), all = own.flatMap((letters) => (latin ? [swap(text, keys, letters)] : latins(letters)));
  // A right guess is written in one alphabet: "שלום" can't have come from a Russian keyboard.
  return [...new Set(all)].filter((x) => x !== text && (latin ? !/[a-z]/.test(x) : /^[a-z0-9\s\p{P}]+$/u.test(x) && /[a-z]{2}/.test(x)));
};
