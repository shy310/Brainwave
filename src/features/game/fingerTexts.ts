import type { Locale } from '@shared/locales';

export interface FingerTexts {
  intro: string; steps: [string, string, string]; start: string; fromLecture: string; mixed: string; none: string; missing: string;
  step: (n: number, all: number) => string; alone: string; aloneHow: string; ready: string; show: string;
  same: string; differ: string; sameWhich: string;
  talk: string; tips: [string, string, string]; together: string;
  right: string; wrong: string; next: string; result: string;
  title: (found: number) => string; agreed: (n: number) => string; found: (n: number) => string; missed: string; again: string; back: string;
  /** On other pages */
  link: string;
}
const g = (n: number) => `\u2066${n}\u2069`;
export const FINGER_TEXTS: Record<Locale, FingerTexts> = {
  en: {
    intro: 'For two or more people around one screen.', steps: ['Read the question. Everyone thinks alone, nobody says a word.', 'On “Show!” everyone holds up as many fingers as the number of their answer.', 'Not the same? Convince each other, then choose one answer together.'],
    start: 'Start', fromLecture: 'With the quiz of a lecture', mixed: 'Questions people disagree about', none: 'This quiz has no questions with answers to choose from, so it can’t be played with fingers.', missing: 'This quiz isn’t there any more.',
    step: (n, all) => `${n} of ${all}`, alone: 'Think alone. Don’t say it!', aloneHow: 'Remember the number of your answer.', ready: 'Everyone’s ready', show: 'Show!',
    same: 'All the same', differ: 'Not the same', sameWhich: 'Which one did you all show?',
    talk: 'Now convince each other', tips: ['Start with the answer that the fewest people showed: why that one?', 'Everybody gives one reason. Then: who has changed their mind, and why?', 'Try it the other way round: what would have to be true for the others to be right?'], together: 'Agreed? Tap the answer you choose together.',
    right: 'Right!', wrong: 'Not this time.', next: 'Next question', result: 'See the result',
    title: (n) => (n ? 'Talking paid off' : 'That was a round'), agreed: (n) => `Right at once, all of you: ${n}`, found: (n) => `You disagreed first and then found it: ${n}`, missed: 'Worth another talk', again: 'Another round', back: 'Back to the games',
    link: 'Together with friends? Fingers up!',
  },
  he: {
    intro: 'לשני אנשים או יותר סביב מסך אחד.', steps: ['קוראים את השאלה. כל אחד חושב לבד, ואף אחד לא אומר מילה.', 'כשכתוב „עכשיו!”, כולם מרימים אצבעות לפי מספר התשובה שלהם.', 'לא אותו דבר? משכנעים זה את זה, ואז בוחרים תשובה אחת ביחד.'],
    start: 'להתחיל', fromLecture: 'עם החידון של הרצאה', mixed: 'שאלות שלא מסכימים עליהן', none: 'בחידון הזה אין שאלות עם תשובות לבחירה, אז אי אפשר לשחק בו עם אצבעות.', missing: 'החידון הזה כבר לא קיים.',
    step: (n, all) => `${n} מתוך ${all}`, alone: 'חושבים לבד. לא לגלות!', aloneHow: 'זכרו את מספר התשובה שלכם.', ready: 'כולם מוכנים', show: 'עכשיו!',
    same: 'כולם אותו דבר', differ: 'לא אותו דבר', sameWhich: 'איזו תשובה כולכם הראיתם?',
    talk: 'עכשיו משכנעים זה את זה', tips: ['מתחילים בתשובה שהכי מעט אנשים הראו: למה דווקא היא?', 'כל אחד נותן סיבה אחת. ואז: מי שינה את דעתו, ולמה?', 'נסו הפוך: מה צריך להיות נכון כדי שהאחרים יצדקו?'], together: 'הסכמתם? לחצו על התשובה שבחרתם ביחד.',
    right: 'נכון!', wrong: 'לא הפעם.', next: 'לשאלה הבאה', result: 'לתוצאה',
    title: (n) => (n ? 'היה שווה לדבר' : 'זה היה סיבוב'), agreed: (n) => `נכון מיד, כולם ביחד: ${n}`, found: (n) => `קודם לא הסכמתם, ואז מצאתם: ${n}`, missed: 'שווה לדבר על זה שוב', again: 'עוד סיבוב', back: 'חזרה למשחקים',
    link: 'ביחד עם חברים? אצבעות למעלה!',
  },
  ar: {
    intro: 'لشخصين أو أكثر حول شاشة واحدة.', steps: ['اقرؤوا السؤال. كل واحد يفكر وحده، ولا أحد يقول كلمة.', 'عند كلمة «الآن!» يرفع كل واحد أصابع بعدد رقم إجابته.', 'اختلفتم؟ ليقنع بعضكم بعضًا، ثم اختاروا إجابة واحدة معًا.'],
    start: 'ابدؤوا', fromLecture: 'باختبار إحدى المحاضرات', mixed: 'أسئلة يختلف فيها الناس', none: 'ليس في هذا الاختبار أسئلة باختيارات، فلا يمكن لعبه بالأصابع.', missing: 'لم يعد هذا الاختبار موجودًا.',
    step: (n, all) => `${g(n)} من ${g(all)}`, alone: 'فكّروا وحدكم ولا تقولوا شيئًا!', aloneHow: 'ليتذكّر كل واحد رقم إجابته.', ready: 'الجميع مستعد', show: 'الآن!',
    same: 'كلنا الرقم نفسه', differ: 'أرقام مختلفة', sameWhich: 'أي إجابة أظهرتم كلكم؟',
    talk: 'والآن ليقنع بعضكم بعضًا', tips: ['ابدؤوا بالإجابة التي اختارها أقل عدد: لماذا هذه؟', 'كل واحد يذكر سببًا واحدًا. ثم: من غيّر رأيه، ولماذا؟', 'جرّبوا العكس: ما الذي يجب أن يكون صحيحًا ليكون الآخرون على حق؟'], together: 'اتفقتم؟ اضغطوا على الإجابة التي اخترتموها معًا.',
    right: 'صحيح!', wrong: 'ليس هذه المرة.', next: 'السؤال التالي', result: 'إلى النتيجة',
    title: (n) => (n ? 'كان النقاش مفيدًا' : 'انتهت الجولة'), agreed: (n) => `صحيح من البداية، كلكم معًا: ${g(n)}`, found: (n) => `اختلفتم أولًا ثم وجدتم الإجابة: ${g(n)}`, missed: 'تستحق نقاشًا آخر', again: 'جولة أخرى', back: 'العودة إلى الألعاب',
    link: 'مع الأصدقاء؟ ارفعوا أصابعكم!',
  },
  ru: {
    intro: 'Для двоих и больше у одного экрана.', steps: ['Прочитайте вопрос. Каждый думает сам, никто не говорит ни слова.', 'По команде «Показываем!» каждый поднимает столько пальцев, какой номер у его ответа.', 'Не совпало? Убедите друг друга, а потом выберите один ответ вместе.'],
    start: 'Начать', fromLecture: 'С тестом по лекции', mixed: 'Вопросы, о которых спорят', none: 'В этом тесте нет вопросов с вариантами ответа, поэтому сыграть на пальцах не получится.', missing: 'Этого теста больше нет.',
    step: (n, all) => `${n} из ${all}`, alone: 'Думайте про себя. Не говорите!', aloneHow: 'Запомните номер своего ответа.', ready: 'Все готовы', show: 'Показываем!',
    same: 'У всех одинаково', differ: 'По-разному', sameWhich: 'Какой ответ вы все показали?',
    talk: 'Теперь убедите друг друга', tips: ['Начните с ответа, который показали меньше всего людей: почему именно он?', 'Каждый называет одну причину. А потом: кто передумал и почему?', 'Попробуйте наоборот: что должно быть верно, чтобы правы были другие?'], together: 'Договорились? Нажмите на ответ, который выбрали вместе.',
    right: 'Верно!', wrong: 'Не в этот раз.', next: 'Следующий вопрос', result: 'К результату',
    title: (n) => (n ? 'Поговорить стоило' : 'Раунд сыгран'), agreed: (n) => `Сразу верно, все вместе: ${n}`, found: (n) => `Сначала спорили, потом нашли: ${n}`, missed: 'Об этом стоит поговорить ещё', again: 'Ещё раунд', back: 'К играм',
    link: 'Вместе с друзьями? Покажите на пальцах!',
  },
};
