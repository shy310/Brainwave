import type { Locale } from '@shared/locales';

interface GoOnTexts {
  title: string;
  /** Steps of the day's plan. */
  watch: string; listen: string;
  /** Minutes left; 0 is less than one. */
  left: (min: number) => string;
  watched: string; heard: string;
}
const ru = (n: number, one: string, few: string, many: string) => { const t = n % 100, o = n % 10; return t > 10 && t < 20 ? many : o === 1 ? one : o > 1 && o < 5 ? few : many; };

/** Texts for going on with a video or podcast that was stopped halfway. */
export const GO_ON_TEXTS: Record<Locale, GoOnTexts> = {
  en: { title: 'Go on where you stopped', watch: 'Finish your video', listen: 'Finish your podcast', left: (n) => (n ? `${n} min left` : 'Less than a minute left'), watched: 'Watched', heard: 'Listened to' },
  he: { title: 'להמשיך מאיפה שעצרתם', watch: 'לסיים את הסרטון', listen: 'לסיים את הפודקאסט', left: (n) => (n === 0 ? 'נשארה פחות מדקה' : n === 1 ? 'נשארה דקה' : n === 2 ? 'נשארו שתי דקות' : `נשארו ${n} דקות`), watched: 'נצפה', heard: 'הואזן' },
  ar: { title: 'أكمل من حيث توقفت', watch: 'أكمل الفيديو', listen: 'أكمل البودكاست', left: (n) => (n === 0 ? 'بقي أقل من دقيقة' : n === 1 ? 'بقيت دقيقة' : n === 2 ? 'بقيت دقيقتان' : n % 100 >= 3 && n % 100 <= 10 ? `بقيت ${n} دقائق` : `بقيت ${n} دقيقة`), watched: 'شاهدته', heard: 'استمعت إليه' },
  ru: { title: 'Продолжить с того же места', watch: 'Досмотреть видео', listen: 'Дослушать подкаст', left: (n) => (n ? `${ru(n, 'Осталась', 'Осталось', 'Осталось')} ${n} ${ru(n, 'минута', 'минуты', 'минут')}` : 'Осталось меньше минуты'), watched: 'Просмотрено', heard: 'Прослушано' },
};
export const minutesLeft = (ms: number) => (ms < 45_000 ? 0 : Math.max(1, Math.round(ms / 60_000)));
