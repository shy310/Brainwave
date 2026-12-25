// Lists, limits and small helpers shared by the app and the server, without the
// validation library: the app's first download needs these, not the schemas.
// Each schema file re-exports its own part, so either import path works.
import type { Locale } from './locales.js';

// ── Lectures ──────────────────────────────────────────────────────────────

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

/** How notes are written: a quick overview, full notes, or focused on the exam. */
export const SUMMARY_MODES = ['short', 'detailed', 'exam'] as const;
export type SummaryMode = (typeof SUMMARY_MODES)[number];

/** A photo (whiteboard, handwriting, textbook) or a scanned PDF page, read by a vision model. */
export const MAX_IMAGE_DATA_URL = 2_800_000;

/** Most pages a PDF note can use, and most photos. */
export const MAX_PDF_PAGES = 150;
export const MAX_PHOTOS = 10;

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

// ── Learn and the tutor ───────────────────────────────────────────────────

export const DIFFICULTIES = ['easier', 'normal', 'harder'] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

export const TUTOR_MODES = ['tutor', 'explain', 'custom'] as const;
export type TutorMode = (typeof TUTOR_MODES)[number];

/** ~3 MB of base64 — keeps requests under the server's 4 MB body limit. */
export const MAX_ATTACHMENT_CHARS = 3_000_000;

/** Text read from a big PDF in the browser, sent instead of the file. */
export const MAX_ATTACHMENT_TEXT = 150_000;
/** Pictures of the first pages of a big scanned PDF. */
export const MAX_ATTACHMENT_PAGES = 3;
export const MAX_ATTACHMENT_PAGE_CHARS = 900_000;

// ── Videos and podcasts ───────────────────────────────────────────────────

export const LENGTHS = ['short', 'long'] as const;
export type MediaLength = (typeof LENGTHS)[number];

export const PODCAST_LENGTHS = ['quick', 'short', 'long'] as const;
export type PodcastLength = (typeof PODCAST_LENGTHS)[number];
/** What kind of episode: friends talking, two sides, a true story, or practice for an exam. */
export const PODCAST_STYLES = ['chat', 'debate', 'story', 'exam'] as const;
export type PodcastStyle = (typeof PODCAST_STYLES)[number];

export const MEDIA_KINDS = ['video', 'podcast'] as const;
export type MediaKind = (typeof MEDIA_KINDS)[number];

// ── Natural voices ────────────────────────────────────────────────────────

/** Natural voices offered through the server (Microsoft Azure neural voices). */
export const CLOUD_VOICES = [
  'en-US-AvaNeural', 'en-US-AndrewNeural', 'he-IL-HilaNeural', 'he-IL-AvriNeural',
  'ar-SA-ZariyahNeural', 'ar-SA-HamedNeural', 'ru-RU-SvetlanaNeural', 'ru-RU-DmitryNeural',
] as const;
export type CloudVoice = (typeof CLOUD_VOICES)[number];

/** [narrator / first host, second host] for each language. */
export const VOICE_PAIRS: Record<Locale, [CloudVoice, CloudVoice]> = {
  en: ['en-US-AvaNeural', 'en-US-AndrewNeural'],
  he: ['he-IL-HilaNeural', 'he-IL-AvriNeural'],
  ar: ['ar-SA-ZariyahNeural', 'ar-SA-HamedNeural'],
  ru: ['ru-RU-SvetlanaNeural', 'ru-RU-DmitryNeural'],
};

export const MAX_TTS_CHARS = 1500;

// ── Cheat sheets ──────────────────────────────────────────────────────────

export const CHEAT_FORMATS = ['bullets', 'columns', 'tables'] as const;
export type CheatFormat = (typeof CHEAT_FORMATS)[number];

// ── Grading ───────────────────────────────────────────────────────────────

/** About 2,500 words: a long school essay, or a short one at university. */
export const MAX_GRADED_ANSWER = 16_000;

// ── Profile ───────────────────────────────────────────────────────────────

export const STUDY_GOALS = ['understand', 'exams', 'quick'] as const;
export type StudyGoal = (typeof STUDY_GOALS)[number];

/** The notes style that suits a goal. */
export const summaryModeForGoal = (goal: StudyGoal): SummaryMode =>
  goal === 'exams' ? 'exam' : goal === 'quick' ? 'short' : 'detailed';

/** Things the student likes, which an example may come from. */
export const MAX_LIKES = 3;
export const LIKE_LENGTH = 40;
