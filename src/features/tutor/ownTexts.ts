import type { Locale } from '@shared/locales';

interface OwnTexts {
  /** The button under the tutor's newest answer. */
  open: string;
  back: string; title: string; intro: string;
  ask: string;
  /** Read out for a button that shows only the number. */
  guess: (n: number) => string;
  writing: string;
  nothing: string;
  /** The guess beside the result. */
  as: (n: number) => string; more: (guess: number, got: number) => string; fewer: (guess: number, got: number) => string;
  /** After the result: what it means and what comes next. */
  all: string; some: string; weak: string;
  /** Button: back into the chat, with the misses. */
  together: string;
  /** What is then sent to the tutor, in the student's own voice. */
  message: (misses: { question: string; said: string }[]) => string;
}

const misses = (list: { question: string; said: string }[], said: string, none: string) =>
  list.map((m) => `- ${m.question}\n  ${said} ${m.said || none}`).join('\n');
const ru = (n: number) => `${n} из 3`;

/** Texts for trying it alone after a chat with the tutor. */
export const OWN_TEXTS: Record<Locale, OwnTexts> = {
  en: {
    open: 'Now without help', back: 'Back to the chat', title: 'Now without help',
    intro: 'Three new questions on what you just talked about. No hints and no tutor, just like in a test.',
    ask: 'How many will you get right?', guess: (n) => `${n} out of 3`,
    writing: 'Writing three questions for you…',
    nothing: 'There’s nothing in this chat to ask about yet. Work on an exercise or a question with the tutor first.',
    as: (n) => `You guessed ${n}, and that’s how it went.`, more: (g, n) => `You guessed ${g} and got ${n}. You know more than you thought.`,
    fewer: (g, n) => `You guessed ${g} and got ${n}. With help it felt easier than it is. Good to know now, not in the test.`,
    all: 'You can do this without help. Will it stay? Open this chat again in a few days and try three new ones.',
    some: 'What went wrong is in your weak spots now and comes back until you know it.', weak: 'See weak spots',
    together: 'Go through it with the tutor',
    message: (l) => `I tried this without help and got it wrong:\n${misses(l, 'My answer:', '(none)')}\nHelp me find where my thinking went wrong. Start with one question.`,
  },
  he: {
    open: 'עכשיו בלי עזרה', back: 'חזרה לשיחה', title: 'עכשיו בלי עזרה',
    intro: 'שלוש שאלות חדשות על מה שדיברתם עליו עכשיו. בלי רמזים ובלי מורה, ממש כמו במבחן.',
    ask: 'על כמה מהן תענו נכון?', guess: (n) => `\u2066${n}\u2069 מתוך \u20663\u2069`,
    writing: 'כותבים לכם שלוש שאלות…',
    nothing: 'אין עדיין בשיחה הזאת על מה לשאול. קודם עובדים עם המורה על תרגיל או על שאלה.',
    as: (n) => `ניחשתם ${n}, וכך בדיוק היה.`, more: (g, n) => `ניחשתם ${g} והצלחתם ${n}. אתם יודעים יותר ממה שחשבתם.`,
    fewer: (g, n) => `ניחשתם ${g} והצלחתם ${n}. עם עזרה זה הרגיש קל יותר ממה שזה באמת. טוב לגלות את זה עכשיו ולא במבחן.`,
    all: 'את זה אתם יודעים לעשות בלי עזרה. האם זה יישאר? פתחו את השיחה הזאת שוב בעוד כמה ימים ונסו שלוש חדשות.',
    some: 'מה שלא הצליח נמצא עכשיו בנקודות החולשה, ויחזור עד שתדעו אותו.', weak: 'לנקודות החולשה',
    together: 'לעבור על זה עם המורה',
    message: (l) => `ניסיתי את זה בלי עזרה וטעיתי:\n${misses(l, 'התשובה שלי:', '(אין)')}\nעזרו לי למצוא איפה טעיתי בדרך. התחילו בשאלה אחת.`,
  },
  ar: {
    open: 'الآن بلا مساعدة', back: 'العودة إلى المحادثة', title: 'الآن بلا مساعدة',
    intro: 'ثلاثة أسئلة جديدة عمّا تحدثت عنه الآن. بلا تلميحات وبلا معلّم، كما في الامتحان.',
    ask: 'كم سؤالًا ستجيب عنه إجابة صحيحة؟', guess: (n) => `\u2066${n}\u2069 من \u20663\u2069`,
    writing: 'نكتب لك ثلاثة أسئلة…',
    nothing: 'لا يوجد في هذه المحادثة ما نسأل عنه بعد. اعمل أولًا مع المعلّم على تمرين أو سؤال.',
    as: (n) => `توقعت ${n}، وهذا ما حدث.`, more: (g, n) => `توقعت ${g} وأصبت في ${n}. أنت تعرف أكثر مما ظننت.`,
    fewer: (g, n) => `توقعت ${g} وأصبت في ${n}. مع المساعدة بدا الأمر أسهل مما هو. من الجيد أن تعرف ذلك الآن وليس في الامتحان.`,
    all: 'تستطيع فعل هذا بلا مساعدة. هل سيبقى؟ افتح هذه المحادثة مرة أخرى بعد بضعة أيام وجرّب ثلاثة أسئلة جديدة.',
    some: 'ما أخطأت فيه موجود الآن في نقاط الضعف، وسيعود حتى تتقنه.', weak: 'إلى نقاط الضعف',
    together: 'راجعه مع المعلّم',
    message: (l) => `جرّبت هذا بلا مساعدة وأخطأت:\n${misses(l, 'إجابتي:', '(لا شيء)')}\nساعدني على معرفة أين أخطأت في التفكير. ابدأ بسؤال واحد.`,
  },
  ru: {
    open: 'Теперь без помощи', back: 'Назад к разговору', title: 'Теперь без помощи',
    intro: 'Три новых вопроса о том, что вы только что разбирали. Без подсказок и без репетитора, как на контрольной.',
    ask: 'На сколько вы ответите верно?', guess: ru,
    writing: 'Пишем для вас три вопроса…',
    nothing: 'В этом разговоре пока не о чем спросить. Сначала разберите с репетитором задачу или вопрос.',
    as: (n) => `Вы ожидали ${n}, так и вышло.`, more: (g, n) => `Вы ожидали ${g}, а верно ${n}. Вы знаете больше, чем думали.`,
    fewer: (g, n) => `Вы ожидали ${g}, а верно ${n}. С помощью это казалось легче, чем есть. Хорошо узнать об этом сейчас, а не на контрольной.`,
    all: 'Это вы умеете без помощи. Останется ли это? Откройте этот разговор через несколько дней и попробуйте ещё три вопроса.',
    some: 'Вопросы с ошибками теперь в слабых местах и вернутся, пока вы их не запомните.', weak: 'К слабым местам',
    together: 'Разобрать с репетитором',
    message: (l) => `Я пробую это без помощи, и вышла ошибка:\n${misses(l, 'Мой ответ:', '(нет)')}\nПомоги найти, где я рассуждаю неверно. Начни с одного вопроса.`,
  },
};
