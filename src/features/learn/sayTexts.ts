// The loudspeaker beside a question. Kept here, so the first download stays small.
import type { Locale } from '@shared/locales';

export const SAY_TEXTS: Record<Locale, { say: string; stop: string }> = {
  en: { say: 'Read the question aloud', stop: 'Stop reading aloud' },
  he: { say: 'להקריא את השאלה', stop: 'להפסיק את ההקראה' },
  ar: { say: 'اقرأ السؤال بصوت عالٍ', stop: 'أوقف القراءة' },
  ru: { say: 'Прочитать вопрос вслух', stop: 'Остановить чтение' },
};
