import { describe, expect, it } from 'vitest';
import { BAD_TALK, PODCAST_EXAMPLES, PODCAST_EXAMPLE_STYLE } from '../../shared/examples/podcasts';
import { THINK_MS, gapBefore, preparePodcast, wordRange, PodcastScriptSchema, type PodcastLine, type PodcastScript } from '../../shared/podcast';
import { checkEquation } from '../../shared/videoLesson';
import { TONES, directed } from '../../shared/tone';
import { LOCALES, type Locale } from '../../shared/locales';

const check = (script: PodcastScript, locale: Locale, more = {}) => preparePodcast(script, { locale, length: 'quick', style: PODCAST_EXAMPLE_STYLE[locale], ...more });
const change = (locale: Locale, edit: (lines: PodcastLine[]) => PodcastLine[]): PodcastScript => ({ ...PODCAST_EXAMPLES[locale], lines: edit(PODCAST_EXAMPLES[locale].lines.map((l) => ({ ...l }))) });

describe.each(LOCALES)('the example episode (%s)', (locale) => {
  const script = PODCAST_EXAMPLES[locale];
  it('passes its own checks and changes nothing but the defaults', () => {
    const { problems, usable, script: out } = check(script, locale);
    expect(problems).toEqual([]);
    expect(usable).toBe(true);
    expect(out.lines.map((l) => l.text)).toEqual(script.lines.map((l) => l.text));
    expect(PodcastScriptSchema.safeParse(script).success).toBe(true);
  });
  it('only claims calculations that are true and can be computed', () => {
    for (const l of script.lines) if (l.check) expect(checkEquation(l.check), l.check).toBe(true);
  });
  it('is about two minutes long', () => {
    const [from, to] = wordRange('quick', locale);
    const n = script.lines.map((l) => l.text).join(' ').split(/\s+/).length;
    expect(n).toBeGreaterThan(from * 0.85);
    expect(n).toBeLessThan(to * 1.25);
  });
  it('says how some lines are said, and keeps it', () => {
    const tones = script.lines.map((l) => l.tone).filter(Boolean);
    expect(tones.length).toBeGreaterThan(script.lines.length / 6);
    expect(tones.length).toBeLessThan(script.lines.length / 2);
    expect(new Set(tones).size).toBeGreaterThanOrEqual(4);
    expect(check(script, locale).script.lines.map((l) => l.tone)).toEqual(script.lines.map((l) => l.tone));
  });
  it('a generated-sounding version is caught', () => {
    const [hello, praise, agree, sum] = BAD_TALK[locale];
    const bad = change(locale, (ls) => [{ speaker: 0, text: hello, chapter: 'x' }, { speaker: 1, text: praise, chapter: '' }, { speaker: 0, text: agree, chapter: '' }, { speaker: 1, text: sum, chapter: '' }, { speaker: 0, text: agree, chapter: '' }, ...ls]);
    const text = check(bad, locale).problems.join('\n');
    expect(text).toContain('greeting');
    expect(text).toContain('Stock phrases');
    expect(text).toContain('start by agreeing');
    expect(text).toContain('is said 2 times');
  });
});

