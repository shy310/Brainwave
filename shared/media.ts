import { formulasInWords } from './say.js';
import { z } from 'zod';
import { plain } from './plain.js';
import { LOCALES } from './locales.js';
import { LikesSchema } from './profile.js';
import { LENGTHS } from './limits.js';
export { LENGTHS, MEDIA_KINDS, type MediaLength, type MediaKind } from './limits.js';

// (The video lesson format has its own file: videoLesson.ts.)

/** What the student wants out of a lecture or a topic, instead of all of it. */
export const MediaFocusSchema = z.object({
  /** Headings from the lecture's notes. */
  parts: z.array(z.string().max(200)).max(20).default([]),
  /** Quiz questions they got wrong, with the right answer. */
  wrong: z.array(z.object({ question: z.string().max(400), answer: z.string().max(300) })).max(6).default([]),
  /** In their own words. */
  wish: z.string().max(300).default(''),
});
export type MediaFocus = z.infer<typeof MediaFocusSchema>;

/** What a video or podcast is about: a curriculum topic, a lecture, or a free request. */
export const MediaSourceSchema = z.object({
  topicId: z.string().max(60).optional(),
  lecture: z.object({ title: z.string().max(200), text: z.string().min(20).max(80_000) }).optional(),
  prompt: z.string().min(3).max(500).optional(),
  focus: MediaFocusSchema.optional(),
}).refine((s) => [s.topicId, s.lecture, s.prompt].filter(Boolean).length === 1, 'Give exactly one of topicId, lecture or prompt');
export type MediaSource = z.infer<typeof MediaSourceSchema>;

export const VideoInputSchema = z.object({ source: MediaSourceSchema, length: z.enum(LENGTHS).default('short'), likes: LikesSchema });

// ── Saved media (videos now, podcasts next) ────────────────────────────────

/** Where a saved video/podcast came from, for display and links. */
export interface MediaOrigin { type: 'topic' | 'lecture' | 'prompt'; ref?: string; label: string }

/** Spoken text must not contain Markdown or LaTeX symbols (but a price keeps its "$"). */
export const cleanSpoken = (s: string) =>
  plain(formulasInWords(s)).replace(/\*\*|__|`|#+\s/g, '').replace(/\\[a-zA-Z]+/g, '').replace(/\s+/g, ' ').trim();

// ── Raise your hand ────────────────────────────────────────────────────────
// A listener pauses the podcast and asks a question; the two hosts answer it
// in a few spoken lines, then the episode carries on.

export const PodcastAnswerInputSchema = z.object({
  title: z.string().max(200),
  hosts: z.array(z.object({ name: z.string().max(40), role: z.string().max(80) })).length(2),
  /** The language the episode is in. */
  locale: z.enum(LOCALES),
  /** The whole script, and the last few lines before the pause. */
  script: z.string().max(80_000),
  focus: z.string().max(3000),
  question: z.string().min(1).max(600),
  /** The listener's first name, so the hosts can greet them. */
  listener: z.string().max(40).optional(),
  /** Earlier questions and answers in this episode, for follow-ups. */
  earlier: z.array(z.object({ question: z.string().max(600), answer: z.string().max(3000) })).max(5).default([]),
});
export type PodcastAnswerInput = z.input<typeof PodcastAnswerInputSchema>;

export const PodcastAnswerSchema = z.object({
  lines: z.array(z.object({ speaker: z.number().int().min(0).max(1), text: z.string().min(1).max(600) })).min(1).max(6),
});
export type PodcastAnswer = z.infer<typeof PodcastAnswerSchema>;
