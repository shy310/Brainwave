import type { Locale } from '@shared/locales';

/** A debate asks the listener where they stand, before and after. There is no right answer, so nothing here says "correct". */
export interface StandTexts {
  before: string; beforeBody: string; unsure: string;
  now: string; began: string;
  same: string; changed: string; decided: string; open: string;
  /** Above the strongest point for a side. */
  speaks: string; against: string;
}
export const STAND_TEXTS: Record<Locale, StandTexts> = {
  en: {
    before: 'Where do you stand?', beforeBody: 'Pick a side, and the two of them begin. At the end you can change your mind.', unsure: 'I’m not sure yet',
    now: 'And where do you stand now?', began: 'At the start you said:',
    same: 'You’re staying with it. Then you should know the best thing the other side has to say.', changed: 'You changed your mind because of what you heard. That takes some courage.', decided: 'You came without a side and are leaving with one. Here’s what speaks for it, and against.', open: 'You don’t have to decide. It’s enough to know what speaks for each side.',
    speaks: 'This speaks for it', against: 'The other side’s best point',
  },
  he: {
    before: 'ומה דעתכם?', beforeBody: 'בוחרים צד, והם מתחילים. בסוף אפשר לשנות את הדעה.', unsure: 'עוד לא החלטתי',
    now: 'ומה דעתכם עכשיו?', began: 'בהתחלה אמרתם:',
    same: 'נשארתם בדעתכם. אז כדאי להכיר את הדבר הכי חזק שיש לצד השני להגיד.', changed: 'שיניתם את דעתכם בגלל מה ששמעתם. צריך לזה קצת אומץ.', decided: 'הגעתם בלי צד, ועכשיו יש לכם אחד. הנה מה שמדבר בעדו ומה שנגדו.', open: 'לא חייבים להחליט. מספיק לדעת מה מדבר בעד כל צד.',
    speaks: 'מה מדבר בעד', against: 'הנימוק הכי חזק של הצד השני',
  },
  ar: {
    before: 'ما رأيك أنت؟', beforeBody: 'اختر رأيًا فيبدأ الاثنان. وفي النهاية يمكنك أن تغيّره.', unsure: 'لم أقرر بعد',
    now: 'وما رأيك الآن؟', began: 'قلت في البداية:',
    same: 'بقيت على رأيك. إذن من المفيد أن تعرف أقوى ما لدى الرأي الآخر.', changed: 'غيّرت رأيك بسبب ما سمعته. وهذا يحتاج إلى بعض الشجاعة.', decided: 'بدأت بلا رأي، والآن لديك رأي. إليك ما يدعمه وما يعارضه.', open: 'لست مضطرًا إلى أن تقرر. يكفي أن تعرف ما يدعم كل رأي.',
    speaks: 'ما يدعمه', against: 'أقوى حجة للرأي الآخر',
  },
  ru: {
    before: 'А вы как думаете?', beforeBody: 'Выберите сторону, и они начнут. В конце мнение можно изменить.', unsure: 'Пока не знаю',
    now: 'А что вы думаете теперь?', began: 'В начале вы сказали:',
    same: 'Вы остались при своём. Тогда стоит знать самый сильный довод другой стороны.', changed: 'Вы изменили мнение из-за того, что услышали. Для этого нужна смелость.', decided: 'Вы начали без мнения, а теперь оно есть. Вот что говорит за него и что против.', open: 'Решать необязательно. Достаточно знать, что говорит за каждую сторону.',
    speaks: 'Что говорит за это', against: 'Самый сильный довод другой стороны',
  },
};
