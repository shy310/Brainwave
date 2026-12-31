import type { Locale } from '@shared/locales';

/** The sheet that comes up with what came of an answer, and the way out of a round. */
export const DOCK_TEXTS: Record<Locale, { name: string; more: string; less: string; why: string; leave: string; leaveAsk: string }> = {
  en: { name: 'About your answer', more: 'Make this bigger', less: 'Make this smaller', why: 'Explain more', leave: 'Stop here', leaveAsk: 'Stop here? What you answered so far is kept.' },
  he: { name: 'על התשובה שלכם', more: 'להגדיל את החלון', less: 'להקטין את החלון', why: 'הסבר נוסף', leave: 'לעצור כאן', leaveAsk: 'לעצור כאן? מה שכבר עניתם נשמר.' },
  ar: { name: 'عن إجابتك', more: 'تكبير هذه النافذة', less: 'تصغير هذه النافذة', why: 'اشرح أكثر', leave: 'توقّف هنا', leaveAsk: 'هل تتوقف هنا؟ ما أجبت عنه حتى الآن محفوظ.' },
  ru: { name: 'О вашем ответе', more: 'Увеличить это окно', less: 'Уменьшить это окно', why: 'Объяснить подробнее', leave: 'Закончить', leaveAsk: 'Закончить здесь? Ваши ответы сохранены.' },
};
