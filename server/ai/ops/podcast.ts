import { defineOp } from '../ops.js';
import { audience } from '../prompts.js';
import { AiError } from '../openrouter.js';
import { LOCALE_NAME } from '../../../shared/locales.js';
import { PodcastAnswerInputSchema, PodcastAnswerSchema, PodcastInputSchema, PodcastScriptSchema, cleanSpoken, sanitizePodcast } from '../../../shared/media.js';
import { describeSource } from './media.js';

export const podcastScriptOp = defineOp({
  name: 'podcastScript',
  input: PodcastInputSchema,
  output: PodcastScriptSchema,
  cost: 2,
  maxTokens: 12000,
  temperature: 0.8,
  build: ({ source, length }, ctx) => [
    {
      role: 'system',
      content: `You write scripts for a warm, smart two-host educational podcast for students. It should sound like a real conversation between two friends who love the subject — not a lecture read aloud.\n\n${audience(ctx)}`,
    },
    {
      role: 'user',
      content: `${describeSource(source)}

Write a ${length === 'long' ? 'deep-dive episode of about 8–10 minutes (50–80 lines) in 3–5 chapters' : 'short episode of about 3–4 minutes (18–30 lines) in 2–3 chapters'}.
- "hosts": two hosts with first names that fit ${LOCALE_NAME[ctx.locale]} speakers — host 0 has a woman's name, host 1 a man's name (they are voiced that way) — and a short "role" each. Host 0 is the curious host who asks what students would ask; host 1 is the expert who explains.
- "lines": alternate naturally between speaker 0 and 1 (short back-and-forth turns, occasionally two lines in a row). Each line is 1–3 spoken sentences.
- Open with a hook, use vivid everyday analogies and at least two concrete worked examples, have host 0 voice a common misconception that host 1 gently corrects, and end with a quick recap of the key takeaways.
- Go deep, not wide: explain WHY things work, not just what they are; build each idea step by step.
- Make it lively: the hosts react to each other ("Wait, really?", "Oh, that's clever!"), use each other's names now and then, joke a little, and get genuinely excited about the cool parts.
- Near the end, host 1 asks the listener one quick question, gives them a moment ("think about it…"), then the hosts answer it together.
- "chapter": a short chapter title on the first line of each chapter, "" on every other line.
- Everything is read aloud by a text-to-speech voice: write numbers and math in words ("x squared", "two thirds"), no Markdown, no LaTeX, no emoji, no stage directions.
- Write all lines in ${LOCALE_NAME[ctx.locale]}.`,
    },
  ],
  post: (script) => {
    const clean = sanitizePodcast(script);
    if (clean.lines.length < 8) throw new AiError('The episode came back too short. Please try again.', 502);
    return clean;
  },
});

/** The hosts answer a listener's raised-hand question, live, in a few spoken lines. */
export const podcastAnswerOp = defineOp({
  name: 'podcastAnswer',
  input: PodcastAnswerInputSchema,
  output: PodcastAnswerSchema,
  cost: 1,
  maxTokens: 1500,
  temperature: 0.6,
  build: (input, ctx) => [
    {
      role: 'system',
      content: `You voice the two hosts of an educational podcast. A listener just raised their hand mid-episode and asked a question; the hosts answer it live, on air, then the episode carries on.

${audience(ctx)}
Exception to the language rule: the episode is in ${LOCALE_NAME[input.locale]}, so write every line in ${LOCALE_NAME[input.locale]}.

Hosts: 0 = ${input.hosts[0].name} (${input.hosts[0].role}), 1 = ${input.hosts[1].name} (${input.hosts[1].role}).

Rules:
- 2–4 short lines, alternating hosts naturally. Each line is 1–3 spoken sentences.
- First line: acknowledge the question warmly${input.listener ? ` and address the listener as ${input.listener}` : ''} (vary it — not always "Great question").
- Answer it directly and correctly, connected to what the episode was just discussing; use a quick analogy or example when it helps.
- If the question is off-topic, answer briefly and kindly steer back to the episode.
- Last line: a short bridge back into the episode ("Okay, back to where we were…").
- Read aloud by text-to-speech: numbers and maths in words, no Markdown, no LaTeX, no emoji, no stage directions.`,
    },
    {
      role: 'user',
      content: [
        `Episode: ${input.title}`,
        `Script so far, for context:\n"""\n${input.script}\n"""`,
        `They paused right after:\n"""\n${input.focus}\n"""`,
        ...input.earlier.map((e) => `Earlier question: ${e.question}\nHow the hosts answered: ${e.answer}`),
        `The listener asks: ${input.question}`,
      ].join('\n\n'),
    },
  ],
  post: (out) => ({ lines: out.lines.map((l) => ({ speaker: l.speaker, text: cleanSpoken(l.text) })).filter((l) => l.text) }),
});
