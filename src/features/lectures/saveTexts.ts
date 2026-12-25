import type { Locale } from '@shared/locales';

/** When a change to a lecture was refused: it is on the screen, but it would be gone after closing the page. */
export const SAVE_TEXTS: Record<Locale, { failed: string; again: string }> = {
  en: { failed: 'Your last change isn’t saved yet. Keep this page open and try again.', again: 'Save again' },
  he: { failed: 'השינוי האחרון עוד לא נשמר. השאירו את הדף פתוח ונסו שוב.', again: 'לשמור שוב' },
  ar: { failed: 'لم يُحفظ آخر تغيير بعد. أبقِ هذه الصفحة مفتوحة وحاول مرة أخرى.', again: 'احفظ مرة أخرى' },
  ru: { failed: 'Последнее изменение пока не сохранено. Не закрывайте страницу и попробуйте ещё раз.', again: 'Сохранить ещё раз' },
};
