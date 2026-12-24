import type { Locale } from '@shared/locales';

interface CheckTexts { title: string; line: (right: string, said: string) => string }

export const CHECK_TEXTS: Record<Locale, CheckTexts> = {
  en: { title: 'We worked this out again:', line: (right, said) => `${right}, not ${said}.` },
  he: { title: 'חישבנו שוב:', line: (right, said) => `${right}, ולא ${said}.` },
  ar: { title: 'أعدنا الحساب:', line: (right, said) => `${right}، وليس ${said}.` },
  ru: { title: 'Мы пересчитали:', line: (right, said) => `${right}, а не ${said}.` },
};
