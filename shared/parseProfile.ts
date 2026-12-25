import { GRADES } from './grades.js';
import { LOCALES } from './locales.js';
import { LECTURE_LANGUAGES, STUDY_GOALS, SUMMARY_MODES } from './limits.js';
import type { Profile } from './profile.js';

/**
 * A profile row as the app uses it, or null when it isn't one. The same rules as
 * ProfileSchema (tests/unit/profileRepo.test.ts compares them), written out so
 * the app's first download doesn't need the whole validation library.
 */
export const parseProfile = (data: unknown): Profile | null => {
  if (!data || typeof data !== 'object') return null;
  const d = data as Record<string, unknown>;
  const name = typeof d.display_name === 'string' ? d.display_name.trim() : '';
  const oneOf = (list: readonly unknown[], v: unknown) => list.includes(v);
  const optional = (list: readonly unknown[], v: unknown) => v === undefined || v === null || oneOf(list, v);
  if (typeof d.id !== 'string' || !name || name.length > 60 || !oneOf(GRADES, d.grade) || !oneOf(LOCALES, d.locale)) return null;
  if (d.onboarded !== undefined && typeof d.onboarded !== 'boolean') return null;
  if (!(d.tutor_style === undefined || d.tutor_style === null || (typeof d.tutor_style === 'string' && d.tutor_style.length <= 500))) return null;
  if (!optional(SUMMARY_MODES, d.summary_mode) || !optional(STUDY_GOALS, d.study_goal)
    || !optional(LECTURE_LANGUAGES, d.lecture_language) || !optional(LOCALES, d.notes_language)) return null;
  const out: Record<string, unknown> = { id: d.id, display_name: name, grade: d.grade, locale: d.locale, onboarded: d.onboarded ?? false };
  for (const k of ['tutor_style', 'summary_mode', 'study_goal', 'lecture_language', 'notes_language']) if (d[k] !== undefined) out[k] = d[k];
  return out as Profile;
};
