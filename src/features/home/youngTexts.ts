import type { Locale } from '@shared/locales';

/** Home and Games for grades K to 3, where nobody has lectures yet. */
export const YOUNG_TEXTS: Record<Locale, {
  first: { title: string; body: string; go: string };
  play: string; topics: string; words: string; startHere: string; later: string;
}> = {
  en: { first: { title: 'Want to play with numbers?', body: 'Count dots, fill a ten and see how adding works.', go: 'Play Make ten' }, play: 'Numbers, light bulbs, dice and more', topics: 'Pick a topic', words: 'Spelling words', startHere: 'Good to start with', later: 'A bit harder' },
  he: { first: { title: 'רוצים לשחק עם מספרים?', body: 'סופרים נקודות, ממלאים עשר ורואים איך חיבור עובד.', go: 'לשחק במשלימים לעשר' }, play: 'מספרים, נורות, קוביות ועוד', topics: 'לבחור נושא', words: 'מילים להכתבה', startHere: 'טוב להתחיל כאן', later: 'קצת יותר קשה' },
  ar: { first: { title: 'هل تريد أن تلعب بالأعداد؟', body: 'عُدّ النقاط واملأ العشرة وانظر كيف يعمل الجمع.', go: 'العب أكمل العشرة' }, play: 'أعداد ومصابيح ونرد والمزيد', topics: 'اختر موضوعًا', words: 'كلمات الإملاء', startHere: 'ابدأ بهذه', later: 'أصعب قليلًا' },
  ru: { first: { title: 'Поиграем с числами?', body: 'Посчитаем точки, заполним десяток и увидим, как складывают.', go: 'Играть: собираем десяток' }, play: 'Числа, лампочки, кубики и другое', topics: 'Выбрать тему', words: 'Слова для диктанта', startHere: 'Хорошо для начала', later: 'Чуть сложнее' },
};
