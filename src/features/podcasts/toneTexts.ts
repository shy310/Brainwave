// How a host says a line, for those who read along without sound. The words fit a man and a woman.
import type { Locale } from '@shared/locales';
import type { Tone } from '@shared/tone';

export const TONE_TEXTS: Record<Locale, Record<Exclude<Tone, ''>, string>> = {
  en: { laugh: 'laughing', doubt: 'doubtful', surprise: 'surprised', unsure: 'hesitating', tease: 'teasing', excited: 'excited', sigh: 'sighing' },
  he: { laugh: 'בצחוק', doubt: 'בספקנות', surprise: 'בהפתעה', unsure: 'בהיסוס', tease: 'בקריצה', excited: 'בהתלהבות', sigh: 'באנחה' },
  ar: { laugh: 'بضحك', doubt: 'بشكّ', surprise: 'بدهشة', unsure: 'بتردّد', tease: 'بمزاح', excited: 'بحماس', sigh: 'بتنهيدة' },
  ru: { laugh: 'со смехом', doubt: 'с сомнением', surprise: 'с удивлением', unsure: 'неуверенно', tease: 'с усмешкой', excited: 'с жаром', sigh: 'со вздохом' },
};