describe('how a line is said', () => {
  it('an unknown tone is left out, and the same one twice in a row by one host counts once', () => {
    const odd = PodcastScriptSchema.parse({ ...PODCAST_EXAMPLES.en, lines: PODCAST_EXAMPLES.en.lines.map((l) => ({ ...l, tone: 'screaming' })) });
    expect(odd.lines.every((l) => l.tone === '')).toBe(true);
    const giggles = check(change('en', (ls) => ls.map((l, i) => ({ ...l, tone: i < 6 ? 'laugh' as const : undefined }))), 'en').script.lines;
    expect(giggles.slice(0, 6).map((l) => l.tone)).toEqual(['laugh', 'laugh', undefined, undefined, undefined, undefined]);
  });
  it('too much acting is sent back', () => {
    const ham = change('en', (ls) => ls.map((l, i) => ({ ...l, tone: (['laugh', 'surprise', 'excited'] as const)[i % 3] })));
    expect(check(ham, 'en').problems.join()).toContain('have a "tone"');
  });
  it('a direction goes only to a voice that follows it, never to one that would read it out', () => {
    expect(directed('Ha! Cramming wins.', 'laugh', 'elevenlabs/eleven-v4-turbo')).toBe('[laughing] Ha! Cramming wins.');
    expect(directed('Hello.', '', 'elevenlabs/eleven-v4-turbo')).toBe('Hello.');
    for (const model of ['elevenlabs/eleven-flash-v2.5', 'elevenlabs/eleven-multilingual-v2', 'inworld/inworld-tts-2']) expect(directed('Ha!', 'laugh', model)).toBe('Ha!');
    expect(TONES.filter((x) => x).every((x) => directed('a', x, 'eleven_v3') !== 'a')).toBe(true);
  });
});

