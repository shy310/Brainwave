import type { Locale } from '@shared/locales';

interface StandingTexts {
  title: string;
  /** Under the title: where the numbers come from. */
  hint: string;
  right: (right: number, asked: number) => string;
  notYet: string;
  all: (n: number) => string;
}

/** Texts for "how each lecture went" in the practice exams. */
export const STANDING_TEXTS: Record<Locale, StandingTexts> = {
  en: {
    title: 'What to look at next', hint: 'From your practice exams on this device, weakest first.',
    right: (r, n) => `${r} of ${n} right`, notYet: 'Not asked yet', all: (n) => `Show all ${n} lectures`,
  },
  he: {
    title: 'מה כדאי לחזור עליו עכשיו', hint: 'לפי מבחני התרגול במכשיר הזה, מהחלש לחזק.',
    right: (r, n) => `${r} מתוך ${n} נכונות`, notYet: 'עוד לא נשאלתם', all: (n) => `הצגת כל ${n} ההרצאות`,
  },
  ar: {
    title: 'ما الذي تراجعه الآن', hint: 'من اختباراتك التدريبية على هذا الجهاز، والأضعف أولًا.',
    right: (r, n) => `${r} من ${n} صحيحة`, notYet: 'لم تُسأل عنها بعد', all: (n) => `أظهر كل المحاضرات (${n})`,
  },
  ru: {
    title: 'Что повторить дальше', hint: 'По вашим пробным экзаменам на этом устройстве, сначала слабые места.',
    right: (r, n) => `${r} из ${n} верно`, notYet: 'Ещё не спрашивали', all: (n) => `Показать все лекции (${n})`,
  },
};
