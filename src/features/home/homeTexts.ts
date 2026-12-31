import type { Locale } from '@shared/locales';

export const HOME_TEXTS: Record<Locale, { lead: string; field: string; go: string; pause: string; pauseBody: string; add: string; next: { exam: string; media: string; go: string } }> = {
  en: { lead: 'Add a lecture. Get notes, cards and a quiz.', field: 'Paste a link or ask a question', go: 'Go', pause: 'Take a break', pauseBody: 'Short games that also train something.', add: 'Add something new', next: { exam: 'See your plan', media: 'Keep going', go: 'Keep going' } },
  he: { lead: 'מוסיפים הרצאה. מקבלים סיכום, כרטיסיות ובוחן.', field: 'אפשר להדביק קישור או לשאול שאלה', go: 'קדימה', pause: 'לקחת הפסקה', pauseBody: 'משחקים קצרים שגם מאמנים משהו.', add: 'להוסיף משהו חדש', next: { exam: 'לתוכנית שלי', media: 'להמשיך', go: 'להמשיך' } },
  ar: { lead: 'أضف محاضرة، واحصل على ملخّص وبطاقات واختبار.', field: 'الصق رابطًا أو اطرح سؤالًا', go: 'انطلق', pause: 'خذ استراحة', pauseBody: 'ألعاب قصيرة تدرّبك على شيء أيضًا.', add: 'أضف شيئًا جديدًا', next: { exam: 'افتح خطتك', media: 'أكمل', go: 'أكمل' } },
  ru: { lead: 'Добавьте лекцию. Получите конспект, карточки и тест.', field: 'Ссылка или вопрос', go: 'Вперёд', pause: 'Сделать перерыв', pauseBody: 'Короткие игры, которые тоже чему-то учат.', add: 'Добавить новое', next: { exam: 'Открыть план', media: 'Продолжить', go: 'Продолжить' } },
};
