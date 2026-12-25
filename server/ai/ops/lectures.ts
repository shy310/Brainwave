import { defineOp, type AiOp, type OpContext } from '../ops.js';
import { runStructured } from '../run.js';
import { transcribeSpeech } from '../stt.js';
import { env } from '../../env.js';
import { audience, OPEN_QUESTION_RULES, QUESTION_RULES } from '../prompts.js';
import { AiError } from '../openrouter.js';
import { LOCALE_NAME } from '../../../shared/locales.js';
import { LectureQuizSchema, type Question } from '../../../shared/learn.js';
import { OWN_NOTE, withoutOwnNotes } from '../../../shared/marks.js';
import { canQuote, quoteReader } from '../../../shared/quotes.js';
import { sanitizeQuestions } from '../../../shared/math/validate.js';
import { cardProblems, tidyCards } from '../../../shared/fairCards.js';
import { mixAnswers, pickQuestions, quizProblems } from '../../../shared/fairQuiz.js';
import { candidateTopics, cleanTopicIds } from '../../../shared/topicMatch.js';
import { findTopic } from '../../../shared/curriculum.js';
import { z } from 'zod';
import { groupSegments, sanitizeNoteVisual } from '../../../shared/lectures.js';
import {
  FlashcardsInputSchema, FlashcardsSchema, ImageTextInputSchema, LectureQuizInputSchema, NotesInputSchema, NotesSchema,
  SlidesInputSchema, SlidesTextSchema, TranscribeInputSchema, TranscriptPieceSchema, type LectureLanguage, type SummaryMode,
} from '../../../shared/lectures.js';

const LANGUAGE_HINT: Record<LectureLanguage, string> = {
  auto: 'The lecture may be in English, Hebrew, Arabic, Russian or a mix. Write each part in the language it was spoken in, in its own script.',
  en: 'The lecture is in English.',
  he: 'The lecture is in Hebrew (it may include English technical terms — keep those in English). Write Hebrew in Hebrew script, without niqqud.',
  ar: 'The lecture is in Arabic (it may include English technical terms — keep those in English). Write Arabic in Arabic script, without tashkeel, keeping the dialect as spoken.',
  ru: 'The lecture is in Russian (it may include English technical terms — keep those in English). Write Russian in Cyrillic.',
};

const CLEANUP_RULES = `- Clean it up: remove filler words (um, uh, אה, אמ), false starts and repeated words; add punctuation; start a new paragraph when the topic shifts.
- When the speaker reads out math, write it in LaTeX inside $...$ (e.g. "x squared plus one" → $x^2 + 1$).`;

export const transcribeLlm: AiOp<z.infer<typeof TranscribeInputSchema>, z.infer<typeof TranscriptPieceSchema>> = {
  name: 'transcribe',
  input: TranscribeInputSchema,
  output: TranscriptPieceSchema,
  cost: 1,
  maxTokens: 6000,
  temperature: 0,
  build: ({ audio, language, topic }) => [
    {
      role: 'system',
      content: `You transcribe one-minute pieces of recorded university and school lectures into clean text for students.
- Write what was said. Do NOT translate and do NOT summarise.
${CLEANUP_RULES}
- Mark words you cannot make out as [inaudible]. If there is no speech at all, return an empty "text".
- The piece may start or end mid-sentence; transcribe it as it is.
${LANGUAGE_HINT[language]}${topic ? `\nThe lecture is about: ${topic}` : ''}`,
    },
    {
      role: 'user',
      content: [
        { type: 'text', text: 'Transcribe this audio.' },
        { type: 'input_audio', input_audio: { data: audio, format: 'wav' } },
      ],
    },
  ],
};

const CleanupInputSchema = z.object({ text: z.string().max(40_000), language: TranscribeInputSchema.shape.language, topic: z.string().optional() });

/** Optional second pass for speech-to-text output: tidy the TEXT, never the audio. Not a public operation. */
const cleanupOp: AiOp<z.infer<typeof CleanupInputSchema>, z.infer<typeof TranscriptPieceSchema>> = {
  name: 'transcriptCleanup',
  input: CleanupInputSchema,
  output: TranscriptPieceSchema,
  cost: 0,
  maxTokens: 6000,
  temperature: 0,
  build: ({ text, language, topic }) => [
    {
      role: 'system',
      content: `You tidy a raw speech-to-text transcript of one piece of a lecture for students.
- Keep every sentence and the speaker's wording. Do NOT summarise, translate, reorder or add anything.
${CLEANUP_RULES}
- Fix obvious mis-hearings of technical terms only when the context makes the right word certain.
${LANGUAGE_HINT[language]}${topic ? `\nThe lecture is about: ${topic}` : ''}`,
    },
    { role: 'user', content: `Raw transcript:\n"""\n${text}\n"""` },
  ],
};

