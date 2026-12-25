import type { Locale } from '@shared/locales';

/** Texts for "what do you like?", where Wave may take an example from. */
export const LIKES_TEXTS: Record<Locale, { title: string; short: string; placeholder: string; add: string; remove: (what: string) => string; hint: string; none: string; full: string; kept: string }> = {
  en: {
    title: 'Examples from your world', short: 'What you like', placeholder: 'Football, baking, Minecraft…', add: 'Add', remove: (what) => `Remove: ${what}`,
    hint: 'Up to three things you like. Wave takes an example from one of them, but only where it really fits.', none: 'Off', full: 'That’s three. Remove one to add another.', kept: 'Saved only on this device; the AI sees them when it writes for you.',
  },
  he: {
    title: 'דוגמאות מהעולם שלכם', short: 'מה אתם אוהבים', placeholder: 'כדורגל, אפייה, מיינקראפט…', add: 'הוספה', remove: (what) => `הסרה: ${what}`,
    hint: 'עד שלושה דברים שאתם אוהבים. Wave לוקח דוגמה מאחד מהם, אבל רק איפה שהיא באמת מתאימה.', none: 'כבוי', full: 'יש כבר שלושה. כדי להוסיף, צריך להסיר אחד.', kept: 'נשמר רק במכשיר הזה, וה־AI רואה את זה כשהוא כותב לכם.',
  },
  ar: {
    title: 'أمثلة من عالمك', short: 'ما تحبه', placeholder: 'كرة القدم، الخَبز، ماينكرافت…', add: 'إضافة', remove: (what) => `إزالة: ${what}`,
    hint: 'حتى ثلاثة أشياء تحبها. يأخذ Wave مثالًا من أحدها، ولكن فقط حيث يناسب فعلًا.', none: 'متوقف', full: 'هذه ثلاثة. أزل واحدًا لتضيف غيره.', kept: 'تُحفظ على هذا الجهاز فقط، ويراها الذكاء الاصطناعي عندما يكتب لك.',
  },
  ru: {
    title: 'Примеры из вашего мира', short: 'Что вам нравится', placeholder: 'Футбол, выпечка, Minecraft…', add: 'Добавить', remove: (what) => `Убрать: ${what}`,
    hint: 'До трёх вещей, которые вам нравятся. Wave возьмёт пример из одной из них, но только там, где он правда подходит.', none: 'Выключено', full: 'Уже три. Уберите одну, чтобы добавить другую.', kept: 'Хранится только на этом устройстве; ИИ видит это, когда пишет для вас.',
  },
};
