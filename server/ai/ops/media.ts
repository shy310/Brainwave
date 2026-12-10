import { defineOp } from '../ops.js';
import { audience } from '../prompts.js';
import { AiError } from '../openrouter.js';
import { findTopic } from '../../../shared/curriculum.js';
import { LOCALE_NAME } from '../../../shared/locales.js';
import { VideoAnswerInputSchema, VideoAnswerSchema, VideoInputSchema, VideoScriptSchema, cleanSpoken, sanitizeScene, type MediaSource } from '../../../shared/media.js';

/** Describe what the video/podcast should teach, for the prompt. */
export const describeSource = (source: MediaSource): string => {
  if (source.topicId) {
    const ref = findTopic(source.topicId);
    if (!ref) throw new AiError('Unknown topic.', 400);
    return `Teach this curriculum topic. Subject: ${ref.course.subject}. Unit: ${ref.unit.title.en}. Topic: ${ref.topic.title.en} — ${ref.topic.description.en}`;
  }
  if (source.lecture) {
    return `Teach the main ideas of this lecture the student attended, "${source.lecture.title}". Stay faithful to what the lecture said.\n"""\n${source.lecture.text}\n"""`;
  }
  return `Teach what the student asked for: """${source.prompt}"""\nIf the request is not a learning topic, or is harmful, teach a closely related safe learning topic instead.`;
};

export const videoScriptOp = defineOp({
  name: 'videoScript',
  input: VideoInputSchema,
  output: VideoScriptSchema,
  cost: 2,
  maxTokens: 9000,
  temperature: 0.6,
  build: ({ source, length }, ctx) => [
    {
      role: 'system',
      content: `You are BrainWave, an expert teacher who scripts short animated explainer videos (like the best educational YouTube channels): one clear idea at a time, concrete examples, a friendly spoken voice.\n\n${audience(ctx)}`,
    },
    {
      role: 'user',
      content: `${describeSource(source)}

Write a ${length === 'long' ? '4–6 minute video with 8–12 scenes' : '2–3 minute video with 5–7 scenes'}.
Each scene has ONE visual ("kind") and "narration" — 1–4 short spoken sentences (what the narrator says while the visual is on screen). Narration is read aloud by a text-to-speech voice: write it the way people speak, with no Markdown, no LaTeX and no symbols — say "x squared", not "x^2".
Visual kinds and the fields they use (leave unused fields empty: "", [], and xMin -5 / xMax 5; "edges" is [] except in diagrams):
- "title": "heading" (+ optional subtitle in items[0]). Use for the opening scene.
- "bullets": "heading" + 2–5 short "items" (they appear one by one as the narrator speaks).
- "equation": "heading" + "latex" (one display formula, LaTeX without $).
- "steps": "heading" + 2–6 "items", each one step of a worked example (LaTeX allowed inside $...$).
- "graph": "heading" + "fn" (y in terms of x in plain math like "x^2 - 2*x" or "sin(x)") + sensible "xMin"/"xMax". Only for math/science where a graph genuinely helps.
- "flow": "heading" + 2–5 "items" that form a simple straight-line process or cause-and-effect chain.
- "diagram": "heading" + 3–6 "items" (short box labels, 1–4 words each) + "edges": arrows between boxes, each {"from": box index, "to": box index, "label": a 1–3 word relation such as "produces" or "is part of", or ""}. Use it when parts connect in more than a straight line: a cycle, a system, branches, inputs and outputs, a concept with labelled parts. Use at least one diagram in every video when the topic has parts that relate to each other.
- "summary": "heading" + 3–5 key takeaways. Use for the last scene.
Keep picture and words in sync: in "bullets", "steps", "flow", "diagram" and "summary" scenes the narration has exactly one sentence per item, in the same order as the items, so each item lights up on screen as it is spoken. Talk about what is on screen.
Vary the visuals. Start with a hook, build intuition before formulas, include at least one concrete worked example, and end with the summary.
On-screen text (heading, items) must be short — a few words to one line.`,
    },
  ],
  post: (script) => ({ ...script, scenes: script.scenes.map(sanitizeScene) }),
});

/** The narrator answers a student's raised-hand question mid-video, then the lesson carries on. */
export const videoAnswerOp = defineOp({
  name: 'videoAnswer',
  input: VideoAnswerInputSchema,
  output: VideoAnswerSchema,
  cost: 1,
  maxTokens: 1200,
  temperature: 0.5,
  build: (input, ctx) => [
    {
      role: 'system',
      content: `You are the narrator of a short animated video lesson. A student just paused the video and asked a question; you answer it out loud, then the lesson carries on.

${audience(ctx)}
Exception to the language rule: the lesson is in ${LOCALE_NAME[input.locale]}, so write every line in ${LOCALE_NAME[input.locale]}.

Rules:
- "lines": 2–4 short spoken lines, each 1–3 sentences.
- First line: acknowledge the question warmly${input.listener ? ` and address the student as ${input.listener}` : ''} (vary it — not always "Great question").
- Answer it directly and correctly, tied to what is on screen right now; use a quick analogy or example when it helps.
- If the question is off-topic, answer briefly and kindly steer back to the lesson.
- Last line: a short bridge back into the lesson ("Okay, let's pick up where we were…").
- Read aloud by text-to-speech: numbers and maths in words, no Markdown, no LaTeX, no emoji, no stage directions.`,
    },
    {
      role: 'user',
      content: [
        `Lesson: ${input.title}`,
        `The lesson's narration, for context:\n"""\n${input.script}\n"""`,
        `On screen when they paused:\n"""\n${input.focus}\n"""`,
        ...input.earlier.map((e) => `Earlier question: ${e.question}\nHow you answered: ${e.answer}`),
        `The student asks: ${input.question}`,
      ].join('\n\n'),
    },
  ],
  post: (out) => ({ lines: out.lines.map(cleanSpoken).filter(Boolean) }),
});
