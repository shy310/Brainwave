import type { Locale } from '@shared/locales';

const LETTERS: Record<Locale, string> = { en: 'ABCDEFGH', he: 'אבגדהוזח', ar: 'أبجدهوزح', ru: 'АБВГДЕЖЗ' };

/** The letter in front of an answer, as tests at school have it in that language. */
export const optionLetter = (i: number, locale: Locale) => LETTERS[locale][i] ?? String(i + 1);
