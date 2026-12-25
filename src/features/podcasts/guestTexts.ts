// Texts for "You're the guest". Kept here, so the first download stays small.
import type { Locale } from '@shared/locales';

export interface GuestTexts {
  title: string; /** The link to it, and the line under the link. */ open: string; openBody: string;
  host: string; /** For a student with the same name. */ otherHost: string; you: string;
  pick: string; pickBody: string; none: string; add: string; tryExample: string;
  about: string; body: (host: string) => string; mic: string; noMic: string; begin: string; goOn: string;
  question: (n: number, of: number) => string; again: string; voiceOff: string; voiceOn: string;
  answer: string; speak: string; stop: string; listening: string; denied: string; send: string; pass: string; passed: string; finish: string;
  thinking: (host: string) => string; ending: string; retry: string; so: string;
  after: string; clear: string; mend: string; said: string; right: string; missing: string;
  keep: string; keepBody: string; keepFailed: string; once: string; restart: string;
  /** In the saved episode. */
  role: string; yourRole: string; interview: string; closing: string; passLine: string; mendLine: (x: string) => string; missingLine: (x: string) => string; label: (title: string) => string;
}

export const GUEST_TEXTS: Record<Locale, GuestTexts> = {
  en: {
    title: 'You’re the guest', open: 'Be the guest', openBody: 'A host who knows nothing about it asks you. Explaining it shows what you really know.',
    host: 'Maya', otherHost: 'Nora', you: 'You',
    pick: 'What do you want to talk about?', pickBody: 'Pick something you’ve studied. The host will ask you about it.', none: 'You don’t have a lecture to talk about yet.', add: 'Add a lecture', tryExample: 'Try it with the example episode',
    about: 'Today’s topic', body: (h) => `${h} has never learned this. She’ll ask five short questions. Explain it to her the way you’d tell a friend.`,
    mic: 'You can talk or type. No mark, no clock.', noMic: 'This browser can’t listen, so you type your answers.', begin: 'Start the interview', goOn: 'Go on with it',
    question: (n, of) => `Question ${n} of ${of}`, again: 'Say it again', voiceOff: 'Turn her voice off', voiceOn: 'Turn her voice on',
    answer: 'Your answer', speak: 'Talk', stop: 'Done talking', listening: 'Go ahead…', denied: 'The microphone is blocked. Allow it in the browser, or type.', send: 'Answer', pass: 'I don’t know that one', passed: 'Passed', finish: 'End the interview',
    thinking: (h) => `${h} is thinking about it…`, ending: 'Listening to your interview once more…', retry: 'Try again', so: 'So far',
    after: 'How it went', clear: 'This came across', mend: 'Put this right', said: 'You said', right: 'Better', missing: 'A listener would still miss',
    keep: 'Keep it as an episode', keepBody: 'With the corrections at the end, and flashcards for Review.', keepFailed: 'The episode couldn’t be saved. Your interview is still here.', once: 'Do it again', restart: 'Start over',
    role: 'knows nothing about it', yourRole: 'the guest', interview: 'The interview', closing: 'What stays', passLine: 'I don’t know that one. Not yet.', mendLine: (x) => `One thing to put right. ${x}`, missingLine: (x) => `And for next time: ${x}`, label: (x) => `Interview about “${x}”`,
  },
  he: {
    title: 'האורחים זה אתם', open: 'להתארח בפודקאסט', openBody: 'מגישה שלא יודעת כלום על הנושא שואלת אתכם. כשמסבירים, רואים מה באמת יודעים.',
    host: 'מאיה', otherHost: 'נורית', you: 'אתם',
    pick: 'על מה תרצו לדבר?', pickBody: 'בוחרים משהו שלמדתם, והמגישה תשאל עליו.', none: 'עוד אין הרצאה לדבר עליה.', add: 'להוסיף הרצאה', tryExample: 'לנסות עם פרק הדוגמה',
    about: 'הנושא היום', body: (h) => `${h} אף פעם לא למדה את זה. היא תשאל חמש שאלות קצרות. מסבירים לה כמו לחבר.`,
    mic: 'אפשר לדבר או לכתוב. בלי ציון ובלי שעון.', noMic: 'הדפדפן הזה לא יכול להקשיב, אז כותבים את התשובות.', begin: 'להתחיל את הריאיון', goOn: 'להמשיך את הריאיון',
    question: (n, of) => `שאלה ${n} מתוך ${of}`, again: 'עוד פעם', voiceOff: 'להשתיק את הקול שלה', voiceOn: 'להפעיל את הקול שלה',
    answer: 'התשובה שלכם', speak: 'לדבר', stop: 'סיימתי לדבר', listening: 'אפשר לדבר…', denied: 'המיקרופון חסום. אפשר לאשר אותו בדפדפן, או לכתוב.', send: 'לענות', pass: 'אין לי תשובה לזה', passed: 'דילוג', finish: 'לסיים את הריאיון',
    thinking: (h) => `${h} חושבת על זה…`, ending: 'מקשיבים לריאיון עוד פעם…', retry: 'לנסות שוב', so: 'עד עכשיו',
    after: 'איך היה', clear: 'את זה הבינו', mend: 'את זה כדאי לתקן', said: 'אמרתם', right: 'נכון יותר', missing: 'למי שמקשיב עוד חסר',
    keep: 'לשמור כפרק', keepBody: 'עם התיקונים בסוף, ועם כרטיסיות לחזרה.', keepFailed: 'לא הצלחנו לשמור את הפרק. הריאיון עדיין כאן.', once: 'עוד פעם', restart: 'להתחיל מחדש',
    role: 'לא יודעת על זה כלום', yourRole: 'על תקן אורחים', interview: 'הריאיון', closing: 'מה שנשאר', passLine: 'אין לי תשובה לזה. עדיין.', mendLine: (x) => `דבר אחד לתקן. ${x}`, missingLine: (x) => `ולפעם הבאה: ${x}`, label: (x) => `ריאיון על „${x}”`,
  },
  ar: {
    title: 'أنت الضيف', open: 'كن ضيف الحلقة', openBody: 'مقدّمة لا تعرف شيئًا عن الموضوع تسألك. حين تشرح يظهر ما تعرفه حقًا.',
    host: 'مايا', otherHost: 'سلمى', you: 'أنت',
    pick: 'عمّ تريد أن تتحدث؟', pickBody: 'اختر شيئًا درسته، وستسألك المقدّمة عنه.', none: 'لا توجد لديك محاضرة تتحدث عنها بعد.', add: 'أضف محاضرة', tryExample: 'جرّبه مع حلقة المثال',
    about: 'موضوع اليوم', body: (h) => `${h} لم تدرس هذا من قبل. ستسألك خمسة أسئلة قصيرة. اشرح لها كما تشرح لصديق.`,
    mic: 'يمكنك أن تتكلم أو تكتب. لا درجات ولا وقت محدد.', noMic: 'هذا المتصفح لا يستطيع الاستماع، فاكتب إجاباتك.', begin: 'ابدأ المقابلة', goOn: 'أكمل المقابلة',
    question: (n, of) => `السؤال ${n} من ${of}`, again: 'أعيدي السؤال', voiceOff: 'أوقف صوتها', voiceOn: 'شغّل صوتها',
    answer: 'إجابتك', speak: 'تكلّم', stop: 'انتهيت من الكلام', listening: 'تفضّل…', denied: 'الميكروفون محظور. اسمح به في المتصفح، أو اكتب.', send: 'أجب', pass: 'لا أعرف هذا', passed: 'تخطٍّ', finish: 'أنهِ المقابلة',
    thinking: (h) => `${h} تفكر في ذلك…`, ending: 'نستمع إلى مقابلتك مرة أخرى…', retry: 'حاول مجددًا', so: 'حتى الآن',
    after: 'كيف كانت المقابلة', clear: 'هذا وصل', mend: 'صحّح هذا', said: 'قلت', right: 'الأصح', missing: 'ما زال ينقص المستمع',
    keep: 'احفظها كحلقة', keepBody: 'مع التصحيحات في النهاية، وبطاقات للمراجعة.', keepFailed: 'تعذّر حفظ الحلقة. مقابلتك ما زالت هنا.', once: 'أعد المقابلة', restart: 'ابدأ من جديد',
    role: 'لا تعرف شيئًا عن الموضوع', yourRole: 'ضيف الحلقة', interview: 'المقابلة', closing: 'ما يبقى', passLine: 'لا أعرف هذا. ليس بعد.', mendLine: (x) => `شيء واحد نصحّحه. ${x}`, missingLine: (x) => `وللمرة القادمة: ${x}`, label: (x) => `مقابلة عن «${x}»`,
  },
  ru: {
    title: 'Вы — гость подкаста', open: 'Стать гостем', openBody: 'Вопросы задаёт ведущая, которая ничего об этом не знает. Когда объясняешь, видно, что знаешь на самом деле.',
    host: 'Майя', otherHost: 'Нина', you: 'Вы',
    pick: 'О чём хотите поговорить?', pickBody: 'Выберите то, что вы учили, и ведущая спросит вас об этом.', none: 'Пока нет лекции, о которой можно поговорить.', add: 'Добавить лекцию', tryExample: 'Попробовать с выпуском-примером',
    about: 'Тема сегодня', body: (h) => `${h} никогда этого не учила. Она задаст пять коротких вопросов. Объясните ей так, как рассказали бы другу.`,
    mic: 'Можно говорить или писать. Без оценок и без таймера.', noMic: 'Этот браузер не умеет слушать, поэтому ответы нужно писать.', begin: 'Начать интервью', goOn: 'Продолжить интервью',
    question: (n, of) => `Вопрос ${n} из ${of}`, again: 'Повторить', voiceOff: 'Выключить её голос', voiceOn: 'Включить её голос',
    answer: 'Ваш ответ', speak: 'Говорить', stop: 'Закончить', listening: 'Говорите…', denied: 'Микрофон заблокирован. Разрешите его в браузере или пишите.', send: 'Ответить', pass: 'Этого я не знаю', passed: 'Пропуск', finish: 'Закончить интервью',
    thinking: (h) => `${h} думает над этим…`, ending: 'Слушаем ваше интервью ещё раз…', retry: 'Попробовать снова', so: 'Что уже сказано',
    after: 'Как всё прошло', clear: 'Это было понятно', mend: 'Это стоит исправить', said: 'Вы сказали', right: 'Вернее так', missing: 'Слушателю ещё не хватает',
    keep: 'Сохранить как выпуск', keepBody: 'С исправлениями в конце и карточками для повторения.', keepFailed: 'Не получилось сохранить выпуск. Ваше интервью всё ещё здесь.', once: 'Ещё раз', restart: 'Начать заново',
    role: 'ничего об этом не знает', yourRole: 'гость', interview: 'Интервью', closing: 'Что остаётся', passLine: 'Этого я не знаю. Пока.', mendLine: (x) => `Одно исправление. ${x}`, missingLine: (x) => `И на следующий раз: ${x}`, label: (x) => `Интервью о «${x}»`,
  },
};
