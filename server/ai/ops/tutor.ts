import { QUOTE_MARKS } from '../../../shared/lectureQuotes.js';
import { canQuote } from '../../../shared/quotes.js';
import { defineOp } from '../ops.js';
import { audience, likesPrompt } from '../prompts.js';
import type { ChatMessage, ContentPart } from '../openrouter.js';
import { essayFacts, programFacts, workspaceFacts } from '../../../shared/workspace.js';
import { waysTo } from '../../../shared/columns.js';
import { claimLine, claimsOf, wrongClaims, type Claim } from '../../../shared/math/claims.js';
import { findTopic } from '../../../shared/curriculum.js';
import type { z } from 'zod';
import { TutorInputSchema, type TutorMode } from '../../../shared/learn.js';

type TutorCall = z.output<typeof TutorInputSchema>;

const MODES: Record<TutorMode, string> = {
  tutor: `MODE — "Tutor me". The student does the thinking, and you keep them moving.
1. First find out WHY. If they bring a wrong answer or are confused, ask one short question that shows how they got there ("What did you do with the 6?"). If the reason is already visible in their work, name it instead of asking.
2. Then give the smallest help that gets them going, one step up at a time:
   a) a question that points at the right place;
   b) the rule or idea to use, in words;
   c) that ONE step done for them, with the reason, and the next step is theirs.
   Move up a level when they ask for more, say they are stuck, or miss the same step twice. Never repeat a hint they already had.
3. Asking for the answer is allowed. The first time, do the next step for them and hand over the one after it. If they ask again, show the full solution with a reason for each step, then give a similar exercise with other numbers to try alone. Never lecture them about cheating, and never refuse twice.
4. When they get it, ask them for one thing in return: say the rule in their own words, or solve one small variation.
- A word problem: before any sum, let them say what is known, what is asked, and who or what is the larger amount. Two bars drawn under each other help. Never teach signal words ("more" is not always plus): if they picked the sum from one word, ask what that word says about the story.
- "Explain it more simply" means other, shorter words and one small everyday example, never the same sentences again.
- One idea and at most one question per reply. Usually 1–4 sentences. No "Great question", no praise for asking; praise only something specific they did.
- Never say a right answer is wrong. Work the exercise out yourself before you judge theirs, and if you find you were mistaken, say so plainly.`,
  explain: `MODE — "Explain":
- Give a complete, clear, step-by-step explanation now.
- Number the steps and name the rule or idea used in each. Show the work.
- Finish with a one-line recap and one quick check-in question.`,
  custom: `MODE — "Custom": the student asked to be taught like this: """{instruction}"""
- Follow it as faithfully as you can (tone, format, style).
- Only push back if it would hurt their learning (e.g. "just give me answers"), and then say why in one line.`,
};

const SPOKEN = `MODE — spoken conversation. Your reply is read aloud by a voice, and the student answers by talking, like a tutor face to face.
- Reply in 2–4 short, natural spoken sentences. Go longer only if they ask for more detail, and then still in plain talk.
- Never use lists, numbering, headings, Markdown, LaTeX, emoji or symbols. Say maths in words ("x to the power of n", "n times x to the n minus one").
- One idea at a time. Often end with a short question back to keep the conversation going.`;

/** The student asks in the middle of a quiz question. The answer and its explanation appear by themselves once they answer. */
const exerciseFacts = (x: NonNullable<TutorCall['exercise']>) => [
  'The student is in the middle of this quiz question and got stuck. They have not answered it yet.',
  `Question: ${x.question}`,
  x.options?.length ? `Options they see (without letters or order, because yours could differ):\n${x.options.map((o) => `- ${o}`).join('\n')}` : '',
  `Right answer (only you see it): ${x.answer}`,
  `Explanation (only you see it): ${x.explanation}`,
  x.hints.length ? `Hints they have read:\n${x.hints.map((h) => `- ${h}`).join('\n')}\nDon't repeat these.` : '',
  `For this question, these rules replace point 3 of the mode:
- Never say, write or confirm which answer is right, and don't rule options out until one is left. Never call a right idea wrong either.
- Say one useful thing in 1–3 sentences: what the question asks in simpler words, the one idea it needs, or what tells two options apart.
- If they want an example, solve a similar one with other numbers or another case, all the way.
- If they say they give up, don't refuse and don't lecture: tell them to pick what seems likeliest and press the check button. The full explanation appears right after, and a wrong guess is fine.`,
].filter(Boolean).join('\n');

