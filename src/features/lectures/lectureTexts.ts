import type { Locale } from '@shared/locales';

/** Words of the lecture page's own layout: its contents and its tools. */
export const LECTURE_TEXTS: Record<Locale, {
  contents: string; end: string; test: string; tools: string; more: string; askWave: string; askField: string; read: string;
  quiz: string; quizNew: string; cards: string; cardsNew: string; podcast: string; video: string; videoShort: string; memory: string; words: string; guest: string; sheet: string; map: string; fingers: string;
}> = {
  en: {
    contents: 'In this lecture', end: 'That’s the end. How much stayed?', test: 'Test yourself', tools: 'Study with it', more: 'More ways to study it', askWave: 'Ask Wave', askField: 'What isn’t clear?', read: 'read',
    quiz: 'Questions', quizNew: 'Made from this lecture', cards: 'Cards', cardsNew: 'Made from this lecture', podcast: 'Two voices talk it over', video: 'Drawn and explained, step by step', videoShort: 'Video',
    memory: 'Write what you remember, then compare', words: 'Write each word', guest: 'You are the guest and explain it', sheet: 'Everything on one page', map: 'How the ideas connect', fingers: 'Answer with your fingers, a few people at once',
  },
  he: {
    contents: 'בהרצאה הזאת', end: 'זה הסוף. כמה נשאר בראש?', test: 'לבדוק את עצמי', tools: 'ללמוד עם זה', more: 'עוד דרכים ללמוד את זה', askWave: 'לשאול את Wave', askField: 'מה לא ברור?', read: 'נקרא',
    quiz: 'שאלות', quizNew: 'נוצר מההרצאה הזאת', cards: 'כרטיסיות', cardsNew: 'נוצרות מההרצאה הזאת', podcast: 'שני קולות מדברים על זה', video: 'מצויר ומוסבר, צעד אחר צעד', videoShort: 'וידאו',
    memory: 'כותבים מה שזוכרים ואז משווים', words: 'כותבים כל מילה', guest: 'מתארחים ומסבירים', sheet: 'הכול בעמוד אחד', map: 'איך הרעיונות מתחברים', fingers: 'עונים עם האצבעות, כמה אנשים ביחד',
  },
  ar: {
    contents: 'في هذه المحاضرة', end: 'هذه النهاية. كم بقي في ذهنك؟', test: 'اختبر نفسك', tools: 'ادرس بها', more: 'طرق أخرى لدراستها', askWave: 'اسأل Wave', askField: 'ما الذي ليس واضحًا؟', read: 'قُرئ',
    quiz: 'الأسئلة', quizNew: 'يُصنع من هذه المحاضرة', cards: 'البطاقات', cardsNew: 'تُصنع من هذه المحاضرة', podcast: 'صوتان يتحدّثان عنها', video: 'مرسومة ومشروحة خطوة بخطوة', videoShort: 'فيديو',
    memory: 'اكتب ما تتذكّره ثم قارن', words: 'اكتب كل كلمة', guest: 'أنت الضيف وتشرحها', sheet: 'كل شيء في صفحة واحدة', map: 'كيف تترابط الأفكار', fingers: 'أجيبوا بأصابعكم، عدة أشخاص معًا',
  },
  ru: {
    contents: 'В этой лекции', end: 'Это конец. Что осталось в голове?', test: 'Проверить себя', tools: 'Учиться по ней', more: 'Ещё способы её выучить', askWave: 'Спросить Wave', askField: 'Что непонятно?', read: 'прочитано',
    quiz: 'Вопросы', quizNew: 'Из этой лекции', cards: 'Карточки', cardsNew: 'Из этой лекции', podcast: 'Два голоса обсуждают её', video: 'Нарисовано и объяснено по шагам', videoShort: 'Видео',
    memory: 'Напиши, что помнишь, и сравни', words: 'Напиши каждое слово', guest: 'Ты гость и объясняешь', sheet: 'Всё на одной странице', map: 'Как связаны идеи', fingers: 'Отвечайте пальцами, сразу несколько человек',
  },
};
