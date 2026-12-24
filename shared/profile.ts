import { z } from 'zod';
import { GRADES } from './grades.js';
import { LOCALES } from './locales.js';
import { LECTURE_LANGUAGES, LIKE_LENGTH, MAX_LIKES, STUDY_GOALS, SUMMARY_MODES } from './limits.js';
export { STUDY_GOALS, summaryModeForGoal, type StudyGoal } from './limits.js';

/** What the student likes (kept on their device, sent along with a request). */
export const LikesSchema = z.array(z.string().trim().min(1).max(LIKE_LENGTH)).max(MAX_LIKES).optional();

export const ProfileSchema = z.object({
  id: z.string(),
  display_name: z.string().trim().min(1).max(60),
  grade: z.enum(GRADES),
  locale: z.enum(LOCALES),
  tutor_style: z.string().max(500).nullable().optional(),
  onboarded: z.boolean().default(false),
  /** How lecture notes are written by default. Null until chosen (then 'detailed'). */
  summary_mode: z.enum(SUMMARY_MODES).nullable().optional(),
  /** What the student mainly wants (chosen in onboarding). */
  study_goal: z.enum(STUDY_GOALS).nullable().optional(),
  /** Usual language of their lectures: the default for new recordings. */
  lecture_language: z.enum(LECTURE_LANGUAGES).nullable().optional(),
  /** Language the AI writes notes and study material in. Null: same as the app. */
  notes_language: z.enum(LOCALES).nullable().optional(),
});
export type Profile = z.infer<typeof ProfileSchema>;

export const ProfileUpdateSchema = ProfileSchema.omit({ id: true }).partial();
export type ProfileUpdate = z.infer<typeof ProfileUpdateSchema>;

