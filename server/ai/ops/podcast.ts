import { defineOp } from '../ops.js';
import { audience, likesPrompt } from '../prompts.js';
import { LOCALE_NAME } from '../../../shared/locales.js';
import { BAD_TALK, PODCAST_EXAMPLES, PODCAST_EXAMPLE_LEVEL, PODCAST_EXAMPLE_STYLE } from '../../../shared/examples/podcasts.js';
import { PodcastAnswerInputSchema, PodcastAnswerSchema, cleanSpoken } from '../../../shared/media.js';
import { KEEP_CARDS_PROMPT } from '../../../shared/keep.js';
import { PodcastInputSchema, PodcastScriptSchema, preparePodcast, wordRange, type PodcastStyle } from '../../../shared/podcast.js';
import { canQuote, quotePrompt } from '../../../shared/quotes.js';
import { describeSource, tooLongToHear } from './media.js';
import { isSenior, isYoung } from '../../../shared/grades.js';
import { POSITIVE_EPISODE } from '../../../shared/examples/positive.js';
import { PUDDLE_EPISODE } from '../../../shared/examples/puddle.js';
import { SONGS_EPISODE } from '../../../shared/examples/songs.js';

const STYLE: Record<PodcastStyle, string> = {
  chat: `Style: two friends. Host 0 needs or wants to understand this and brings real life into it; host 1 knows it well and enjoys it. Host 0 is no straight man: they guess, get it wrong, object, and near the end say the idea better than host 1 did.`,
  debate: `Style: a friendly argument. Each host holds one side of a question people really disagree about, with true facts. If the topic has one right answer, one host defends the belief most people hold, and has good reasons for it. Both score points and both have to give something up. End with what they agree on, and with what a student should write in a test.
Only if people who know the facts can still disagree, also give "stand", and the listener takes a side before the episode and again after it: "question" (the disputed question, short), "sides" (exactly two answers in at most 6 words, first the side of host 0, then of host 1) and "best" (for each side, in the same order, its strongest point in one or two sentences, true and said in the episode). If the question has one right answer, leave "stand" out.`,
  story: `Style: a true story. Host 0 tells it: a person, a place, a problem, what they tried, what went wrong. Host 1 keeps interrupting: doubts it, guesses what comes next, asks what the listener would ask. The idea to learn is what solves the story. Only real people and events you are sure of. Never invent a quote.`,
  exam: `Style: practice for an exam. Host 0 sets traps, host 1 falls into some of them and works out loud, step by step. Pick the kinds of question that really come up and the mistakes that really cost points. Several questions go to the listener, each followed by time to think.`,
};
/** A child of five to eight often listens beside a grown-up, and can't read along. */
const YOUNGEST = `

THE LISTENER IS 5 TO 8 YEARS OLD, so some rules change
- One idea in the whole episode, about something the child sees at home, in the street or in the garden. Most sentences have 3 to 10 words, none more than 15.
- Words a child says at home. At most one new word, said together with what it means.
- No study, no year, no percentage, no formula. Whatever the style is, nobody gets hurt or is in danger.
- One host is sure of something a child would believe, and it's a good guess. The two of them test it on things everybody knows: wet hair, a cold spoon, a swing.
- Children know when they are talked down to: no baby talk, no "wow, kids!". The fun is in the riddle and in what goes wrong.
- "guess" has options of 1 to 5 words.
- Near the end, something small to try at home today, with things every home has and nothing hot, sharp or small enough to swallow.`;
const MINUTES = { quick: 'about 2 minutes', short: 'about 4 minutes', long: 'about 9 minutes' };
const CHAPTERS = { quick: '2–3', short: '3', long: '4–5' };

