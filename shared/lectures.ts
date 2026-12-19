import { z } from 'zod';
import { QuizSchema } from './learn.js';
import { compilePlot } from './math/plot.js';

export const LECTURE_LANGUAGES = ['auto', 'en', 'he', 'ar', 'ru'] as const;
export type LectureLanguage = (typeof LECTURE_LANGUAGES)[number];

export const LECTURE_SOURCES = ['record', 'upload', 'text', 'pdf', 'image', 'youtube', 'document'] as const;
export type LectureSource = (typeof LECTURE_SOURCES)[number];

/**
 * Audio is sent in pieces of about a minute. Each piece ends at the quietest
 * moment between 50 and 70 seconds so words are not cut in half.
 * 16 kHz mono 16-bit WAV ≈ 1.9 MB per minute; 70 s ≈ 3.0 MB as base64.
 */
export const CHUNK_SECONDS = 60;
export const MIN_CHUNK_SECONDS = 50;
export const MAX_CHUNK_SECONDS = 70;
/** Bytes of 16 kHz mono 16-bit audio per minute, used for storage checks. */
export const BYTES_PER_MINUTE = 16_000 * 2 * 60;
export const MAX_AUDIO_BASE64 = 3_400_000;
export const MAX_TRANSCRIPT_CHARS = 300_000;
export const MAX_SLIDES_CHARS = 60_000;

export const TranscribeInputSchema = z.object({
  audio: z.string().min(100).max(MAX_AUDIO_BASE64).regex(/^[A-Za-z0-9+/]+=*$/, 'Expected base64 WAV audio'),
  language: z.enum(LECTURE_LANGUAGES).default('auto'),
  topic: z.string().max(200).optional(),
});
export const TranscriptPieceSchema = z.object({
  text: z.string().max(40_000),
  /** Paragraphs with their start (seconds into this piece), when the transcriber gives times. */
  segments: z.array(z.object({ start: z.number().min(0).max(600), text: z.string().max(20_000) })).max(60).optional(),
});

/**
 * Join speech-to-text sentences into paragraphs of at least `minSec` seconds,
 * ending at a sentence end where possible, so the transcript reads well with
 * a time on each paragraph.
 */
