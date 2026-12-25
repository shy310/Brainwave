import type { Locale } from '@shared/locales';

export const HOME_TEXTS: Record<Locale, { lead: string; field: string; go: string; pause: string; pauseBody: string }> = {
  en: { lead: 'Add a lecture. Get notes, cards and a quiz.', field: 'Paste a link or ask a question', go: 'Go', pause: 'Take a break', pauseBody: 'Short games that also train something.' },
  he: { lead: 'מוסיפים הרצאה. מקבלים סיכום, כרטיסיות ובוחן.', field: 'אפשר להדביק קישור או לשאול שאלה', go: 'קדימה', pause: 'לקחת הפסקה', pauseBody: 'משחקים קצרים שגם מאמנים משהו.' },
  ar: { lead: 'أضف محاضرة، واحصل على ملخّص وبطاقات واختبار.', field: 'الصق رابطًا أو اطرح سؤالًا', go: 'انطلق', pause: 'خذ استراحة', pauseBody: 'ألعاب قصيرة تدرّبك على شيء أيضًا.' },
  ru: { lead: 'Добавьте лекцию. Получите конспект, карточки и тест.', field: 'Ссылка или вопрос', go: 'Вперёд', pause: 'Сделать перерыв', pauseBody: 'Короткие игры, которые тоже чему-то учат.' },
};
