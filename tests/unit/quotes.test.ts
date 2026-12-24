import { describe, expect, it } from 'vitest';
import { canQuote, checkQuotes, lectureMaterial, placeInLecture, placesInLecture, quotable, quoteFinder, quotePrompt, quoteReader } from '../../shared/quotes';
import { preparePodcast } from '../../shared/podcast';
import { PODCAST_EXAMPLES, PODCAST_EXAMPLE_STYLE } from '../../shared/examples/podcasts';
import { fullLesson, LESSON_EXAMPLES } from '../../shared/examples/lessons';
import { prepareLesson } from '../../shared/videoLesson';
import { podcastScriptOp } from '../../server/ai/ops/podcast';
import { videoScriptOp } from '../../server/ai/ops/media';

const SEGMENTS = [
  { start: 0, text: 'Good morning. Today we look at how water moves through a cell membrane, and why it matters for every living thing.' },
  { start: 62, text: 'Osmosis is the movement of water, from the dilute side to the concentrated side. The membrane lets water through, but it does not let the salt through.' },
  { start: 131, text: 'So if you put a red blood cell in pure water it swells, and in the end it bursts. In very salty water it shrinks instead. That is why a drip in hospital is never pure water.' },
];
const TRANSCRIPT = SEGMENTS.map((s) => s.text).join('\n\n');
const MATERIAL = lectureMaterial({ notes: 'Osmosis moves salt through the membrane very quickly indeed.', transcript: TRANSCRIPT, slides: 'Slide 1: isotonic means equally concentrated on both sides' });

describe('finding a quote', () => {
  const read = quoteReader(MATERIAL);
  it('finds exact words, whatever the case and punctuation, and answers with the lecture’s own', () => {
    expect(read('the membrane lets water through but it does not let the salt through')).toBe('The membrane lets water through, but it does not let the salt through');
    expect(read('isotonic means equally concentrated on both sides')).toContain('isotonic means');
  });
  it('forgives a tidied word and still shows what was really said', () => {
    expect(read('if you place a red blood cell in pure water, it swells')).toBe('if you put a red blood cell in pure water it swells');
    // A "not" the AI left out comes back.
    expect(read('The membrane lets water through but it does let the salt through')).toContain('does not let the salt');
  });
  it('keeps the signs that belong to a number', () => {
    const text = 'So the price fell from $40, which is a drop of 75%. Next.';
    const at = quoteFinder(text)('40 which is a drop of 75')!;
    expect(text.slice(at.from, at.to)).toBe('$40, which is a drop of 75%');
  });
  it('refuses what the lecture never said, and what is too short to prove anything', () => {
    expect(read('osmosis needs energy from the cell to pump the water')).toBe('');
    expect(read('water through salt concentrated membrane cell blood')).toBe('');
    expect(read('pure water')).toBe('');
    expect(read('')).toBe('');
  });
  it('does not take the notes for the lecture', () => {
    expect(quotable(MATERIAL)).not.toContain('very quickly indeed');
    expect(read('Osmosis moves salt through the membrane very quickly indeed')).toBe('');
  });
  it.each([
    ['he', 'המים עוברים דרך הקרום, אבל המלח לא עובר בכלל.', 'המים עוברים דרך הקרום אבל המלח לא עובר'],
    ['he with vowels', 'הַמַּיִם עוֹבְרִים דֶּרֶךְ הַקְּרוּם', 'המים עוברים דרך הקרום'],
    ['ar', 'يمر الماء عبر الغشاء، لكنّ الملح لا يمرّ أبدًا.', 'يمر الماء عبر الغشاء لكن الملح لا يمر'],
    ['ru', 'Вода проходит через мембрану, а соль — не проходит.', 'вода проходит через мембрану а соль не проходит'],
  ])('works in %s', (_, said, quote) => {
    expect(quoteFinder(`… ${said} …`)(quote)).toMatchObject({ from: 2 });
  });
  it('is quick with a long lecture', () => {
    const find = quoteFinder(Array.from({ length: 900 }, (_, i) => `In year ${i} the water in the river was as high as the bridge.`).join(' '));
    const from = performance.now();
    for (let i = 0; i < 20; i++) expect(find(`In year ${i * 40} the water in the river was as high`)).not.toBeNull();
    expect(performance.now() - from).toBeLessThan(1500);
  });
});

describe('the place in the lecture', () => {
  it('is the segment and the words in it', () => {
    const at = placeInLecture(SEGMENTS, 'In very salty water it shrinks instead')!;
    expect(at.start).toBe(131);
    expect(SEGMENTS[2].text.slice(at.from, at.to)).toBe('In very salty water it shrinks instead');
  });
  it('a quote that runs over two segments starts in the first', () => {
    const at = placeInLecture(SEGMENTS, 'it matters for every living thing Osmosis is the movement')!;
    expect(at.start).toBe(0);
    expect(at.to).toBeLessThanOrEqual(SEGMENTS[0].text.length);
  });
  it('is nothing for words that were edited out since', () => {
    expect(placesInLecture(SEGMENTS, ['', 'the kidney filters your blood every day'])).toEqual([null, null]);
    expect(placesInLecture([], ['the kidney filters your blood every day'])).toEqual([null]);
  });
});

