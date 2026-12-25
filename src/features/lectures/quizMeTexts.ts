// Texts of "Let someone quiz you". Kept here, so the first download stays small.
import type { Locale } from '@shared/locales';

export interface QuizMeTexts {
  title: string; hand: string; body: string; rules: string[]; start: string;
  read: string; answer: string; hint: string; hintIs: string;
  notYet: string; right: string; tell: string; next: string;
  ended: string; result: (known: number, asked: number) => string; back: string; close: string;
}
const en: QuizMeTexts = {
  title: 'Let someone quiz you', hand: 'Now hand it over', body: 'To a parent, a friend, anyone. They don’t need to know the subject.',
  rules: ['Hold it so that only you can see the screen.', 'Read the question aloud, then wait. Silence is fine.', 'It’s right when the idea is right, not only word for word.'], start: 'I’m asking',
  read: 'Read this aloud', answer: 'The answer, only for you', hint: 'Give a hint', hintIs: 'Say how it begins:',
  notYet: 'Not yet', right: 'That’s right', tell: 'Now read the answer aloud.', next: 'Next question',
  ended: 'That’s it. Hand it back!', result: (n, m) => `Known right away: ${n} of ${m}.`, back: 'I have it back', close: 'Close',
};
const he: QuizMeTexts = {
  title: 'שמישהו יבחן אתכם', hand: 'עכשיו מעבירים את המסך', body: 'להורה, לחבר, למי שבסביבה. לא צריך להכיר את החומר.',
  rules: ['מחזיקים כך שרק אתם רואים את המסך.', 'קוראים את השאלה בקול ומחכים. שקט זה בסדר.', 'אם הרעיון נכון, התשובה נכונה, גם במילים אחרות.'], start: 'מתחילים לשאול',
  read: 'לקרוא בקול', answer: 'התשובה, רק בשבילכם', hint: 'לתת רמז', hintIs: 'אומרים איך זה מתחיל:',
  notYet: 'עוד לא', right: 'נכון', tell: 'עכשיו קוראים את התשובה בקול.', next: 'השאלה הבאה',
  ended: 'זהו. אפשר להחזיר!', result: (n, m) => `ידעתם מיד: \u2066${n}\u2069 מתוך \u2066${m}\u2069.`, back: 'המסך חזר אליי', close: 'סגירה',
};
const ar: QuizMeTexts = {
  title: 'دع أحدًا يختبرك', hand: 'سلّم الشاشة الآن', body: 'لأحد والديك أو لصديق أو لأي شخص. لا يلزم أن يعرف المادة.',
  rules: ['أمسك الشاشة بحيث لا يراها غيرك.', 'اقرأ السؤال بصوت عالٍ ثم انتظر. لا بأس بالصمت.', 'إذا كانت الفكرة صحيحة فالجواب صحيح، ولو بكلمات أخرى.'], start: 'أنا من يسأل',
  read: 'اقرأ هذا بصوت عالٍ', answer: 'الجواب، لك وحدك', hint: 'أعطِ تلميحًا', hintIs: 'قل كيف يبدأ الجواب:',
  notYet: 'ليس بعد', right: 'صحيح', tell: 'اقرأ الجواب الآن بصوت عالٍ.', next: 'السؤال التالي',
  ended: 'انتهينا. أعد الشاشة!', result: (n, m) => `عرفتَ من أول مرة: \u2066${n}\u2069 من \u2066${m}\u2069.`, back: 'عادت الشاشة إليّ', close: 'إغلاق',
};
const ru: QuizMeTexts = {
  title: 'Пусть вас кто-то спросит', hand: 'Теперь передайте экран', body: 'Родителям, другу, кому угодно. Знать предмет не нужно.',
  rules: ['Держите так, чтобы экран видели только вы.', 'Прочитайте вопрос вслух и подождите. Тишина — это нормально.', 'Если мысль верная, ответ верный, даже другими словами.'], start: 'Спрашиваю я',
  read: 'Прочитайте вслух', answer: 'Ответ, только для вас', hint: 'Дать подсказку', hintIs: 'Скажите, как начинается ответ:',
  notYet: 'Ещё нет', right: 'Верно', tell: 'Теперь прочитайте ответ вслух.', next: 'Следующий вопрос',
  ended: 'Всё. Верните экран!', result: (n, m) => `Сразу верно: ${n} из ${m}.`, back: 'Экран снова у меня', close: 'Закрыть',
};
export const QUIZ_ME_TEXTS: Record<Locale, QuizMeTexts> = { en, he, ar, ru };

/** The beginning of an answer, as a hint that doesn't tell: a letter of a word, two or three words of a sentence. Nothing for formulas and numbers. */
export const startOf = (back: string): string => {
  const plain = back.replace(/[*_`#>]/g, '').trim();
  const words = plain.split(/\s+/);
  if (!/^["“„«(]?\p{L}/u.test(plain)) return '';
  const some = words.length > 7 ? 3 : words.length > 3 ? 2 : 0;
  if (!some) return words[0].replace(/[^\p{L}\p{M}]/gu, '').length > 2 ? [...words[0].replace(/^["“„«(]/, '')][0] : '';
  const start = words.slice(0, some).join(' ').replace(/[,.;:!?،؛]+$/, '');
  return /[$\\]/.test(start) ? '' : start;
};
