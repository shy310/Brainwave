import { z } from 'zod';
import { LikesSchema } from './profile.js';
import { EssayPlanSchema, ProgramSchema, WorkspaceSchema } from './workspace.js';
import { TUTOR_MODES, MAX_ATTACHMENT_CHARS, MAX_ATTACHMENT_TEXT, MAX_ATTACHMENT_PAGES, MAX_ATTACHMENT_PAGE_CHARS } from './limits.js';
export { DIFFICULTIES, TUTOR_MODES, MAX_ATTACHMENT_CHARS, MAX_ATTACHMENT_TEXT, MAX_ATTACHMENT_PAGES, MAX_ATTACHMENT_PAGE_CHARS, type Difficulty, type TutorMode } from './limits.js';

// ── Questions ──────────────────────────────────────────────────────────────
// One flat shape for every question so the AI's structured output stays simple:
//  - kind "choice": `options` + `correctIndex`
//  - kind "input":  typed answer in `answer`, alternatives in `accepted`
//  - kind "open":   a written answer of a few sentences, graded by the AI
//                   against the model answer in `answer`
// `check` is an optional plain-arithmetic expression for the right answer; the
// server evaluates it to verify (and fix) what the AI marked as correct.

export const QuestionSchema = z.object({
  kind: z.enum(['choice', 'input', 'open']),
  prompt: z.string().min(3).max(1200),
  options: z.array(z.string().max(300)).max(6),
  correctIndex: z.number().int().min(-1).max(5),
  answer: z.string().max(300),
  accepted: z.array(z.string().max(300)).max(6),
  check: z.string().max(200),
  hint: z.string().max(600),
  /** Further hints, each giving a little more away (shown one at a time after `hint`). */
  moreHints: z.array(z.string().max(600)).max(2).optional(),
  explanation: z.string().min(1).max(2000),
  /** Choice questions: for each option, the thinking that leads there and what is wrong with it ("" for the right one). */
  whyNot: z.array(z.string().max(400)).max(6).optional(),
});
export type Question = z.infer<typeof QuestionSchema> & { /** A question from a lecture: the lecture's own words that hold the answer. */ from?: string };
/** Only the quiz of a lecture asks for its words. */
export const LectureQuizSchema = z.object({ questions: z.array(QuestionSchema.extend({ from: z.string().max(400).optional().catch(undefined) })).min(1).max(12) });

export const QuizSchema = z.object({ questions: z.array(QuestionSchema).min(1).max(12) });
export interface Quiz { questions: Question[] }

// ── Lessons ────────────────────────────────────────────────────────────────

export const LessonSchema = z.object({
  title: z.string().min(1).max(160),
  hook: z.string().min(1).max(600),
  sections: z.array(z.object({ heading: z.string().max(160), body: z.string().min(1).max(4000) })).min(1).max(6),
  example: z.object({
    problem: z.string().max(1200),
    steps: z.array(z.string().max(1200)).max(8),
    answer: z.string().max(600),
  }),
  keyPoints: z.array(z.string().max(400)).min(1).max(6),
  checkpoint: QuestionSchema,
});
export type Lesson = z.infer<typeof LessonSchema>;

// ── Worked solutions & grading ─────────────────────────────────────────────

export const StepsSchema = z.object({
  steps: z.array(z.object({ title: z.string().max(200), body: z.string().min(1).max(2000) })).min(1).max(10),
  answer: z.string().max(600),
});
export type Steps = z.infer<typeof StepsSchema>;

export const GradeSchema = z.object({ correct: z.boolean(), feedback: z.string().min(1).max(800) });
export type GradeResult = z.infer<typeof GradeSchema>;

// ── Tutor ──────────────────────────────────────────────────────────────────

export const AttachmentSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('image'),
    name: z.string().max(200),
    dataUrl: z.string().max(MAX_ATTACHMENT_CHARS).regex(/^data:image\/(png|jpeg|webp|gif);base64,/),
  }),
  z.object({
    kind: z.literal('pdf'),
    name: z.string().max(200),
    dataUrl: z.string().max(MAX_ATTACHMENT_CHARS).regex(/^data:application\/pdf;base64,/),
  }),
  z.object({
    kind: z.literal('pdfText'),
    name: z.string().max(200),
    text: z.string().max(MAX_ATTACHMENT_TEXT),
    pages: z.array(z.string().max(MAX_ATTACHMENT_PAGE_CHARS).regex(/^data:image\/jpeg;base64,/)).max(MAX_ATTACHMENT_PAGES).default([]),
  }),
]);
export type Attachment = z.infer<typeof AttachmentSchema>;

export const ChatTurnSchema = z.object({
  role: z.enum(['user', 'assistant']),
  content: z.string().max(8000),
});
export type ChatTurn = z.infer<typeof ChatTurnSchema>;

export const TutorInputSchema = z.object({
  messages: z.array(ChatTurnSchema).min(1).max(40),
  mode: z.enum(TUTOR_MODES).default('tutor'),
  /** Talk mode: the answer is read aloud, so short, spoken sentences only. */
  spoken: z.boolean().optional(),
  custom: z.string().max(500).optional(),
  likes: LikesSchema,
  topicId: z.string().max(60).optional(),
  /** Topics the student is struggling with (from their progress). */
  weakTopicIds: z.array(z.string().max(60)).max(5).optional(),
  /** Questions they answered wrong lately, so the tutor knows what is still shaky. */
  misses: z.array(z.string().max(300)).max(5).optional(),
  /** Their working in the maths workspace, already checked by code. */
  workspace: WorkspaceSchema.optional(),
  /** A Python program they step through, with the values it really has. */
  program: ProgramSchema.optional(),
  /** The plan of an essay they are working on. */
  essay: EssayPlanSchema.optional(),
  /** The question on screen that they haven't answered yet. */
  exercise: z.object({
    question: z.string().max(1200), options: z.array(z.string().max(300)).max(6).optional(), answer: z.string().max(300),
    explanation: z.string().max(2000), hints: z.array(z.string().max(600)).max(3),
  }).optional(),
  attachment: AttachmentSchema.optional(),
  /** How many turns ago the file was sent (0: with the newest message). */
  attachmentBack: z.number().int().min(0).max(19).optional(),
  /** Ground the tutor in a lecture the student recorded or uploaded. */
  lecture: z.object({ title: z.string().max(200), text: z.string().max(200_000) }).optional(),
  /** A video lesson or podcast the student paused, and the moment they paused at. */
  material: z.object({
    kind: z.enum(['video', 'podcast']),
    title: z.string().max(200),
    text: z.string().max(80_000),
    focus: z.string().max(3000),
  }).optional(),
});
export type TutorInput = z.input<typeof TutorInputSchema>;
