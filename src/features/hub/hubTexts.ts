import type { Locale } from '@shared/locales';

export interface HubTexts {
  practice: { title: string; body: string; test: string; all: string; remember: string; ready: string; write: string; together: string; games: string };
  /** What is waiting: how many weak spots, when the next exam is. */
  weak: (n: number) => string; exam: (title: string, days: string) => string;
  schedule: string; grader: string;
  explore: { title: string; body: string; learn: string; videos: string; podcasts: string; mine: string };
}

/** The two pages that hold every tool: practising what you have, and finding something new. */
export const HUB_TEXTS: Record<Locale, HubTexts> = {
  en: {
    practice: { title: 'Practice', body: 'Short rounds that make it stay in your head.', test: 'Test yourself on', all: 'Everything I have', remember: 'Remember it', ready: 'Get ready', write: 'Write and work it out', together: 'With friends', games: 'Need a break? Play a game' },
    weak: (n) => (n === 1 ? 'One thing to fix' : `${n} things to fix`), exam: (title, days) => `${title}, ${days}`,
    schedule: 'Your classes, with reminders', grader: 'Feedback on your own answer',
    explore: { title: 'Explore', body: 'Something new, explained so it makes sense.', learn: 'Every subject, one small topic at a time', videos: 'Short lessons that draw while they explain', podcasts: 'Two voices talk it through while you walk', mine: 'Your lessons and episodes' },
  },
  he: {
    practice: { title: 'תרגול', body: 'סיבובים קצרים שעוזרים לזכור.', test: 'לבחון את עצמי על', all: 'כל מה שיש לי', remember: 'לזכור', ready: 'להתכונן', write: 'לכתוב ולפתור', together: 'עם חברים', games: 'צריכים הפסקה? יש משחקים' },
    weak: (n) => (n === 1 ? 'דבר אחד לתקן' : `${n} דברים לתקן`), exam: (title, days) => `${title}, ${days}`,
    schedule: 'השיעורים שלכם, עם תזכורות', grader: 'משוב על תשובה שכתבתם',
    explore: { title: 'גילוי', body: 'משהו חדש, בהסבר שאפשר להבין.', learn: 'כל המקצועות, נושא קטן בכל פעם', videos: 'שיעורים קצרים שמציירים תוך כדי הסבר', podcasts: 'שני קולות מדברים על זה, גם בהליכה', mine: 'השיעורים והפרקים שלי' },
  },
  ar: {
    practice: { title: 'تدرّب', body: 'جولات قصيرة تثبّت ما تعلّمته.', test: 'اختبر نفسك في', all: 'كل ما لديّ', remember: 'تذكّر', ready: 'استعدّ', write: 'اكتب وحُلّ', together: 'مع الأصدقاء', games: 'تحتاج استراحة؟ العب لعبة' },
    weak: (n) => (n === 1 ? 'شيء واحد لإصلاحه' : n === 2 ? 'شيئان لإصلاحهما' : n <= 10 ? `${n} أشياء لإصلاحها` : `${n} شيئًا لإصلاحه`), exam: (title, days) => `${title}، ${days}`,
    schedule: 'حصصك مع تذكيرات', grader: 'ملاحظات على إجابتك',
    explore: { title: 'اكتشف', body: 'شيء جديد بشرح واضح.', learn: 'كل المواد، موضوع صغير في كل مرة', videos: 'دروس قصيرة ترسم وهي تشرح', podcasts: 'صوتان يناقشان الموضوع وأنت تمشي', mine: 'دروسك وحلقاتك' },
  },
  ru: {
    practice: { title: 'Практика', body: 'Короткие подходы, чтобы всё осталось в памяти.', test: 'Проверить себя', all: 'Всё, что у меня есть', remember: 'Запомнить', ready: 'Подготовиться', write: 'Написать и решить', together: 'С друзьями', games: 'Нужен перерыв? Есть игры' },
    weak: (n) => (n % 10 === 1 && n % 100 !== 11 ? `${n} место подтянуть` : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? `${n} места подтянуть` : `${n} мест подтянуть`), exam: (title, days) => `${title}, ${days}`,
    schedule: 'Ваши занятия и напоминания', grader: 'Отзыв на ваш ответ',
    explore: { title: 'Обзор', body: 'Что-то новое, с понятным объяснением.', learn: 'Все предметы, по одной маленькой теме', videos: 'Короткие уроки, которые рисуют и объясняют', podcasts: 'Два голоса обсуждают тему, пока вы идёте', mine: 'Ваши уроки и выпуски' },
  },
};
