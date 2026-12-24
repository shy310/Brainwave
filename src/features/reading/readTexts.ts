// Texts of "Read to me" and the reading settings. Kept here, so the first download stays small.
import type { Locale } from '@shared/locales';

export interface ReadTexts {
  listen: string; goOn: string;
  player: string; play: string; pause: string; prev: string; next: string; speed: string; close: string;
  part: (i: number, n: number) => string; tap: string; done: string; noVoice: string;
  look: string; size: string; sizes: [string, string, string, string]; spacing: string; spacings: [string, string, string]; joined: string;
}

const en: ReadTexts = {
  listen: 'Read to me', goOn: 'Go on reading',
  player: 'Reading aloud', play: 'Read', pause: 'Pause', prev: 'Back one part', next: 'Skip to the next part', speed: 'Reading speed', close: 'Stop reading',
  part: (i, n) => `${i} of ${n}`, tap: 'Tap any part to hear it.', done: 'That was all of it.', noVoice: 'This device has no voice for this language. The light moves on at reading pace.',
  look: 'Text size and spacing', size: 'Text size', sizes: ['Normal', 'Bigger', 'Big', 'Biggest'], spacing: 'Spacing', spacings: ['Normal', 'Wider', 'Widest'],
  joined: 'Arabic letters stay joined, so only the words and lines move apart.',
};
const he: ReadTexts = {
  listen: 'הקראה', goOn: 'להמשיך את ההקראה',
  player: 'הקראה בקול', play: 'להקריא', pause: 'השהיה', prev: 'חלק אחד אחורה', next: 'לחלק הבא', speed: 'מהירות ההקראה', close: 'סיום ההקראה',
  part: (i, n) => `${i} מתוך ${n}`, tap: 'אפשר להקיש על כל חלק כדי לשמוע אותו.', done: 'זה היה הכול.', noVoice: 'במכשיר הזה אין קול בשפה הזו. הסימון מתקדם בקצב קריאה.',
  look: 'גודל הטקסט והריווח', size: 'גודל הטקסט', sizes: ['רגיל', 'גדול יותר', 'גדול', 'הכי גדול'], spacing: 'ריווח', spacings: ['רגיל', 'רחב', 'רחב מאוד'],
  joined: 'בערבית האותיות נשארות מחוברות, ורק המילים והשורות מתרחקות.',
};
const ar: ReadTexts = {
  listen: 'اقرأ لي', goOn: 'تابع القراءة',
  player: 'القراءة بصوت عالٍ', play: 'اقرأ', pause: 'إيقاف مؤقت', prev: 'الجزء السابق', next: 'الجزء التالي', speed: 'سرعة القراءة', close: 'إنهاء القراءة',
  part: (i, n) => `${i} من ${n}`, tap: 'اضغط على أي جزء لتسمعه.', done: 'انتهى النص كله.', noVoice: 'لا يوجد في هذا الجهاز صوت بهذه اللغة. ينتقل الضوء بين الأجزاء بسرعة القراءة.',
  look: 'حجم النص والتباعد', size: 'حجم النص', sizes: ['عادي', 'أكبر', 'كبير', 'الأكبر'], spacing: 'التباعد', spacings: ['عادي', 'أوسع', 'الأوسع'],
  joined: 'تبقى الحروف العربية متصلة، وتتباعد الكلمات والأسطر فقط.',
};
const ru: ReadTexts = {
  listen: 'Прочитать вслух', goOn: 'Читать дальше',
  player: 'Чтение вслух', play: 'Читать', pause: 'Пауза', prev: 'На часть назад', next: 'К следующей части', speed: 'Скорость чтения', close: 'Закончить чтение',
  part: (i, n) => `${i} из ${n}`, tap: 'Нажмите на любую часть, чтобы её услышать.', done: 'Это был весь текст.', noVoice: 'На этом устройстве нет голоса для этого языка. Подсветка движется в темпе чтения.',
  look: 'Размер текста и интервалы', size: 'Размер текста', sizes: ['Обычный', 'Больше', 'Крупный', 'Самый крупный'], spacing: 'Интервалы', spacings: ['Обычные', 'Шире', 'Ещё шире'],
  joined: 'Арабские буквы остаются соединёнными, раздвигаются только слова и строки.',
};

export const READ_TEXTS: Record<Locale, ReadTexts> = { en, he, ar, ru };