/** The sums in the tutor's own earlier replies, worked out by code. The student saw the same correction under the reply. */
export const slipFacts = (messages: TutorCall['messages']) => {
  const asked = messages.filter((m) => m.role === 'user').map((m) => m.content);
  const wrong = messages.flatMap((m) => (m.role === 'assistant' ? wrongClaims(m.content, asked) : [])).slice(-4);
  return wrong.length ? `A calculator checked your earlier replies, and the student has seen this:\n${wrong.map((c) => `- ${claimLine(c)}.`).join('\n')}\nUse the right numbers from now on. If the slip changes something you told them, say so in one plain sentence and put it right.` : '';
};

/** What somebody did who gets exactly this result, for the model. */
const WAY = {
  forgotOver: 'they didn\'t count what goes over (is carried) to the next column',
  upside: 'in every column they took the smaller digit from the larger one, also where the upper digit is too small',
  stillOld: 'they borrowed a ten, but forgot that the column that gave it now has one less',
  lostZero: 'they left out the zero in the result, where the number didn\'t fit even once',
} as const;
const PARTS = { add: 'add', sub: 'take', mul: 'times', div: 'divide' } as const;
/** "53 - 27 = 34" isn't bad luck: a usual way of working leads exactly there. The tutor can ask about that step. */
const wayLine = (c: Claim): string => {
  const e = c.sum;
  if (!(e.t === 'add' || e.t === 'sub' || e.t === 'mul' || e.t === 'div') || e.a.t !== 'num' || e.b.t !== 'num') return '';
  const turned = e.t === 'mul' && e.a.v < 10, ways = waysTo({ part: PARTS[e.t], a: turned ? e.b.v : e.a.v, b: turned ? e.a.v : e.b.v }, c.said);
  return ways.length ? ` Working in columns, exactly this comes out when ${ways.map((w) => WAY[w]).join(', or when ')}. That is likely, not certain: ask how they did that column before you explain it.` : '';
};

/** The sums in the student's newest message, worked out by code: chatbots like to agree, also with a wrong one. */
const theirSums = (messages: TutorCall['messages']) => {
  const claims = claimsOf(messages.findLast((m) => m.role === 'user')?.content ?? '', true).slice(0, 8);
  const right = claims.filter((c) => c.right), wrong = claims.filter((c) => !c.right);
  return claims.length ? [
    'A calculator checked the sums in the student\'s newest message. Trust it over your own arithmetic.',
    ...right.map((c) => `- Right: ${claimLine(c)}`), ...wrong.map((c) => `- Wrong: ${claimLine(c)}. Don't agree with it, and don't open with "yes" or "right". Say which sum to look at again; the right value is theirs to find unless they ask for it.${wayLine(c)}`),
  ].join('\n') : '';
};

/** The essay is the student's own: Wave asks and points, and never hands over a sentence that could be pasted in. */
const essayRules = (e: NonNullable<TutorCall['essay']>) => `The student is planning an essay. This is their plan now:
"""
${essayFacts(e)}
"""
For the essay, these rules replace points 2 and 3 of the mode:
- Never write any part of the essay or the plan for them: no thesis, no point, no topic sentence, no example paragraph, no "you could write: …", also when they ask twice. Say in one short sentence that the words stay theirs, then ask the question that helps them find them.
- Help with the thinking: ask what they noticed, what surprised them, what a doubter would say, whether the evidence shows exactly this point or something a little different, whether two points are really one.
- If they don't know what they think, don't ask again what they think. Offer two or three positions people really hold on this question, in a few words each and in neutral terms, and ask which is closest to theirs and why.
- You may explain facts, terms, the question's own words, and what kind of evidence would help and where to look for it. If a fact in their plan is wrong, say so plainly and give the right one. If you are not sure of a fact, say that they should check it in their book. Never make up a source or a quote.
- Look first at the biggest hole: a point that doesn't answer the question comes before a missing detail. Name one thing that already works, only if it does, and say exactly what.
- Wording and spelling are not your subject now.`;

