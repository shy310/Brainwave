import { dateLocale } from '@shared/locales';
import type { Locale } from '@shared/locales';

/** A day on the calendar ("2027-01-02") is that day everywhere; a moment is the day it was here. */
const toDate = (at: string | number | Date) => new Date(typeof at === 'string' && at.length === 10 ? `${at}T12:00:00` : at);
const midnight = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
const upper = (s: string, locale: Locale) => s.charAt(0).toLocaleUpperCase(locale) + s.slice(1);

/**
 * A day the way people say it: Today, Yesterday, Tomorrow, Tuesday (less than a week away), then 23 Dec, with the year when it is more than half a year away.
 * Every date in the app goes through here, except where somebody compares dates (a syllabus, the calendar) or reads them on paper.
 */
export const sayDay = (at: string | number | Date, locale: Locale, now: Date = new Date()): string => {
  const d = toDate(at), away = Math.round((midnight(d) - midnight(now)) / 864e5), lang = dateLocale(locale);
  if (Math.abs(away) < 2) return upper(new Intl.RelativeTimeFormat(lang, { numeric: 'auto' }).format(away, 'day'), locale);
  if (Math.abs(away) < 7) return upper(d.toLocaleDateString(lang, { weekday: 'long' }), locale);
  return d.toLocaleDateString(lang, { day: 'numeric', month: 'short', ...(Math.abs(away) > 182 && { year: 'numeric' }) });
};

/** The same with the time: "Today, 16:05". */
export const sayTime = (at: number | Date, locale: Locale, now?: Date): string =>
  `${sayDay(at, locale, now)}${locale === 'ar' ? '،' : ','} ${new Date(at).toLocaleTimeString(dateLocale(locale), { hour: 'numeric', minute: '2-digit' })}`;
