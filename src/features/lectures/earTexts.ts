// Texts of "Review by ear". Kept here, so the first download stays small.
import type { Locale } from '@shared/locales';

export interface EarTexts {
  title: string; say: string; now: string; think: (s: number) => string;
  ended: string; answered: (n: number) => string; aside: (n: number) => string; close: string; phones: string;
}
const en: EarTexts = {
  title: 'Review by ear', say: 'Say the answer out loud, then listen.', now: 'Tell me the answer', think: (s) => `Time to think: ${s} s`,
  ended: 'That’s all for now', answered: (n) => `Cards answered: ${n}.`, aside: (n) => `No tap for ${n}. They stay in today’s review.`, close: 'Close',
  phones: 'On your headphones, “next” means you knew it and “back” means not yet.',
};
const he: EarTexts = {
  title: 'חזרה בהאזנה', say: 'אומרים את התשובה בקול, ואז מקשיבים.', now: 'להשמיע את התשובה', think: (s) => `זמן לחשוב: ${s} שנ׳`,
  ended: 'זה הכול בינתיים', answered: (n) => `כרטיסים שסימנתם: ${n}.`, aside: (n) => `בלי סימון: ${n}. הם נשארים בחזרה של היום.`, close: 'סגירה',
  phones: 'באוזניות, „הבא” אומר שידעתם ו„הקודם” אומר שעוד לא.',
};
const ar: EarTexts = {
  title: 'المراجعة بالاستماع', say: 'قل الجواب بصوت عالٍ، ثم استمع.', now: 'أسمعني الجواب', think: (s) => `وقت التفكير: ${s} ث`,
  ended: 'هذا كل شيء الآن', answered: (n) => `بطاقات أجبت عنها: ${n}.`, aside: (n) => `بلا إجابة: ${n}. تبقى في مراجعة اليوم.`, close: 'إغلاق',
  phones: 'في سماعاتك، «التالي» يعني أنك عرفت الجواب و«السابق» يعني ليس بعد.',
};
const ru: EarTexts = {
  title: 'Повторение на слух', say: 'Ответьте вслух, а потом послушайте.', now: 'Услышать ответ', think: (s) => `Время подумать: ${s} с`,
  ended: 'Пока это всё', answered: (n) => `Карточек с ответом: ${n}.`, aside: (n) => `Без ответа: ${n}. Они останутся в сегодняшнем повторении.`, close: 'Закрыть',
  phones: 'На наушниках «вперёд» значит «знаю», а «назад» — «ещё нет».',
};
export const EAR_TEXTS: Record<Locale, EarTexts> = { en, he, ar, ru };
