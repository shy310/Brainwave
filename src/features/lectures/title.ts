import { dateLocale } from '@shared/locales';
import type { LectureSummary } from './repo';

/** A lecture's name, or "Untitled · 5 Nov". In its own file, so other pages don't download the whole lectures page for it. */
export const lectureTitle = (l: Pick<LectureSummary, 'title' | 'created_at'>, untitled: string, locale: string) =>
  l.title || `${untitled}\u00a0· ${new Date(l.created_at).toLocaleDateString(dateLocale(locale), { day: 'numeric', month: 'short' })}`;
