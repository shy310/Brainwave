import type { Locale } from '@shared/locales';

export interface TryTexts {
  title: string; body: string; jump: string;
  kinds: { video: string; podcast: string; game: string }; young: string;
  /** The same titles as the lessons and episodes themselves (tests/unit/visitor.test.ts). */
  pill: string; night: string; pump: string;
  all: string;
  /** Under something that was tried. */
  next: string; nextBody: string;
}

export const TRY_TEXTS: Record<Locale, TryTexts> = {
  en: {
    title: 'Try something now', body: 'These open right away. No account, nothing to install.', jump: 'Try something first',
    kinds: { video: 'Video lesson', podcast: 'Podcast', game: 'Game' }, young: 'For young children',
    pill: 'Why did the medicine stop working?', night: 'Where does the Sun go at night?', pump: 'The street where the brewers stayed healthy',
    all: 'All games you can play now', next: 'Now with your own class', nextBody: 'With an account, BrainWave makes lessons, podcasts and quizzes from your recordings, documents and links, and remembers how far you are. Free, with no subscriptions.',
  },
  he: {
    title: 'אפשר לנסות כבר עכשיו', body: 'הכול נפתח מיד. בלי חשבון ובלי להתקין כלום.', jump: 'קודם לנסות משהו',
    kinds: { video: 'שיעור וידאו', podcast: 'פודקאסט', game: 'משחק' }, young: 'לילדים קטנים',
    pill: 'למה התרופה הפסיקה לעזור?', night: 'לאן השמש הולכת בלילה?', pump: 'הרחוב שבו עובדי המבשלה נשארו בריאים',
    all: 'כל המשחקים שאפשר לשחק עכשיו', next: 'ועכשיו עם השיעורים שלכם', nextBody: 'עם חשבון, BrainWave מכין שיעורים, פודקאסטים ובחנים מההקלטות, המסמכים והקישורים שלכם, וזוכר איפה עצרתם. בחינם, בלי מנויים.',
  },
  ar: {
    title: 'جرّب شيئًا الآن', body: 'كل هذا يُفتح فورًا. بلا حساب وبلا تثبيت.', jump: 'جرّب شيئًا أولًا',
    kinds: { video: 'درس فيديو', podcast: 'بودكاست', game: 'لعبة' }, young: 'للأطفال الصغار',
    pill: 'لماذا لم يعد الدواء ينفع؟', night: 'أين تذهب الشمس في الليل؟', pump: 'الشارع الذي لم يمرض عمّال مصنعه',
    all: 'كل الألعاب المتاحة الآن', next: 'والآن مع دروسك أنت', nextBody: 'مع حساب، يصنع BrainWave دروسًا وبودكاست واختبارات من تسجيلاتك ومستنداتك وروابطك، ويتذكّر أين توقّفت. مجاني، بلا اشتراكات.',
  },
  ru: {
    title: 'Попробуйте прямо сейчас', body: 'Всё открывается сразу. Без аккаунта и без установки.', jump: 'Сначала попробовать',
    kinds: { video: 'Видеоурок', podcast: 'Подкаст', game: 'Игра' }, young: 'Для маленьких',
    pill: 'Почему лекарство перестало помогать?', night: 'Куда Солнце уходит ночью?', pump: 'Улица, где пивовары не болели',
    all: 'Все игры, доступные сейчас', next: 'А теперь — по вашим занятиям', nextBody: 'С аккаунтом BrainWave сделает уроки, подкасты и тесты из ваших записей, документов и ссылок и запомнит, где вы остановились. Бесплатно, без подписок.',
  },
};