describe('what the AI reads of a lecture', () => {
  it('a long recording keeps its beginning, its end and its slides', () => {
    const text = lectureMaterial({ notes: 'N'.repeat(40_000), transcript: `START ${'word '.repeat(30_000)} THE END`, slides: 'S'.repeat(30_000) });
    expect(text.length).toBeLessThanOrEqual(80_000);
    for (const part of ['START', '[…]', 'THE END\n\nSlides:']) expect(text).toContain(part);
  });
  it('a short one is whole', () => {
    expect(quotable(MATERIAL)).toContain(TRANSCRIPT);
    expect(lectureMaterial({ transcript: 'Hello there' })).toBe('Transcript:\nHello there');
  });
  it('notes alone are nothing to quote from', () => {
    expect(canQuote(MATERIAL)).toBe(true);
    expect(canQuote(lectureMaterial({ notes: 'word '.repeat(200), transcript: 'Hi.' }))).toBe(false);
    expect(canQuote(undefined)).toBe(false);
  });
});

describe('scripts made from a lecture', () => {
  const read = quoteReader(MATERIAL);
  const good = 'Osmosis is the movement of water, from the dilute side';
  it('names invented quotes and parts without any; the opening may be a puzzle', () => {
    expect(checkQuotes([{ name: 'A', quotes: [''] }, { name: 'B', quotes: [good] }, { name: 'C', quotes: ['', good] }], read)).toEqual([]);
    const text = checkQuotes([{ name: 'A', quotes: [good] }, { name: 'B', quotes: [good] }, { name: 'The end', quotes: ['osmosis was discovered by a famous French doctor'] }], read).join('\n');
    expect(text).toContain('famous French doctor');
    expect(text).toContain('"The end" shows no place');
  });

  it('a podcast keeps only true quotes, in the lecture’s words', () => {
    const script = PODCAST_EXAMPLES.en;
    const lines = script.lines.map((l, i) => ({ ...l, from: i === 1 ? good.toLowerCase() : i === 2 ? 'the hosts made this sentence up themselves' : '' }));
    const o = { locale: 'en' as const, length: 'quick' as const, style: PODCAST_EXAMPLE_STYLE.en };
    const made = preparePodcast({ ...script, lines }, { ...o, lecture: MATERIAL });
    expect(made.script.lines[1].from).toBe(good);
    expect(made.script.lines[2].from).toBe('');
    expect(made.problems[0]).toContain('is not in the lecture');
    expect(made.usable).toBe(true);
    // Without a lecture there is nothing to quote.
    const free = preparePodcast({ ...script, lines }, o);
    expect(free.problems).toEqual([]);
    expect(free.script.lines.some((l) => l.from)).toBe(false);
  });

  it('a video lesson too', () => {
    const raw = fullLesson(LESSON_EXAMPLES.en);
    raw.scenes[1].from = good;
    raw.scenes[2].from = 'words that nobody ever said in this lecture';
    const { lesson, problems } = prepareLesson(raw, 'en', MATERIAL);
    expect(lesson.scenes.map((s) => s.from).filter(Boolean)).toEqual([good]);
    expect(problems.join('\n')).toContain('nobody ever said');
    expect(prepareLesson(raw, 'en').problems).toEqual([]);
    expect(prepareLesson(raw, 'en').lesson.scenes.every((s) => !s.from)).toBe(true);
  });

  it('only a lecture is asked for quotes', () => {
    const ctx = { locale: 'en' as const, grade: '10' } as never;
    const ask = (m: { content: unknown }[]) => m.map((x) => String(x.content)).join('\n');
    const lecture = { lecture: { title: 'Osmosis', text: MATERIAL } };
    expect(ask(podcastScriptOp.build({ source: lecture, length: 'quick', style: 'chat' }, ctx))).toContain(quotePrompt('a line').trim());
    expect(ask(videoScriptOp.build({ source: lecture, length: 'short' }, ctx))).toContain(quotePrompt('a scene').trim());
    expect(ask(podcastScriptOp.build({ source: { prompt: 'osmosis' }, length: 'quick', style: 'chat' }, ctx))).not.toContain('WHERE THE LECTURE');
    expect(ask(videoScriptOp.build({ source: { prompt: 'osmosis' }, length: 'short' }, ctx))).not.toContain('WHERE THE LECTURE');
  });
});
