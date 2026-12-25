import { z } from 'zod';

/** What a student can report, and why. The first reason is the common one: something is wrong. */
export const REPORT_KINDS = ['tutor', 'notes', 'question', 'lesson', 'video', 'podcast', 'group'] as const;
export type ReportKind = (typeof REPORT_KINDS)[number];
export const REPORT_REASONS = ['wrong', 'harmful', 'unclear', 'other'] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];
export const MAX_REPORT_NOTE = 1000;
export const MAX_REPORT_TEXT = 4000;

export const ReportSchema = z.object({
  kind: z.enum(REPORT_KINDS),
  reason: z.enum(REPORT_REASONS),
  note: z.string().trim().max(MAX_REPORT_NOTE).default(''),
  /** The text being reported, as the student saw it. */
  text: z.string().trim().min(1).max(MAX_REPORT_TEXT),
  locale: z.string().max(5).default('en'),
});
export type Report = z.infer<typeof ReportSchema>;
