import type { Locale } from '@shared/locales';

/** Texts for going on by hand after a video lesson. */
export const HANDS_TEXTS: Record<Locale, { title: string; circuit: [string, string]; code: [string, string] }> = {
  en: {
    title: 'Now you', circuit: ['Take this circuit apart', 'Unscrew a bulb or add a wire, and watch what the others do.'],
    code: ['Run this program yourself', 'One line at a time. Guess, then change a line.'],
  },
  he: {
    title: 'עכשיו תורכם', circuit: ['לפרק את המעגל הזה', 'להוציא נורה או להוסיף חוט, ולראות מה קורה לאחרות.'],
    code: ['להריץ את התוכנית בעצמכם', 'שורה אחר שורה: לנחש, ואז לשנות שורה.'],
  },
  ar: {
    title: 'دورك الآن', circuit: ['فكّك هذه الدائرة', 'أخرج مصباحًا أو أضف سلكًا، وانظر ماذا يحدث للبقية.'],
    code: ['شغّل هذا البرنامج بنفسك', 'سطرًا بعد سطر: خمّن، ثم غيّر سطرًا.'],
  },
  ru: {
    title: 'Теперь вы', circuit: ['Разберите эту цепь', 'Выкрутите лампочку или добавьте провод и посмотрите, что станет с остальными.'],
    code: ['Запустите эту программу сами', 'Строка за строкой: угадайте, а потом измените строку.'],
  },
};