/** Upstream answers that mean the whole account is blocked; another model won't help. */
const accountProblem = (err: unknown) => err instanceof AiError && [401, 402, 403].includes(err.upstreamStatus ?? 0);

export const transcribeOp = defineOp({
  ...transcribeLlm,
  // TRANSCRIBE_MODE=stt uses a dedicated speech-to-text model; the LLM path is the fallback.
  run: async (input, ctx: OpContext) => {
    if (env.transcribeMode === 'stt') {
      try {
        const result = await transcribeSpeech({
          model: env.transcribeModel,
          audio: input.audio,
          language: input.language === 'auto' ? undefined : input.language,
          prompt: input.topic ? `Lecture: ${input.topic}` : undefined,
        });
        // Paragraph times only when the text is the model's own (cleanup rewrites it).
        if (!env.transcribeCleanup || !result.text) {
          const segments = groupSegments(result.segments);
          return segments.length > 1 ? { text: result.text, segments } : { text: result.text };
        }
        return await runStructured(cleanupOp, { text: result.text, language: input.language, topic: input.topic }, ctx);
      } catch (err) {
        if (accountProblem(err)) throw err;
        console.warn('Speech-to-text failed; falling back to the LLM transcriber', err instanceof Error ? err.message : err);
      }
    }
    return runStructured(transcribeLlm, input, ctx);
  },
});

const lectureBlock = (transcript: string, slides?: string, title?: string) => [
  title ? `Lecture title: ${title}` : '',
  `Lecture transcript:\n"""\n${transcript}\n"""`,
  // Parts the student marked as important while recording (a tap when the teacher said "this matters").
  transcript.includes('⭐')
    ? 'Paragraphs starting with ⭐ are moments the student marked as important during the lecture. Cover every one of them clearly and give them extra weight: in notes, include them prominently; in quizzes and flashcards, make sure each one is asked about. Do not copy the ⭐ symbol into your answer.'
    : '',
  transcript.includes(OWN_NOTE)
    ? `Lines starting with "${OWN_NOTE}" were typed by the student during the lecture. They show what they noticed or didn't understand, right after what was being said. In notes, work each one in where it belongs; if it is a question, answer it from the lecture, or say that the lecture doesn't answer it. If one contradicts the lecture, the lecture counts. Never present them as the teacher's words, and don't copy the ✎ symbol.`
    : '',
  slides ? `Text from the lecture slides:\n"""\n${slides}\n"""` : '',
].filter(Boolean).join('\n\n');

const notesLanguage = (ctx: OpContext) =>
  `Write in ${LOCALE_NAME[ctx.locale]}${ctx.locale !== 'en' ? ' (keep technical terms in their original language where students would expect them)' : ''}.`;

/** Learn topics the lecture may cover, for the model to choose from (empty when nothing matches). */
const topicChoices = (transcript: string, slides?: string, title?: string) => {
  const ids = candidateTopics([title, transcript, slides].filter(Boolean).join('\n'), 30);
  if (!ids.length) return '\n- "topics": [].';
  const list = ids.map((id) => `${id} — ${findTopic(id)!.topic.title.en}`).join('\n');
  return `\n- "topics": the ids (up to 4) of the course topics below that this lecture actually teaches, best first. [] if none really fit.\n${list}`;
};