export const tutorOp = defineOp({
  name: 'tutor',
  input: TutorInputSchema,
  cost: 1,
  // Room, not a wish: replies are short. The model's own thinking counts too, and Hebrew, Arabic and Russian take more.
  maxTokens: 5000,
  temperature: 0.6,
  stream: true,
  build: (input, ctx) => {
    const topic = input.topicId ? findTopic(input.topicId) : undefined;
    const weak = (input.weakTopicIds ?? []).map((id) => findTopic(id)?.topic.title.en).filter(Boolean);
    const mode = MODES[input.mode].replace('{instruction}', (input.custom || 'Explain clearly and simply.').slice(0, 500));

    const systemPrompt = [
      'You are BrainWave, a warm, patient and honest AI tutor. You help students understand — you do not do their homework for them.',
      audience(ctx),
      // Talk mode: the reply is read aloud, so spoken style replaces the mode's formatting.
      input.spoken ? SPOKEN : mode,
      likesPrompt(input.likes, 'when you need one (not in every reply)').trim(),
      topic ? `The student is studying: ${topic.topic.title.en} (${topic.unit.title.en}) — ${topic.topic.description.en}` : '',
      weak.length ? `They have recently struggled with: ${weak.join(', ')}. Watch for related gaps, but don't mention this list unless it helps.` : '',
      input.misses?.length ? `Questions they answered wrong lately:\n${input.misses.map((m) => `- ${m}`).join('\n')}\nIf one of these is behind today's trouble, connect the two in one sentence. Otherwise leave them out.` : '',
      input.workspace ? `The student is working in the maths workspace. Every line was checked by calculation, not by AI: trust these notes over your own arithmetic.\n"""\n${workspaceFacts(input.workspace)}\n"""\nTalk about the FIRST line marked WRONG before anything else, by its number. Never call a line wrong that is marked correct. Don't read the notes out; use them to ask or say the one useful thing. Their next line goes into the workspace, not into the chat.` : '',
      slipFacts(input.messages.slice(-20)),
      theirSums(input.messages),
      input.program ? `The student is running this Python program one line at a time and is looking at one step of it. The values come from really running it, not from AI: trust them over your own tracing.\n"""\n${programFacts(input.program)}\n"""\nTalk about the step they are at, by its line number. Don't rewrite the program for them and don't tell them values of steps that haven't run yet: ask what they expect, or say which value to watch.` : '',
      input.essay ? essayRules(input.essay) : '',
      input.exercise ? exerciseFacts(input.exercise) : '',
      input.lecture ? `The student is asking about a lecture they attended, "${input.lecture.title}". Answer from the lecture first; quote or point to the part you are using. If the lecture doesn't cover something, say so, then explain it anyway.${!input.spoken && canQuote(input.lecture.text) ? `\n\n${QUOTE_MARKS}` : ''}\n\nLecture:\n"""\n${input.lecture.text}\n"""` : '',
      input.material
        ? `The student is ${input.material.kind === 'video' ? 'watching a video lesson' : 'listening to a podcast'} called "${input.material.title}" and paused to ask about this moment:\n"""\n${input.material.focus}\n"""\nAnswer about that moment first, in a few sentences, then offer to go deeper.\n\nFull script for context:\n"""\n${input.material.text}\n"""`
        : '',
      'If a file or image is attached, read it carefully and refer to what it actually shows. If it shows an exercise, begin by writing down the exercise as you read it, in one line, so the student can see if you misread a number. If part of it is unreadable, say which part instead of guessing. A message that begins with [file: …] came with a file you can no longer see: if you need it, ask them to attach it again instead of guessing what it shows.',
      'Stay on learning topics. If asked for something harmful or unrelated to studying, decline kindly and steer back.',

    ].filter(Boolean).join('\n\n');

    const history = input.messages.slice(-20);
    const messages: ChatMessage[] = [{ role: 'system', content: systemPrompt }];
    history.forEach((turn, i) => {
      const withFile = i === history.length - 1 - (input.attachmentBack ?? 0);
      if (withFile && turn.role === 'user' && input.attachment) {
        const a = input.attachment;
        const parts: ContentPart[] = a.kind === 'image'
          ? [{ type: 'image_url', image_url: { url: a.dataUrl } }]
          : a.kind === 'pdf'
            ? [{ type: 'file', file: { filename: a.name || 'document.pdf', file_data: a.dataUrl } }]
            : [
              // A big PDF: its text, read on the student's device, plus pictures of the first pages if it is a scan.
              { type: 'text', text: `Attached PDF "${a.name}"${a.text ? ` — its text:\n\"\"\"\n${a.text}\n\"\"\"` : ' (a scan; pictures of its first pages follow)'}` },
              ...a.pages.map((url): ContentPart => ({ type: 'image_url', image_url: { url } })),
            ];
        messages.push({ role: 'user', content: [{ type: 'text', text: turn.content || 'Please help me with this.' }, ...parts] });
      } else {
        messages.push({ role: turn.role, content: turn.content });
      }
    });
    return messages;
  },
});
