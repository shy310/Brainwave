import type { Locale } from '@shared/locales';

/** Texts for asking Wave in the middle of a question. `starters` let the student say where it got stuck. */
export const STUCK_TEXTS: Record<Locale, { ask: string; title: string; starters: string[]; quick: string[] }> = {
  en: {
    ask: 'I’m stuck', title: 'Where did you get stuck?',
    starters: ['I don’t understand the question', 'I don’t know how to start', 'I’m between two answers'],
    quick: ['Explain it more simply', 'Show me a similar one'],
  },
  he: {
    ask: 'נתקעתי', title: 'איפה נתקעתם?',
    starters: ['השאלה לא ברורה לי', 'לא ברור לי איך להתחיל', 'יש לי התלבטות בין שתי תשובות'],
    quick: ['אפשר הסבר פשוט יותר?', 'אפשר דוגמה דומה?'],
  },
  ar: {
    ask: 'توقفت هنا', title: 'أين توقفت؟',
    starters: ['لا أفهم السؤال', 'لا أعرف كيف أبدأ', 'أتردد بين إجابتين'],
    quick: ['اشرحها بطريقة أبسط', 'أعطني مثالًا مشابهًا'],
  },
  ru: {
    ask: 'Не получается', title: 'Где вы застряли?',
    starters: ['Не понимаю вопрос', 'Не знаю, с чего начать', 'Выбираю между двумя ответами'],
    quick: ['Объясни проще', 'Покажи похожий пример'],
  },
};