const NOTES_STYLE: Record<SummaryMode, string> = {
  short: `Write SHORT notes for a quick review — the whole thing should be readable in about a minute:
- "title": a short, specific title for this lecture that starts with ONE emoji fitting its topic and a space, e.g. "🧬 Cell division", "📈 Supply and demand", "🏛️ The Roman Republic". Exactly one emoji, at the start.
- "summary": 2–3 sentences with the main takeaway.
- "sections": 2–5 sections in lecture order, each with 2–4 short "points" (one line each) — only the ideas a student must remember.
- "keyTerms": at most 8 of the most important terms, one short sentence each.
- "reminders": homework, deadlines, readings or exam hints the lecturer mentioned. Empty if none.
- "practice" and "mistakes": empty arrays.`,
  detailed: `Write FULL study notes that could replace attending the lecture:
- "title": a short, specific title for this lecture that starts with ONE emoji fitting its topic and a space, e.g. "🧬 Cell division", "📈 Supply and demand", "🏛️ The Roman Republic". Exactly one emoji, at the start.
- "summary": 3–5 sentences — what the lecture covered and the main takeaway.
- "sections": follow the order of the lecture and cover EVERY topic it discussed. Each has a "heading" and 3–10 "points": complete, self-contained statements that explain the idea and the reasoning behind it — definitions, formulas in LaTeX with what each symbol means, the lecturer's examples worked through, and how each idea connects to the previous one.
- "keyTerms": important terms with one-sentence definitions.
- "reminders": homework, deadlines, readings or "this will be on the exam" hints the lecturer mentioned. Empty if none.
- "practice" and "mistakes": empty arrays (those are only for exam prep).`,
  exam: `Write EXAM-PREP notes — not a summary of the lecture, but a revision sheet for answering exam questions on it:
- "title": a short, specific title for this lecture that starts with ONE emoji fitting its topic and a space, e.g. "🧬 Cell division", "📈 Supply and demand", "🏛️ The Roman Republic". Exactly one emoji, at the start.
- "summary": 2–4 sentences on what is most likely to be examined and why.
- "sections": organise by what is examinable, NOT by lecture order, under headings like "Must-know definitions", "Formulas and when to use them" (LaTeX), "Methods step by step". Points are short, precise facts to memorise or numbered steps to follow — no narrative and no background.
- "keyTerms": every term a student could be asked to define, with a precise, exam-ready definition.
- "practice": 4–8 questions like the ones likely to be asked on an exam about this lecture, from easier to harder, each with a short model "answer" (show the working for calculations, LaTeX allowed).
- "mistakes": 3–6 common mistakes or traps students make with this material, each saying what to do instead.
- "reminders": exam hints, homework, deadlines and readings the lecturer mentioned. Empty if none.`,
};

/** When a section gets a picture, and how each kind is filled in. */
const NOTES_VISUALS = `- "visual" (optional, per section): add one ONLY where a picture explains the section better than words — roughly one section in three, never decorative, never repeating the points word for word. Leave it out otherwise. Kinds:
  - "flow": a process, cycle or cause → effect chain; "items" = 2–6 short steps in order.
  - "table": a comparison or small data set; "rows" = header row first, then 2–6 rows, all 2–4 cells wide.
  - "graph": a math or science function the section is about; "fn" = y in plain math using x (e.g. "x^2 - 2*x", "sin(x)", "2^x"), with "xMin" < "xMax".
  Give it a short "title". Fields the kind doesn't use: empty arrays, "" and 0.`;

export const lectureNotesOp = defineOp({
  name: 'lectureNotes',
  input: NotesInputSchema,
  output: NotesSchema,
  cost: 2,
  maxTokens: 10000,
  temperature: 0.3,
  build: ({ transcript, slides, title, mode }, ctx) => [
    {
      role: 'system',
      content: `You turn lecture transcripts into excellent study notes, like the best student in the class would write.\n\n${audience(ctx)}\n${notesLanguage(ctx)}`,
    },
    {
      role: 'user',
      content: `${lectureBlock(transcript, slides, title)}

${NOTES_STYLE[mode]}
${NOTES_VISUALS}
Use only what is in the lecture (and slides). Fix obvious transcription errors silently. Do not include a "mode" field.${topicChoices(transcript, slides, title)}`,
    },
  ],
  post: ({ practice, mistakes, ...notes }, input) => ({
    ...notes,
    sections: notes.sections.map(({ visual, ...s }) => {
      const v = sanitizeNoteVisual(visual);
      return v ? { ...s, visual: v } : s;
    }),
    // Practice questions and common mistakes belong to exam prep only.
    ...(input.mode === 'exam' ? { practice: practice ?? [], mistakes: mistakes ?? [] } : {}),
    mode: input.mode,
    topics: cleanTopicIds(notes.topics),
  }),
});