export const podcastScriptOp = defineOp({
  name: 'podcastScript',
  input: PodcastInputSchema,
  output: PodcastScriptSchema,
  sparse: true,
  cost: 2,
  maxTokens: 14_000,
  temperature: 0.85,
  build: ({ source, length, style, likes }, ctx) => {
    const [from, to] = wordRange(length, ctx.locale);
    const language = LOCALE_NAME[ctx.locale];
    return [
      {
        role: 'system',
        content: `You write a podcast for students that people would listen to even without a test. Two people who like each other talk about ONE question, and by the end the listener understands it. You know the subject deeply and you never say anything you are not sure of.\n\n${audience(ctx)}`,
      },
      {
        role: 'user',
        content: `${describeSource(source)}

Write an episode of ${MINUTES[length]}: ${from}–${to} words, ${CHAPTERS[length]} chapters.
${STYLE[style]}

THE HOSTS
"hosts": host 0 is a woman, host 1 a man (that is how they are voiced), with first names common among ${language} speakers. "role" is 2–4 words about where they stand in this episode. They are two different people: one has a dry sense of humour or a pet example, the other gets impatient or excited. It shows in what they say; nobody describes it.

THE SHAPE
1. The first line is already inside the conversation: a claim, a small disaster, a question that itches. No greeting, no names, no announcement of the topic.
2. One of them believes the thing most people get wrong, and says why it seems true. It breaks on a concrete case, not on "actually…".
3. Every idea arrives with an example that has numbers, objects or people in it. Go deep into one or two ideas; leave the rest out.
4. In the middle, one of them asks the listener something that can be worked out from what was just said. The NEXT line has "pace": "think" (the app leaves a silence before it) and answers it with the reason.
   On that "think" line also give "guess", so the listener can tap an answer: "options" (2–3 short answers, at most 6 words each: the right one and the mistakes real students make), "answer" (the number of the right option, from 0) and "replies" (for each option, ONE short spoken sentence from the host who asked). A reply shows that they heard this answer: for a wrong one, what is tempting about it or what doesn't fit; for the right one, a dare or a joke, never praise. It must also make sense just before the "think" line. Leave "guess" out only when a question has no short answer; at least one question has it.
5. Come back to the opening line at the end. Finish on a small, human last line. No summary speech, no thanks, no goodbye.

${likesPrompt(likes, 'in the episode')}
THE TALK
- Turns are very uneven: some are two words, most are one or two sentences, none is longer than 60 words. If one host explains for more than two turns, the other breaks in with a guess, a doubt or their own example.
- A reaction is about what was just said ("Forty-three points gone in one week."), never empty praise or surprise.
- They disagree, tease, change their mind, lose a word now and then ("It's a small… okay, give me a second."). Once or twice, not in every line.
- Humour comes from the situation. No puns about the subject, no "why did the atom cross the road".
- Vary how lines begin. Agreeing words ("exactly", "right", "absolutely") at most once in the episode. Names at most twice.
- Never write like this: ${BAD_TALK[ctx.locale].map((b) => `"${b}"`).join(' ')}

THE TIMING
"pace" says how a line follows the one before: "quick" (jumps in, almost interrupts), "beat" (a short silence first: doubt, a joke landing), "think" (time for the listener to answer), or leave it out. Use quick and beat a few times each.
"tone" says how the host says the line, for the voice and for the face the student sees: "laugh", "doubt", "surprise", "unsure" (searching for words), "tease", "excited", "sigh" (caught out, or giving in). Only where the line itself calls for it, on about one line in four, and leave it out elsewhere: "laugh" only when something funny was just said or done, "surprise" only at something the listener didn't expect either. Say it with "tone", never with a word like (laughs) in the text.

${canQuote(source.lecture?.text) ? `${quotePrompt('a line').trim()}\n\n` : ''}FOR THE VOICE
Everything in "text" is read aloud: numbers and maths in words, no Markdown, no LaTeX, no emoji, no stage directions such as (laughs). "chapter": a short, curious title on the first line of each chapter; leave it out elsewhere.
When a line contains a calculation or its result, put it in "check" as plain maths, like "83 - 40 = 43". A program verifies it.
"takeaways": 2–4 short sentences worth remembering, true on their own.
${KEEP_CARDS_PROMPT} Unlike the lines, cards are read, not spoken: digits are fine.
Write everything in ${language}, the way people really speak it.${isYoung(ctx.grade) ? YOUNGEST : ''}

Here is a good short episode ${isYoung(ctx.grade) ? 'for a child in first grade' : style === 'debate' ? 'in the "debate" style, on another topic' : isSenior(ctx.grade) ? 'in the "debate" style, on another topic, for the last school years and university' : `in the "${PODCAST_EXAMPLE_STYLE[ctx.locale]}" style, on another topic and for grade ${PODCAST_EXAMPLE_LEVEL[ctx.locale]}`}. Learn from its craft. Don't reuse its names, jokes, wording or structure.
${JSON.stringify((isYoung(ctx.grade) ? PUDDLE_EPISODE : style === 'debate' ? SONGS_EPISODE : isSenior(ctx.grade) ? POSITIVE_EPISODE : PODCAST_EXAMPLES)[ctx.locale])}`,
      },
    ];
  },
  review: (raw, input, ctx) => {
    const { script, problems, usable } = preparePodcast(raw, { locale: ctx.locale, length: input.length, style: input.style, lecture: input.source.lecture?.text });
    if (isYoung(ctx.grade)) problems.push(...tooLongToHear(script.lines.map((l) => l.text)));
    return { output: script, problems, usable };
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
- The first line already reacts to what was asked${input.listener ? `, and uses the listener's name, ${input.listener}` : ''}. Never praise the question ("great question").
- Answer it directly and correctly, connected to what the episode was just discussing; use a quick analogy or example when it helps.
- If the question is off-topic, answer briefly and kindly steer back to the episode.
- If they misunderstood something, say what is tempting about it and where it breaks.
- Last line: a short bridge back to what the hosts were talking about, in their own way.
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
