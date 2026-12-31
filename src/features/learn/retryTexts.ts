import type { Locale } from '@shared/locales';

interface RetryTexts {
  /** Button: play only the questions that were wrong. */
  again: (n: number) => string;
  /** Heading over the wrong questions on the result card. */
  missed: string;
  /** Under the first score, when something went wrong. */
  look: string;
  /** Button: the whole quiz once more, same questions. */
  all: string;
  /** A quiz that isn't about one topic: nothing wrong, or nearly nothing. */
  allRight: string;
  strong: string;
  yours: string;
  secondTry: string;
  /** After a first wrong answer, before the right one is shown. */
  oneMore: string;
  /** Button: no more tries, tell me. */
  show: string;
  /** The word for a question that is right by now. */
  fixed: string;
  allFixed: string;
  /** Button after an answer couldn't be checked: see the right one and decide yourself. */
  compare: string;
  compareAsk: string;
  same: string;
  notSame: string;
  someFixed: (fixed: number, of: number) => string;
}

const ruCount = (n: number, one: string, few: string, many: string) => {
  const tens = n % 100, ones = n % 10;
  return tens > 10 && tens < 20 ? many : ones === 1 ? one : ones > 1 && ones < 5 ? few : many;
};

/** Texts for trying the missed questions of a quiz again. */
export const RETRY_TEXTS: Record<Locale, RetryTexts> = {
  en: {
    oneMore: 'Not quite. Have another look.', show: 'Show the answer',
    again: (n) => (n === 1 ? 'Try the one you missed' : `Try the ${n} you missed`),
    missed: 'What went wrong', look: 'See below what went wrong, then try just those again.', all: 'All questions again', allRight: 'Every answer was right.', strong: 'That went really well.', yours: 'Your answer', secondTry: 'Second try', fixed: 'Right on the second try',
    compare: 'Compare with the answer', compareAsk: 'Does your answer say the same?', same: 'Yes, it’s right', notSame: 'No, not yet',
    allFixed: 'You got every one of them right this time.',
    someFixed: (fixed, of) => (fixed ? `This time you got ${fixed} of ${of}. Open one below to see why.` : 'Not yet. Open one below to see why, then try again.'),
  },
  he: {
    oneMore: 'לא בדיוק. נסו עוד פעם.', show: 'הצגת התשובה',
    again: (n) => (n === 1 ? 'עוד ניסיון בשאלה שפספסתם' : `עוד ניסיון ב-${n} השאלות שפספסתם`),
    missed: 'מה לא הלך', look: 'ראו כאן למטה מה לא הלך, ואז נסו רק את השאלות האלה שוב.', all: 'כל השאלות שוב', allRight: 'כל התשובות היו נכונות.', strong: 'הלך מצוין.', yours: 'התשובה שלכם', secondTry: 'ניסיון שני', fixed: 'נכון בניסיון השני',
    compare: 'השוואה עם התשובה', compareAsk: 'התשובה שלכם אומרת אותו דבר?', same: 'כן, היא נכונה', notSame: 'לא, עוד לא',
    allFixed: 'הפעם עניתם נכון על כולן.',
    someFixed: (fixed, of) => (fixed ? `הפעם עניתם נכון על ${fixed} מתוך ${of}. פתחו שאלה כאן למטה כדי לראות למה.` : 'עוד לא. פתחו שאלה כאן למטה כדי לראות למה, ונסו שוב.'),
  },
  ar: {
    oneMore: 'ليس تمامًا. حاول مرة أخرى.', show: 'أظهر الإجابة',
    again: (n) => (n === 1 ? 'أعد السؤال الذي أخطأت فيه' : n === 2 ? 'أعد السؤالين اللذين أخطأت فيهما' : `أعد الأسئلة التي أخطأت فيها (${n})`),
    missed: 'ما الذي لم يصح', look: 'انظر في الأسفل ما الذي لم يصح، ثم أعد تلك الأسئلة فقط.', all: 'كل الأسئلة من جديد', allRight: 'كل إجاباتك صحيحة.', strong: 'نتيجة رائعة.', yours: 'إجابتك', secondTry: 'محاولة ثانية', fixed: 'صحيح في المحاولة الثانية',
    compare: 'قارنها بالإجابة', compareAsk: 'هل تقول إجابتك الشيء نفسه؟', same: 'نعم، إجابتي صحيحة', notSame: 'لا، ليس بعد',
    allFixed: 'هذه المرة أجبت عنها كلها بشكل صحيح.',
    someFixed: (fixed, of) => (fixed ? `هذه المرة أجبت بشكل صحيح عن ${fixed} من ${of}. افتح سؤالًا في الأسفل لترى السبب.` : 'ليس بعد. افتح سؤالًا في الأسفل لترى السبب، ثم حاول مرة أخرى.'),
  },
  ru: {
    oneMore: 'Не совсем. Посмотрите ещё раз.', show: 'Показать ответ',
    again: (n) => (n === 1 ? 'Ещё раз вопрос с ошибкой' : `Ещё раз ${n} ${ruCount(n, 'вопрос', 'вопроса', 'вопросов')} с ошибкой`),
    missed: 'Где были ошибки', look: 'Посмотрите ниже, где были ошибки, и попробуйте только эти вопросы ещё раз.', all: 'Все вопросы ещё раз', allRight: 'Все ответы верные.', strong: 'Отличный результат.', yours: 'Ваш ответ', secondTry: 'Вторая попытка', fixed: 'Верно со второй попытки',
    compare: 'Сравнить с ответом', compareAsk: 'В вашем ответе сказано то же самое?', same: 'Да, всё верно', notSame: 'Нет, пока не то',
    allFixed: 'На этот раз всё верно.',
    someFixed: (fixed, of) => (fixed ? `На этот раз верно ${fixed} из ${of}. Откройте вопрос ниже, чтобы понять почему.` : 'Пока нет. Откройте вопрос ниже, чтобы понять почему, и попробуйте ещё раз.'),
  },
};