export const lectureQuizOp = defineOp({
  name: 'lectureQuiz',
  input: LectureQuizInputSchema,
  output: LectureQuizSchema,
  cost: 2,
  maxTokens: 10000,
  temperature: 0.6,
  build: ({ transcript, slides, title, count }, ctx) => [
    { role: 'system', content: `You write fair, accurate quiz questions that check understanding of a specific lecture.\n\n${audience(ctx)}` },
    {
      role: 'user',
      content: `${lectureBlock(transcript, slides, title)}

Write ${count + 2} questions that test the most important ideas of THIS lecture (not general trivia). Mix "choice" and "input" questions, and include 1–2 "open" questions near the end. Order them from easier to harder.${canQuote([transcript, slides].filter(Boolean).join('\n\n')) ? `

For each question put in "from" 5–25 words in a row copied exactly from the lecture or its slides, in the lecture's own language, that hold the answer. The student sees them after a mistake, with their place in the lecture. Leave it out where no such words exist; never invent or translate them. The explanation still explains by itself.` : ''}

${QUESTION_RULES}
${OPEN_QUESTION_RULES}`,
    },
  ],
  post: (quiz, { count, transcript, slides }) => {
    // Words the lecture never said are left out; what stays is the lecture's own text, not the AI's copy.
    const read = quoteReader([withoutOwnNotes(transcript), slides].filter(Boolean).join('\n\n'));
    const questions = pickQuestions(sanitizeQuestions(quiz.questions), count).map((q): Question => {
      const { from, ...rest } = mixAnswers(q);
      const said = from ? read(from).replace(/\s*⭐\s*/g, ' ').trim() : '';
      return said ? { ...rest, from: said } : rest;
    });
    if (questions.length < 3) throw new AiError('Could not build a good quiz this time. Please try again.', 502);
    return { questions };
  },
  review: (out) => ({ output: out, problems: quizProblems(out.questions), usable: true }),
});

export const flashcardsOp = defineOp({
  name: 'flashcards',
  input: FlashcardsInputSchema,
  output: FlashcardsSchema,
  cost: 2,
  maxTokens: 6000,
  temperature: 0.4,
  build: ({ transcript, slides, title, count }, ctx) => [
    { role: 'system', content: `You make flashcards for spaced-repetition revision.\n\n${audience(ctx)}\n${notesLanguage(ctx)}` },
    {
      role: 'user',
      content: `${lectureBlock(transcript, slides, title)}

Make up to ${count} flashcards covering the key facts, definitions, formulas and ideas of this lecture.
- "front": one short question with one clear answer. It must make sense a month from now to someone who no longer remembers the lecture: name the thing, the person or the event. Never write "in the lecture", "the example" or "this method".
- "back": the answer first, in a few words, then at most one short sentence with the reason or an example. Math in LaTeX.
- The question must not hold its own answer, and no two cards may ask the same thing.
- A list of more than three things is too much for one card: ask about each, or about what they have in common.
- Ask "why", "how" and "what happens if" as well as "what is". For a formula, one card for the formula and one for when to use it.
- Fewer good cards are better than ${count}. Skip trivia, course dates and rules, and anything not in the lecture.
Bad: "What did the lecturer say about it?" · "What year did it happen?" · "What are the seven stages, and what happens in each?"
Good: "Why do cells divide instead of only growing bigger?" → "Their surface grows more slowly than their inside, so a big cell can't take in enough food."
The good example only shows the form. Take your cards from this lecture.`,
    },
  ],
  post: ({ cards }) => ({ cards: tidyCards(cards) }),
  review: (out) => ({ output: out, problems: cardProblems(out.cards), usable: true }),
});

export const slidesTextOp = defineOp({
  name: 'slidesText',
  input: SlidesInputSchema,
  output: SlidesTextSchema,
  cost: 1,
  maxTokens: 12000,
  temperature: 0,
  build: ({ name, dataUrl }) => [
    {
      role: 'user',
      content: [
        {
          type: 'text',
          text: 'Extract the text of these lecture slides, slide by slide ("Slide 1: …"). Keep headings, bullet points, formulas (as LaTeX) and short descriptions of important diagrams. Return it in "text".',
        },
        { type: 'file', file: { filename: name || 'slides.pdf', file_data: dataUrl } },
      ],
    },
  ],
});

export const imageTextOp = defineOp({
  name: 'imageText',
  input: ImageTextInputSchema,
  output: TranscriptPieceSchema,
  cost: 1,
  maxTokens: 6000,
  temperature: 0,
  build: ({ image, kind, language }) => [
    {
      role: 'system',
      content: `You read ${kind === 'page' ? 'a scanned page of a document' : 'a photo a student took of a whiteboard, handwritten notes, slides or a textbook page'} and write out its content as clean text for study notes.
- Write everything that is written, in reading order (right-to-left for Hebrew). Do NOT translate and do NOT summarise.
- Write math in LaTeX inside $...$ (display equations in $$...$$).
- Keep headings, lists and line breaks where they help. For a table, write it as a simple Markdown table.
- For a diagram or graph, add one short line in [brackets] saying what it shows.
- Mark words you cannot read as [?]. Ignore things that are not content (fingers, desk, glare).
- If there is no readable content, return an empty "text".
${LANGUAGE_HINT[language]}`,
    },
    {
      role: 'user',
      content: [
        { type: 'text', text: 'Write out the content of this image.' },
        { type: 'image_url', image_url: { url: image } },
      ],
    },
  ],
});

export const lectureOps = { imageTextOp, transcribeOp, lectureNotesOp, lectureQuizOp, flashcardsOp, slidesTextOp };
