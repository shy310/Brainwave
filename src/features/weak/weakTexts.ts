import type { Locale } from '@shared/locales';

interface WeakTexts {
  /** Nothing to practise today, but some come back. */
  enough: string; why: string;
  list: string;
  /** How often it was wrong, from the second time on. */
  times: (n: number) => string;
  /** `day`: "tomorrow", "in 2 days". */
  back: (day: string) => string;
  card: string; yours: string; right: string; from: string;
  off: string; offDone: string; undo: string;
  all: (n: number) => string;
  fixed: (n: number) => string;
  /** What was wrong once and is known now. */
  then: string; said: (day: string) => string; away: (day: string) => string; now: string;
}

const ru = (n: number, one: string, few: string, many: string) => { const t = n % 100, o = n % 10; return `${n} ${t > 10 && t < 20 ? many : o === 1 ? one : o > 1 && o < 5 ? few : many}`; };
const ar = (n: number, one: string, two: string, few: string, many: string) => (n === 1 ? one : n === 2 ? two : `${n} ${n % 100 >= 3 && n % 100 <= 10 ? few : many}`);

/** Texts of the list of what went wrong. */
export const WEAK_TEXTS: Record<Locale, WeakTexts> = {
  en: {
    enough: 'That’s enough for today', why: 'You got these right. They come back after a rest, because knowing something a day or two later is what counts.',
    list: 'What got away', times: (n) => `Wrong ${n} times`, back: (day) => `Right last time. Comes back ${day}`,
    card: 'Flashcard', yours: 'You said', right: 'Right is', from: 'From', off: 'I don’t need this one', offDone: 'Taken off the list.', undo: 'Put it back',
    then: 'Then and now', said: (day) => `You said on ${day}`, away: (day) => `Got away from you on ${day}`, now: 'Now you know',
    all: (n) => `Show all ${n}`, fixed: (n) => (n === 1 ? '1 question sorted out so far' : `${n} questions sorted out so far`),
  },
  he: {
    enough: 'מספיק להיום', why: 'על אלה עניתם נכון. הן יחזרו אחרי הפסקה, כי מה שחשוב הוא לדעת גם אחרי יום או יומיים.',
    list: 'מה ברח לכם', times: (n) => (n === 2 ? 'טעיתם פעמיים' : `טעיתם ${n} פעמים`), back: (day) => `נכון בפעם האחרונה. חוזרת ${day}`,
    card: 'כרטיסייה', yours: 'עניתם', right: 'התשובה הנכונה', from: 'מתוך', off: 'לא צריך את זה', offDone: 'ירד מהרשימה.', undo: 'להחזיר',
    then: 'אז ועכשיו', said: (day) => `עניתם ב־${day}`, away: (day) => `ברח לכם ב־${day}`, now: 'עכשיו אתם יודעים',
    all: (n) => `להציג את כל ה־${n}`, fixed: (n) => (n === 1 ? 'שאלה אחת כבר מסודרת' : `${n} שאלות כבר מסודרות`),
  },
  ar: {
    enough: 'يكفي لهذا اليوم', why: 'أجبت عن هذه إجابة صحيحة. ستعود بعد استراحة، فالمهم أن تتذكّر بعد يوم أو يومين.',
    list: 'ما أفلت منك', times: (n) => ar(n, 'أخطأت مرة', 'أخطأت مرتين', 'مرات من الخطأ', 'مرة من الخطأ'), back: (day) => `صحيح في المرة الأخيرة. يعود ${day}`,
    card: 'بطاقة', yours: 'إجابتك', right: 'الصحيح', from: 'من', off: 'لا أحتاج إلى هذا', offDone: 'أُزيل من القائمة.', undo: 'أعِده',
    then: 'من قبل والآن', said: (day) => `إجابتك في ${day}`, away: (day) => `أفلت منك في ${day}`, now: 'والآن تعرف',
    all: (n) => `عرض الكل (${n})`, fixed: (n) => ar(n, 'سؤال واحد أتقنته حتى الآن', 'سؤالان أتقنتهما حتى الآن', 'أسئلة أتقنتها حتى الآن', 'سؤالًا أتقنته حتى الآن'),
  },
  ru: {
    enough: 'На сегодня хватит', why: 'На эти вопросы вы ответили верно. Они вернутся после перерыва: важно помнить и через день-два.',
    list: 'Что ускользнуло', times: (n) => `Ошибка ${ru(n, 'раз', 'раза', 'раз')}`, back: (day) => `В прошлый раз верно. Вернётся ${day}`,
    card: 'Карточка', yours: 'Ваш ответ', right: 'Верно', from: 'Из', off: 'Мне это не нужно', offDone: 'Убрано из списка.', undo: 'Вернуть',
    then: 'Тогда и сейчас', said: (day) => `Ваш ответ, ${day}`, away: (day) => `Ускользнуло, ${day}`, now: 'Теперь вы знаете',
    all: (n) => `Показать все (${n})`, fixed: (n) => (n % 10 === 1 && n % 100 !== 11 ? `Уже разобран ${n} вопрос` : `Уже разобрано ${ru(n, 'вопрос', 'вопроса', 'вопросов')}`),
  },
};
