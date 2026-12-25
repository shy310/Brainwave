import type { Locale } from '@shared/locales';
import type { TenPart } from '@shared/ten';

/** Short sentences: they are read aloud to children who can't read yet. */
export interface TenTexts {
  part: string; parts: Record<TenPart, string>;
  ask: { count: string; ten: string; add: (a: number, b: number) => string; take: (a: number, b: number) => string };
  /** The same question for a voice, which may skip a minus sign. */
  takeAloud: (a: number, b: number) => string;
  touch: { count: string; ten: string; take: (b: number) => string };
  /** Taking away: `n` of `b` are gone; the loose ones are gone and `more` have to follow; all of them are gone. */
  gone: (n: number, b: number) => string; tenLeft: (more: number) => string; allGone: (b: number) => string; taken: string;
  /** The child gave the number that went away instead of the one that is left. */
  thatWent: (b: number) => string;
  frame: string; dot: string; place: string; numbered: (n: number) => string;
  choose: string; step: (n: number, all: number) => string;
  not: (n: number) => string; notAgain: (n: number) => string;
  yes: { count: (a: number) => string; ten: (a: number, b: number) => string; add: (a: number, b: number) => string; take: (a: number, b: number) => string };
  why: (a: number, b: number) => string; whyTake: (a: number, b: number) => string;
  fill: string; down: string; next: string; say: string; stop: string;
  done: string; doneBody: Record<TenPart, string>; again: string; then: Record<TenPart, string>;
}

/** Kept from left to right: in Hebrew and Arabic "13 − 5" would turn into "5 − 13". */
const sum = (a: number, sign: '+' | '−', b: number) => `\u2066${a} ${sign} ${b}\u2069`;

