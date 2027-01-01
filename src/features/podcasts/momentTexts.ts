// Texts for marked moments and the player for on the go. Kept here, so the first download stays small.
import type { Locale } from '@shared/locales';

export interface MomentTexts {
  /** The player with big buttons. */
  go: string; close: string; again: string; mark: string; marked: string; hint: string; phones: string;
  title: (n: number) => string; body: string; hear: string; stop: string; explain: string; got: string; gone: string; star: string;
}

export const MOMENT_TEXTS: Record<Locale, MomentTexts> = {
  en: {
    go: 'Hands-free', close: 'Back to the episode', again: 'Say that again', mark: 'Mark this', marked: 'Marked', hint: 'Didn’t get something? Mark it and keep listening.',
    phones: 'With headphones: “next” marks, “back” repeats.',
    title: (n) => (n === 1 ? 'You marked a moment' : `You marked ${n} moments`), body: 'Take them one at a time, now that you can stop.',
    hear: 'Hear it again', stop: 'Stop', explain: 'Explain it', got: 'Got it', gone: 'That was the last one. Everything is clear now.', star: 'You marked this',
  },
  he: {
    go: 'בלי ידיים', close: 'חזרה לפרק', again: 'עוד פעם', mark: 'לסמן', marked: 'סומן', hint: 'משהו לא ברור? מסמנים וממשיכים להקשיב.',
    phones: 'עם אוזניות: „הבא” מסמן, „הקודם” חוזר על המשפט.',
    title: (n) => (n === 1 ? 'סימנתם רגע אחד' : `סימנתם ${n} רגעים`), body: 'עכשיו אפשר לעצור ולעבור עליהם, אחד אחד.',
    hear: 'לשמוע שוב', stop: 'לעצור', explain: 'להסביר לי', got: 'הבנתי', gone: 'זה היה האחרון. עכשיו הכול ברור.', star: 'סימנתם את זה',
  },
  ar: {
    go: 'دون يدين', close: 'العودة إلى الحلقة', again: 'أعد الجملة', mark: 'علّم هذا', marked: 'تم التعليم', hint: 'شيء غير واضح؟ علّمه وواصل الاستماع.',
    phones: 'بالسماعات: «التالي» يعلّم، و«السابق» يعيد الجملة.',
    title: (n) => (n === 1 ? 'علّمت لحظة واحدة' : n === 2 ? 'علّمت لحظتين' : n <= 10 ? `علّمت ${n} لحظات` : `علّمت ${n} لحظة`), body: 'يمكنك الآن أن تتوقف وتراجعها واحدة تلو الأخرى.',
    hear: 'اسمعها مجددًا', stop: 'إيقاف', explain: 'اشرحها لي', got: 'فهمت', gone: 'كانت هذه الأخيرة. كل شيء واضح الآن.', star: 'علّمت هذه',
  },
  ru: {
    go: 'Без рук', close: 'Назад к выпуску', again: 'Ещё раз', mark: 'Отметить', marked: 'Отмечено', hint: 'Что-то непонятно? Отметьте и слушайте дальше.',
    phones: 'В наушниках: «вперёд» отмечает, «назад» повторяет.',
    title: (n) => { const d = n % 10, h = n % 100; return `Вы отметили ${n} ${d === 1 && h !== 11 ? 'момент' : d >= 2 && d <= 4 && (h < 12 || h > 14) ? 'момента' : 'моментов'}`; }, body: 'Теперь можно остановиться и разобрать их по одному.',
    hear: 'Послушать ещё раз', stop: 'Стоп', explain: 'Объяснить', got: 'Понятно', gone: 'Это был последний. Теперь всё ясно.', star: 'Вы это отметили',
  },
};
