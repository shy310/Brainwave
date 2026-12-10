import { z } from 'zod';
import { compilePlot } from './math/plot.js';
import { LOCALES } from './locales.js';

// ── Video lessons ──────────────────────────────────────────────────────────
// A video is a list of animated scenes. Every scene has narration (spoken and
// shown as captions) plus one visual. One flat shape keeps the AI's output simple.

export const SCENE_KINDS = ['title', 'bullets', 'equation', 'steps', 'graph', 'flow', 'diagram', 'summary'] as const;
export type SceneKind = (typeof SCENE_KINDS)[number];

/** diagram: an arrow from one labelled box (by index into items) to another, with an optional label. */
export const DiagramEdgeSchema = z.object({
  from: z.number().int().min(0).max(7),
  to: z.number().int().min(0).max(7),
  label: z.string().max(60),
});
export type DiagramEdge = z.infer<typeof DiagramEdgeSchema>;

export const MAX_DIAGRAM_NODES = 6;

export const SceneSchema = z.object({
  kind: z.enum(SCENE_KINDS),
  heading: z.string().max(160),
  /** bullets / steps / flow / summary items, diagram boxes; title: optional subtitle in items[0]. */
  items: z.array(z.string().max(300)).max(8),
  /** diagram: arrows between the boxes in items. Older videos have none. */
  edges: z.array(DiagramEdgeSchema).max(10).default([]),
  /** equation: display LaTeX. */
  latex: z.string().max(600),
  /** graph: y as a function of x in plain math, e.g. "x^2 - 2*x". */
  fn: z.string().max(200),
  xMin: z.number().min(-1000).max(1000),
  xMax: z.number().min(-1000).max(1000),
  narration: z.string().min(1).max(900),
});
export type Scene = z.infer<typeof SceneSchema>;

export const VideoScriptSchema = z.object({
  title: z.string().min(1).max(160),
  scenes: z.array(SceneSchema).min(3).max(14),
});
export type VideoScript = z.infer<typeof VideoScriptSchema>;

export const LENGTHS = ['short', 'long'] as const;
export type MediaLength = (typeof LENGTHS)[number];

/** What a video or podcast is about: a curriculum topic, a lecture, or a free request. */
export const MediaSourceSchema = z.object({
  topicId: z.string().max(60).optional(),
  lecture: z.object({ title: z.string().max(200), text: z.string().min(20).max(80_000) }).optional(),
  prompt: z.string().min(3).max(500).optional(),
}).refine((s) => [s.topicId, s.lecture, s.prompt].filter(Boolean).length === 1, 'Give exactly one of topicId, lecture or prompt');
export type MediaSource = z.infer<typeof MediaSourceSchema>;

export const VideoInputSchema = z.object({ source: MediaSourceSchema, length: z.enum(LENGTHS).default('short') });

/** Make every scene drawable: fall back to a simpler visual when data is missing or unsafe. */
export const sanitizeScene = (s: Scene): Scene => {
  const scene = { ...s, items: s.items.map((i) => i.trim()).filter(Boolean), edges: s.edges ?? [] };
  if (scene.kind === 'graph') {
    const ok = compilePlot(scene.fn) && scene.xMax > scene.xMin;
    if (!ok) scene.kind = scene.latex ? 'equation' : scene.items.length ? 'bullets' : 'title';
  }
  if (scene.kind === 'equation' && !scene.latex.trim()) scene.kind = scene.items.length ? 'bullets' : 'title';
  if (['bullets', 'steps', 'flow', 'summary'].includes(scene.kind) && scene.items.length === 0) scene.kind = 'title';
  if (scene.kind === 'flow') scene.items = scene.items.slice(0, 5);
  if (scene.kind === 'diagram') {
    scene.items = scene.items.slice(0, MAX_DIAGRAM_NODES);
    scene.edges = cleanEdges(scene.edges, scene.items.length);
    if (scene.items.length < 2) scene.kind = scene.items.length ? 'bullets' : 'title';
  }
  return scene;
};

/** Keep only arrows between boxes that exist, one per pair and direction. */
export const cleanEdges = (edges: DiagramEdge[] | undefined, count: number): DiagramEdge[] => {
  const seen = new Set<string>();
  return (edges ?? []).filter((e) => {
    const key = `${e.from}>${e.to}`;
    if (e.from === e.to || e.from < 0 || e.to < 0 || e.from >= count || e.to >= count || seen.has(key)) return false;
    seen.add(key);
    return true;
  }).map((e) => ({ from: e.from, to: e.to, label: (e.label ?? '').trim() }));
};

// ── Raise your hand in a video ─────────────────────────────────────────────
// The student pauses a video lesson and asks; the narrator answers in a few
// spoken sentences, then the lesson carries on.

export const VideoAnswerInputSchema = z.object({
  title: z.string().max(200),
  locale: z.enum(LOCALES),
  /** The whole lesson's narration, and the scene it paused on. */
  script: z.string().max(80_000),
  focus: z.string().max(3000),
  question: z.string().min(1).max(600),
  listener: z.string().max(40).optional(),
  earlier: z.array(z.object({ question: z.string().max(600), answer: z.string().max(3000) })).max(5).default([]),
});
export type VideoAnswerInput = z.input<typeof VideoAnswerInputSchema>;

export const VideoAnswerSchema = z.object({
  lines: z.array(z.string().min(1).max(600)).min(1).max(5),
});
export type VideoAnswer = z.infer<typeof VideoAnswerSchema>;

// ── Saved media (videos now, podcasts next) ────────────────────────────────

export const MEDIA_KINDS = ['video', 'podcast'] as const;
export type MediaKind = (typeof MEDIA_KINDS)[number];

/** Where a saved video/podcast came from, for display and links. */
export interface MediaOrigin { type: 'topic' | 'lecture' | 'prompt'; ref?: string; label: string }

// ── Podcasts ───────────────────────────────────────────────────────────────
// Two hosts talk through a topic. Each line is spoken by host 0 or 1; a line
// may start a new chapter.

export const PodcastLineSchema = z.object({
  speaker: z.number().int().min(0).max(1),
  text: z.string().min(1).max(700),
  /** Set on the first line of a new chapter; otherwise "". */
  chapter: z.string().max(120),
});
export type PodcastLine = z.infer<typeof PodcastLineSchema>;

export const PodcastScriptSchema = z.object({
  title: z.string().min(1).max(160),
  hosts: z.array(z.object({ name: z.string().min(1).max(40), role: z.string().max(80) })).length(2),
  lines: z.array(PodcastLineSchema).min(8).max(90),
});
export type PodcastScript = z.infer<typeof PodcastScriptSchema>;

export const PodcastInputSchema = z.object({ source: MediaSourceSchema, length: z.enum(LENGTHS).default('short') });

/** Spoken text must not contain Markdown or LaTeX symbols. */
export const cleanSpoken = (s: string) =>
  s.replace(/\$+/g, '').replace(/\*\*?|__|`|#+\s/g, '').replace(/\\[a-zA-Z]+/g, '').replace(/\s+/g, ' ').trim();

export const sanitizePodcast = (p: PodcastScript): PodcastScript => {
  const lines = p.lines
    .map((l) => ({ speaker: l.speaker === 1 ? 1 : 0, text: cleanSpoken(l.text), chapter: l.chapter.trim() }))
    .filter((l) => l.text);
  if (lines[0] && !lines[0].chapter) lines[0].chapter = p.title;
  return { ...p, lines };
};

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