export const TEN_TEXTS: Record<Locale, TenTexts> = {
  en: {
    part: 'What to play', parts: { count: 'Count', ten: 'Make ten', add: 'Add', take: 'Take away' },
    ask: { count: 'How many dots?', ten: 'How many more make ten?', add: (a, b) => `How much is ${sum(a, '+', b)}?`, take: (a, b) => `How much is ${sum(a, '−', b)}?` },
    takeAloud: (a, b) => `How much is ${a} take away ${b}?`,
    touch: { count: 'Touch the dots to count them.', ten: 'Touch the empty places to fill them.', take: (b) => `Touch ${b} dots to take them away.` },
    gone: (n, b) => `${n} of ${b} are gone.`, tenLeft: (more) => `Now ten are left. Take away ${more} more.`, allGone: (b) => `All ${b} are gone. How many are left?`, taken: 'Taken away',
    thatWent: (b) => `${b} went away. How many are left?`,
    frame: 'Places for dots', dot: 'Dot', place: 'Empty place', numbered: (n) => `Number ${n}`,
    choose: 'Your answer', step: (n, all) => `${n} of ${all}`,
    not: (n) => `Not ${n}. Have another look.`, notAgain: (n) => `Not ${n}. Now the dots show their numbers.`,
    yes: { count: (a) => `Yes, ${a}!`, ten: (a, b) => `Yes! ${a} and ${b} make ten.`, add: (a, b) => `Yes! ${a} and ${b} make ${a + b}.`, take: (a, b) => `Yes! ${a} take away ${b} is ${a - b}.` },
    why: (a, b) => `${a} and ${10 - a} make ten, and ${a + b - 10} more ${a + b === 11 ? 'is' : 'are'} left.`,
    whyTake: (a, b) => `Take ${a - 10} away, and ten are left. Take ${b - a + 10} more away, and ${a - b} ${a - b === 1 ? 'is' : 'are'} left.`,
    fill: 'Fill the ten', down: 'First down to ten', next: 'Next', say: 'Read it aloud', stop: 'Stop reading',
    done: 'You did all six!', doneBody: { count: 'A full frame is ten. That makes big numbers quick to count.', ten: 'These pairs help with every sum later on.', add: 'Fill the ten first: it works with any sum like these.', take: 'First down to ten, then the rest. Two small steps are easier than one big one.' },
    again: 'Six more', then: { count: 'Now make ten', ten: 'Now add', add: 'Now take away', take: 'Back to counting' },
  },
  he: {
    part: 'במה לשחק', parts: { count: 'לספור', ten: 'להשלים לעשר', add: 'לחבר', take: 'לחסר' },
    ask: { count: 'כמה נקודות יש?', ten: 'כמה חסר לעשר?', add: (a, b) => `כמה הם ${sum(a, '+', b)}?`, take: (a, b) => `כמה הם ${sum(a, '−', b)}?` },
    takeAloud: (a, b) => `כמה הם ${a} פחות ${b}?`,
    touch: { count: 'אפשר לגעת בנקודות כדי לספור.', ten: 'אפשר לגעת במקומות הריקים כדי למלא אותם.', take: (b) => `נוגעים ב-${b} נקודות, והן יורדות.` },
    gone: (n, b) => `ירדו ${n} מתוך ${b}.`, tenLeft: (more) => `עכשיו נשארו עשר. מורידים עוד ${more}.`, allGone: (b) => `ירדו כל ה-${b}. כמה נשארו?`, taken: 'ירדה',
    thatWent: (b) => `${b} זה מה שירד. וכמה נשארו?`,
    frame: 'מקומות לנקודות', dot: 'נקודה', place: 'מקום ריק', numbered: (n) => `מספר ${n}`,
    choose: 'התשובה', step: (n, all) => `${n} מתוך ${all}`,
    not: (n) => `לא ${n}. כדאי להסתכל שוב.`, notAgain: (n) => `לא ${n}. עכשיו רואים מספר על כל נקודה.`,
    yes: { count: (a) => `כן, ${a}!`, ten: (a, b) => `כן! ${a} ועוד ${b} הם עשר.`, add: (a, b) => `כן! ${a} ועוד ${b} הם ${a + b}.`, take: (a, b) => `כן! ${a} פחות ${b} הם ${a - b}.` },
    why: (a, b) => `${a} ועוד ${10 - a} הם עשר, ונשאר עוד ${a + b - 10}.`,
    whyTake: (a, b) => `מורידים ${a - 10} ונשארות עשר. מורידים עוד ${b - a + 10} ונשארות ${a - b}.`,
    fill: 'למלא את העשר', down: 'קודם עד עשר', next: 'הלאה', say: 'להקריא בקול', stop: 'להפסיק את ההקראה',
    done: 'סיימנו את כל השש!', doneBody: { count: 'מסגרת מלאה היא עשר. כך סופרים מהר גם מספרים גדולים.', ten: 'הזוגות האלה עוזרים אחר כך בכל תרגיל חיבור.', add: 'קודם ממלאים עשר: זה עובד בכל תרגיל כזה.', take: 'קודם יורדים עד עשר, ואז את השאר. שני צעדים קטנים קלים מצעד אחד גדול.' },
    again: 'עוד שש', then: { count: 'עכשיו משלימים לעשר', ten: 'עכשיו מחברים', add: 'עכשיו מחסרים', take: 'חזרה לספירה' },
  },
  ar: {
    part: 'ماذا نلعب', parts: { count: 'العدّ', ten: 'إكمال العشرة', add: 'الجمع', take: 'الطرح' },
    ask: { count: 'كم نقطة هنا؟', ten: 'كم ينقص لنصل إلى عشرة؟', add: (a, b) => `كم يساوي ${sum(a, '+', b)}؟`, take: (a, b) => `كم يساوي ${sum(a, '−', b)}؟` },
    takeAloud: (a, b) => `كم يساوي ${a} ناقص ${b}؟`,
    touch: { count: 'المس النقاط لتعدّها.', ten: 'المس الأماكن الفارغة لتملأها.', take: (b) => `أزل ${b}: المس النقاط.` },
    gone: (n, b) => `أزلت ${n} من ${b}.`, tenLeft: (more) => `بقيت عشرة الآن. أزل ${more} أيضًا.`, allGone: (b) => `أزلت المطلوب كله: ${b}. كم بقي؟`, taken: 'أُزيلت',
    thatWent: (b) => `${b} هو ما أزلناه. فكم بقي؟`,
    frame: 'أماكن للنقاط', dot: 'نقطة', place: 'مكان فارغ', numbered: (n) => `رقم ${n}`,
    choose: 'إجابتك', step: (n, all) => `${n} من ${all}`,
    not: (n) => `ليست ${n}. انظر مرة أخرى.`, notAgain: (n) => `ليست ${n}. الآن على كل نقطة رقمها.`,
    yes: { count: (a) => `نعم، ${a}!`, ten: (a, b) => `نعم! ${a} زائد ${b} يساوي عشرة.`, add: (a, b) => `نعم! ${a} زائد ${b} يساوي ${a + b}.`, take: (a, b) => `نعم! ${a} ناقص ${b} يساوي ${a - b}.` },
    why: (a, b) => `${a} زائد ${10 - a} يساوي عشرة، ويبقى ${a + b - 10}.`,
    whyTake: (a, b) => `أزل ${a - 10} فتبقى عشرة. ثم أزل ${b - a + 10} فيبقى ${a - b}.`,
    fill: 'املأ العشرة', down: 'إلى العشرة أولًا', next: 'التالي', say: 'اقرأ بصوت عالٍ', stop: 'أوقف القراءة',
    done: 'أنهيت الستة كلها!', doneBody: { count: 'الإطار الممتلئ عشرة. هكذا تعدّ الأعداد الكبيرة بسرعة.', ten: 'هذه الأزواج تساعدك لاحقًا في كل عملية جمع.', add: 'املأ العشرة أولًا: هذا ينفع في كل جمع كهذا.', take: 'انزل إلى العشرة أولًا، ثم أزل الباقي. خطوتان صغيرتان أسهل من خطوة كبيرة.' },
    again: 'ستة أخرى', then: { count: 'الآن أكمل العشرة', ten: 'الآن اجمع', add: 'الآن اطرح', take: 'العودة إلى العدّ' },
  },
  ru: {
    part: 'Во что играть', parts: { count: 'Счёт', ten: 'До десяти', add: 'Сложение', take: 'Вычитание' },
    ask: { count: 'Сколько здесь точек?', ten: 'Сколько не хватает до десяти?', add: (a, b) => `Сколько будет ${sum(a, '+', b)}?`, take: (a, b) => `Сколько будет ${sum(a, '−', b)}?` },
    takeAloud: (a, b) => `Сколько будет ${a} минус ${b}?`,
    touch: { count: 'Точки можно трогать и считать.', ten: 'Пустые места можно трогать и заполнять.', take: (b) => `Уберите ${b}: касайтесь точек.` },
    gone: (n, b) => `Убрано ${n} из ${b}.`, tenLeft: (more) => `Осталось десять. Уберите ещё ${more}.`, allGone: (b) => `Все ${b} убраны. Сколько осталось?`, taken: 'Убрана',
    thatWent: (b) => `${b} — это сколько убрали. А сколько осталось?`,
    frame: 'Места для точек', dot: 'Точка', place: 'Пустое место', numbered: (n) => `Номер ${n}`,
    choose: 'Ваш ответ', step: (n, all) => `${n} из ${all}`,
    not: (n) => `Не ${n}. Посмотрите ещё раз.`, notAgain: (n) => `Не ${n}. Теперь на точках видны номера.`,
    yes: { count: (a) => `Да, ${a}!`, ten: (a, b) => `Да! ${a} и ${b} — вместе десять.`, add: (a, b) => `Да! ${a} и ${b} — вместе ${a + b}.`, take: (a, b) => `Да! ${a} минус ${b} — это ${a - b}.` },
    why: (a, b) => `${a} и ${10 - a} — это десять, и остаётся ещё ${a + b - 10}.`,
    whyTake: (a, b) => `Уберём ${a - 10} — останется десять. Уберём ещё ${b - a + 10} — останется ${a - b}.`,
    fill: 'Заполнить десяток', down: 'Сначала до десяти', next: 'Дальше', say: 'Прочитать вслух', stop: 'Остановить чтение',
    done: 'Все шесть готовы!', doneBody: { count: 'Полная рамка — это десять. Так быстро считать и большие числа.', ten: 'Эти пары помогут потом в любом сложении.', add: 'Сначала заполните десяток: так решаются все такие примеры.', take: 'Сначала до десяти, потом остальное. Два маленьких шага легче одного большого.' },
    again: 'Ещё шесть', then: { count: 'Теперь до десяти', ten: 'Теперь складывать', add: 'Теперь вычитать', take: 'Снова считать' },
  },
};
