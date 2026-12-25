import type { Locale } from '@shared/locales';

/** Wave offers a hint when a question has been open for a while. No clock is shown and nothing is lost by saying no. */
export const HINT_TEXTS: Record<Locale, { ask: string; yes: string; no: string }> = {
  en: { ask: 'I brought a hint. Want it?', yes: 'Show the hint', no: 'Not yet' },
  he: { ask: 'הבאתי רמז. רוצים?', yes: 'הראו לי את הרמז', no: 'עוד לא' },
  ar: { ask: 'أحضرت تلميحًا. أتريده؟', yes: 'أرني التلميح', no: 'ليس الآن' },
  ru: { ask: 'У меня есть подсказка. Показать?', yes: 'Показать подсказку', no: 'Пока не надо' },
};
