import type { Locale } from '@shared/locales';

/** Before the summary of a lesson the student says the main ideas first. `ask` is spoken by the teacher, `young` to a child in K to 3. */
export const SAY_FIRST_TEXTS: Record<Locale, { ask: string; young: string; show: string }> = {
  en: { ask: 'Before we sum up: what were the main ideas? Say them first, out loud or in your head.', young: 'What did you find out? Tell somebody, or tell me.', show: 'Show the main ideas' },
  he: { ask: 'לפני שמסכמים: מה היו הרעיונות המרכזיים? נסו להגיד אותם קודם, בקול או בלב.', young: 'מה גיליתם? ספרו למישהו, או לי.', show: 'להראות את הרעיונות המרכזיים' },
  ar: { ask: 'قبل أن نلخّص: ما الأفكار الرئيسية؟ قلها أنت أولًا، بصوت عالٍ أو في نفسك.', young: 'ماذا اكتشفت؟ احكِ لأحد، أو احكِ لي.', show: 'اعرض الأفكار الرئيسية' },
  ru: { ask: 'Прежде чем подвести итог: какие мысли были главными? Сначала назовите их сами, вслух или про себя.', young: 'Что было самым интересным? Расскажи кому-нибудь или мне.', show: 'Показать главное' },
};