export const groupSegments = (parts: { start: number; end?: number; text: string }[], minSec = 15, maxSec = 40): { start: number; text: string }[] => {
  const out: { start: number; text: string }[] = [];
  let cur: { start: number; text: string } | null = null;
  for (const p of parts) {
    const text = p.text.trim();
    if (!text) continue;
    if (!cur) { cur = { start: p.start, text }; continue; }
    const len = p.start - cur.start;
    const sentenceEnded = /[.!?…:]["”’)]?$/.test(cur.text);
    if ((len >= minSec && sentenceEnded) || len >= maxSec) { out.push(cur); cur = { start: p.start, text }; }
    else cur.text += ` ${text}`;
  }
  if (cur) out.push(cur);
  return out.map((s) => ({ start: Math.round(s.start * 10) / 10, text: s.text }));
};

export const LectureTextInputSchema = z.object({
  transcript: z.string().min(20).max(MAX_TRANSCRIPT_CHARS),
  slides: z.string().max(MAX_SLIDES_CHARS).optional(),
  title: z.string().max(200).optional(),
});

/** How notes are written: a quick overview, full notes, or focused on the exam. */
export const SUMMARY_MODES = ['short', 'detailed', 'exam'] as const;
export type SummaryMode = (typeof SUMMARY_MODES)[number];

export const NotesInputSchema = LectureTextInputSchema.extend({
  mode: z.enum(SUMMARY_MODES).default('detailed'),
});

/**
 * A picture for one notes section, drawn by the app: a flow of steps, a small
 * table, or a graph of y = fn(x). One flat shape; fields a kind doesn't use stay empty.
 */
export const NoteVisualSchema = z.object({
  kind: z.enum(['flow', 'table', 'graph']),
  title: z.string().max(160),
  /** flow: the steps in order. */
  items: z.array(z.string().max(200)).max(6),
  /** table: the header row first, then up to 6 rows of the same width (2–4 cells). */
  rows: z.array(z.array(z.string().max(200)).max(4)).max(7),
  /** graph: y as a function of x in plain math, e.g. "x^2 - 2*x". */
  fn: z.string().max(200),
  xMin: z.number().min(-1000).max(1000),
  xMax: z.number().min(-1000).max(1000),
});
export type NoteVisual = z.infer<typeof NoteVisualSchema>;

/** Keep a visual only if it can be drawn; otherwise the section goes without one. */
export const sanitizeNoteVisual = (v: NoteVisual | undefined): NoteVisual | undefined => {
  if (!v) return undefined;
  const items = v.items.map((i) => i.trim()).filter(Boolean);
  if (v.kind === 'flow') return items.length >= 2 ? { ...v, items } : undefined;
  if (v.kind === 'table') {
    const width = v.rows[0]?.length ?? 0;
    const rows = v.rows.filter((r) => r.length === width && r.some((c) => c.trim()));
    return width >= 2 && rows.length >= 2 ? { ...v, rows } : undefined;
  }
  return compilePlot(v.fn) && v.xMax > v.xMin ? v : undefined;
};

export const NotesSchema = z.object({
  title: z.string().min(1).max(200),
  summary: z.string().min(1).max(3000),
  sections: z.array(z.object({
    heading: z.string().max(200),
    points: z.array(z.string().max(1500)).min(1).max(15),
    /** Only where a picture explains better than words; most sections have none. */
    visual: NoteVisualSchema.optional(),
  })).min(1).max(20),
  keyTerms: z.array(z.object({ term: z.string().max(200), definition: z.string().max(1000) })).max(30),
  /** Homework, deadlines and exam hints the lecturer mentioned. */
  reminders: z.array(z.string().max(500)).max(15),
  /** Exam prep only: likely exam questions with short model answers. */
  practice: z.array(z.object({ question: z.string().min(1).max(1000), answer: z.string().min(1).max(2000) })).max(10).optional(),
  /** Exam prep only: mistakes and traps students often fall into on this material. */
  mistakes: z.array(z.string().max(600)).max(10).optional(),
  /** Which style these notes were written in (set by the server, not the model). */
  mode: z.enum(SUMMARY_MODES).optional(),
  /** Learn topics this lecture covers (ids from the curriculum, checked by the server). */
  topics: z.array(z.string().max(80)).max(6).optional(),
});
export type Notes = z.infer<typeof NotesSchema>;

export const FlashcardsSchema = z.object({
  cards: z.array(z.object({ front: z.string().min(1).max(500), back: z.string().min(1).max(1500) })).min(1).max(40),
});
export type Flashcards = z.infer<typeof FlashcardsSchema>;

export const LectureQuizInputSchema = LectureTextInputSchema.extend({
  count: z.number().int().min(3).max(10).default(6),
});
export const FlashcardsInputSchema = LectureTextInputSchema.extend({
  count: z.number().int().min(5).max(30).default(15),
});

export const SlidesInputSchema = z.object({
  name: z.string().max(200),
  dataUrl: z.string().max(3_000_000).regex(/^data:application\/pdf;base64,/),
});
export const SlidesTextSchema = z.object({ text: z.string().max(MAX_SLIDES_CHARS) });

/** A photo (whiteboard, handwriting, textbook) or a scanned PDF page, read by a vision model. */
export const MAX_IMAGE_DATA_URL = 2_800_000;
export const ImageTextInputSchema = z.object({
  image: z.string().max(MAX_IMAGE_DATA_URL).regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/, 'Expected a JPEG, PNG or WebP image'),
  kind: z.enum(['photo', 'page']).default('photo'),
  language: z.enum(LECTURE_LANGUAGES).default('auto'),
});
/** Most pages a PDF note can use, and most photos. */
export const MAX_PDF_PAGES = 150;
export const MAX_PHOTOS = 10;

/** A transcript piece with its start time in seconds. */
export const SegmentSchema = z.object({ start: z.number().min(0), text: z.string() });
export type Segment = z.infer<typeof SegmentSchema>;

export { QuizSchema };

/** The emoji at the start of a title, if any ("🧬 Cell division" → "🧬"). */
export const leadingEmoji = (title: string): string | null => {
  const m = title.trim().match(/^(\p{Extended_Pictographic}(?:️|‍\p{Extended_Pictographic}|\p{Emoji_Modifier})*)/u);
  return m ? m[1] : null;
};

/**
 * A lecture title with the notes' emoji in front, when the title has none yet
 * (e.g. "Calculus — 20 Nov" from the class schedule + "🧮" → "🧮 Calculus — 20 Nov").
 */
export const withEmoji = (title: string, notesTitle: string): string => {
  const emoji = leadingEmoji(notesTitle);
  return !title.trim() || !emoji || leadingEmoji(title) ? title : `${emoji} ${title.trim()}`.slice(0, 200);
};
