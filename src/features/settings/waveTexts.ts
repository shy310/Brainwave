import type { Locale } from '@shared/locales';
import type { Feeling, WaveMode } from '@/wave/bus';

export const WAVE_TEXTS: Record<Locale, { how: string; modes: Record<WaveMode, string>; hints: Record<WaveMode, string>; feel: string; feelings: Record<Feeling, string> }> = {
  en: {
    how: 'How much Wave does', modes: { lively: 'Lively', calm: 'Calm', off: 'Off' },
    hints: { lively: 'He comes, helps and leaves again.', calm: 'He changes how he looks, but doesn’t move around.', off: 'He stays away. Everything else works the same.' },
    feel: 'Show me Wave…', feelings: { happy: 'Happy', curious: 'Curious', thinking: 'Thinking', surprised: 'Surprised', proud: 'Proud', worried: 'Worried', sleepy: 'Sleepy', cheeky: 'Cheeky' },
  },
  he: {
    how: 'כמה Wave עושה', modes: { lively: 'מלא חיים', calm: 'רגוע', off: 'כבוי' },
    hints: { lively: 'הוא מגיע, עוזר והולך.', calm: 'הוא משנה הבעה, אבל לא זז ממקום למקום.', off: 'הוא לא מופיע. כל השאר עובד אותו דבר.' },
    feel: 'הראו לי את Wave…', feelings: { happy: 'שמח', curious: 'סקרן', thinking: 'חושב', surprised: 'מופתע', proud: 'גאה', worried: 'מודאג', sleepy: 'ישנוני', cheeky: 'שובב' },
  },
  ar: {
    how: 'كم يتحرك Wave', modes: { lively: 'مليء بالحياة', calm: 'هادئ', off: 'متوقف' },
    hints: { lively: 'يأتي ويساعد ثم يذهب.', calm: 'تتغير ملامحه، لكنه لا يتنقل.', off: 'لا يظهر. وكل شيء آخر يعمل كما هو.' },
    feel: 'أرني Wave وهو…', feelings: { happy: 'سعيد', curious: 'فضولي', thinking: 'يفكر', surprised: 'متفاجئ', proud: 'فخور', worried: 'قلق', sleepy: 'نعسان', cheeky: 'مشاكس' },
  },
  ru: {
    how: 'Насколько активен Wave', modes: { lively: 'Живой', calm: 'Спокойный', off: 'Выключен' },
    hints: { lively: 'Он приходит, помогает и уходит.', calm: 'Он меняет выражение, но не двигается по экрану.', off: 'Он не появляется. Всё остальное работает как раньше.' },
    feel: 'Покажи, какой Wave, когда он…', feelings: { happy: 'радуется', curious: 'любопытствует', thinking: 'думает', surprised: 'удивляется', proud: 'гордится', worried: 'волнуется', sleepy: 'хочет спать', cheeky: 'шалит' },
  },
};