describe('podcast checks', () => {
  it('a false calculation or the wrong language is never usable', () => {
    const lie = change('ru', (ls) => ls.map((l) => (l.check?.startsWith('1200') ? { ...l, check: '1200 * 20/100 = 200' } : l)));
    expect(check(lie, 'ru')).toMatchObject({ usable: false });
    expect(check(lie, 'ru').problems[0]).toContain('is false');
    expect(check(PODCAST_EXAMPLES.en, 'he').usable).toBe(false);
    // Something the checker can't compute is not called false.
    expect(check(change('en', (ls) => ls.map((l, i) => (i ? l : { ...l, check: 'four readings = one night' }))), 'en').usable).toBe(true);
  });
  it('hears a false sum in what a host says, unless somebody puts it right', () => {
    const say = (...texts: string[]) => check(change('ru', (ls) => ls.map((l, i) => (texts[i - 3] ? { ...l, text: texts[i - 3], check: '' } : l))), 'ru');
    const { problems, usable } = say('Семью восемь — пятьдесят четыре, это я помню.', 'Ну ладно.');
    expect(problems[0]).toContain('Line 4: a calculator says that');
    expect(problems[0]).toContain('is 56, not 54');
    expect(usable).toBe(true);
    expect(say('Семью восемь — пятьдесят четыре, это я помню.', 'Пятьдесят шесть!').problems.join()).not.toContain('calculator');
  });
  it('a lecture with a listener is not a conversation', () => {
    const lecture = change('en', (ls) => ls.map((l, i) => (l.speaker ? { ...l, text: `Point ${i}: ${'The brain stores what it uses and lets go of the rest over time. '.repeat(7)}` } : { ...l, text: 'Go on.' })));
    const { problems, script } = check(lecture, 'en');
    expect(problems.join('\n')).toMatch(/Daniel does \d+% of the talking/);
    expect(problems.join('\n')).toContain('is a speech of');
    // Even then the transcript is cut into readable turns.
    expect(Math.max(...script.lines.map((l) => l.text.split(' ').length))).toBeLessThanOrEqual(55);
  });
  it('counts openers, names, missing questions and missing length', () => {
    const tics = change('en', (ls) => ls.map((l, i) => ({ ...l, pace: '' as const, text: i % 3 ? l.text : `So wait, Maya, ${l.text}` })));
    const text = check(tics, 'en', { length: 'long' }).problems.join('\n');
    expect(text).toContain('begin with "so wait"');
    expect(text).toContain('names');
    expect(text).toContain('No question for the listener');
    expect(text).toMatch(/Only \d+ words/);
  });
  describe('answers the listener can choose from', () => {
    const line = (locale: Locale, edit: (l: PodcastLine) => PodcastLine) => {
      const at = PODCAST_EXAMPLES[locale].lines.findIndex((l) => l.guess);
      const out = check(change(locale, (ls) => ls.map((l, i) => (i === at ? edit(l) : l))), locale);
      return { guess: out.script.lines[at].guess, problems: out.problems.join('\n'), usable: out.usable };
    };
    it.each(LOCALES)('the examples keep theirs, with the reply that belongs to each (%s)', (locale) => {
      const before = PODCAST_EXAMPLES[locale].lines.find((l) => l.guess)!.guess!;
      const { guess } = line(locale, (l) => l);
      expect(guess!.options[guess!.answer]).toBe(before.options[before.answer]);
      for (const [i, o] of before.options.entries()) expect(guess!.replies[guess!.options.indexOf(o)]).toBe(before.replies[i]);
    });
    it('numbers go by size, so the right one isn’t always first', () => {
      const { guess } = line('ru', (l) => ({ ...l, guess: { options: ['1500 ₽', '500 ₽', '1 975 ₽'], answer: 0, replies: ['а', 'б', 'в'] } }));
      expect(guess).toEqual({ options: ['500 ₽', '1500 ₽', '1 975 ₽'], answer: 1, replies: ['б', 'а', 'в'] });
    });
    it('is dropped, and sent back, when the maths says another one is right', () => {
      const { guess, problems, usable } = line('ru', (l) => ({ ...l, guess: { ...l.guess!, answer: 0 } }));
      expect(guess).toBeUndefined();
      expect(problems).toContain('says another option');
      // The episode itself is still right, so the student gets it without the choices.
      expect(usable).toBe(true);
    });
    it.each([
      ['the same answer twice', { options: ['Yes', 'yes!'], answer: 0, replies: ['a', 'b'] }, 'different answers'],
      ['an answer that isn’t there', { options: ['Yes', 'No'], answer: 2, replies: ['a', 'b'] }, 'counted from 0'],
      ['a reply missing', { options: ['Yes', 'No'], answer: 0, replies: ['a'] }, 'one reply for each'],
    ])('is dropped with %s', (_, guess, words) => {
      const out = line('en', (l) => ({ ...l, guess }));
      expect(out.guess).toBeUndefined();
      expect(out.problems).toContain(words);
    });
    it('a script without any is asked for one, and a broken one doesn’t lose the episode', () => {
      expect(line('en', ({ guess: _, ...l }) => l).problems).toContain('answers to choose from');
      expect(PodcastScriptSchema.parse({ ...PODCAST_EXAMPLES.en, lines: PODCAST_EXAMPLES.en.lines.map((l) => ({ ...l, guess: 'yes' })) }).lines[0].guess).toBeNull();
    });
  });
  it('directions for actors are not read aloud', () => {
    const acted = change('en', (ls) => ls.map((l, i) => (i === 1 ? { ...l, text: '[laughs] What’s a *leans in* ribosome?' } : i === 2 ? { ...l, text: '(sighs) It’s small.' } : l)));
    const { script } = check(acted, 'en');
    expect(script.lines[1].text).toBe('What’s a ribosome?');
    expect(script.lines[2].text).toBe('It’s small.');
  });
  it('pauses fit what happens, and time to think does not shrink with the speed', () => {
    const l = (speaker: number, pace?: PodcastLine['pace'], chapter = ''): PodcastLine => ({ speaker, text: 'x', chapter, pace });
    const lines = [l(0), l(1, 'quick'), l(0), l(1, 'beat'), l(0, ''), l(0), l(1, 'think'), l(0, '', 'New')];
    const g = lines.map((_, i) => gapBefore(lines, i));
    expect(g[0]).toBe(0);
    expect(g[1]).toBeLessThan(g[2]);
    expect(g[2]).toBeLessThan(g[5]);
    expect(g[5]).toBeLessThan(g[3]);
    expect(g[3]).toBeLessThan(g[7]);
    expect(gapBefore(lines, 6, 2)).toBe(THINK_MS);
    expect(gapBefore(lines, 3, 2)).toBe(g[3] / 2);
  });
});
