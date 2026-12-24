import { describe, expect, it } from 'vitest';
import { answerTo, chanceText, facesOf, fraction, outcomeOf, parseChance, saidKeys, throwAll, wrongChance, type Chance } from '../../shared/chance';
import { LESSON_EXAMPLES, fullLesson } from '../../shared/examples/lessons';
import { CHANCE_EXAMPLE, SIX_LESSON } from '../../shared/examples/six';
import { LOCALES } from '../../shared/locales';
import { parseBeats } from '../../shared/speech';
import { chanceOf, prepareLesson, sceneBeats, stageAt, type LessonScript } from '../../shared/videoLesson';

const read = (text: string): Chance => { const r = parseChance(text); if ('error' in r) throw new Error(`${text}: ${r.error}`); return r.chance; };
const error = (text: string) => { const r = parseChance(text); return 'error' in r ? r.error : ''; };
const COIN = 'coin H "heads", T "tails"', BAG = 'bag 3 R "red", 1 B "blue"';
const counts = (c: Chance, n = c.throws) => { const k = c.outcomes.map(() => 0); throwAll(c).slice(0, n).forEach((x) => { k[outcomeOf(c, x)]++; }); return k; };

describe('reading what is thrown', () => {
  it('reads what an AI writes, and writes it one way', () => {
    expect(chanceText(read('a die; 1,000 rolls'))).toBe('die; 1000 throws');
    expect(chanceText(read('Coin: H "heads" , T "tails"; 10 flips; came: HHTH'))).toBe(`${COIN}; 10 throws; came H H T H`);
    expect(chanceText(read('2 dice; 36 times'))).toBe('2 dice; 36 throws');
    expect(chanceText(read('bag 3 א "אדום; כהה", 1 כ "כחול"; 40 draws'))).toBe('bag 3 א "אדום; כהה", 1 כ "כחול"; 40 throws');
  });
  it.each([
    ['die', 'how often'], ['die; 20000 throws', '10000'], ['4 dice; 10 throws', '1 to 3 dice'], ['12 coins "heads"; 5 throws', '2 to 10 coins'], ['coin; 5 throws', 'it must be'], ['coin H "heads"; 5 throws', 'two sides'],
    ['bag 3 R "red", 2 R "rose"; 5 throws', 'letter of its own'], ['bag 30 R "red", 2 B "blue"; 5 throws', '2 to 20'], ['wheel; 5 throws', 'it must be'], ['die; 5 throws; came 1 7', "can't come"], ['die; 2 throws; came 1 2 3', 'at most 2'], ['2 dice; 5 throws; came 7', 'only one coin'],
  ])('%s', (text, why) => expect(error(text)).toContain(why));
});

describe('the chances', () => {
  // Worked out by hand.
  it.each([
    ['die; 1 throw', [1, 1, 1, 1, 1, 1], 6], ['2 dice; 1 throw', [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1], 36], ['3 dice; 1 throw', [1, 3, 6, 10, 15, 21, 25, 27, 27, 25, 21, 15, 10, 6, 3, 1], 216],
    ['4 coins "heads"; 1 throw', [1, 4, 6, 4, 1], 16], [`${BAG}; 1 throw`, [3, 1], 4],
  ])('%s', (text, ways, total) => { const c = read(text); expect(c.outcomes.map((o) => o.ways)).toEqual(ways); expect(c.total).toBe(total); });
  it('checks what is said about them', () => {
    const two = read('2 dice; 1 throw'), ten = read('10 coins "heads"; 1 throw');
    for (const ok of ['7=1/6', '7=6/36, 12=1/36', '7=16.7%', '7=17%', '7=0.167', '7>6', '2<3', '2=12', '7=1 in 6']) expect(wrongChance(two, ok.replace('2=12', '2=1/36')), ok).toBe(null);
    expect(wrongChance(ten, '5=24.6%')).toBe(null);
    expect(wrongChance(read(`${COIN}; 1 throw`), 'h=1/2, T=50%')).toBe(null);
    expect(wrongChance(two, '7=1/11')).toBe('the chance of 7 is 1/6, not 1/11');
    expect(wrongChance(two, '7=16.9%')).toContain('not 16.9%');
    expect(wrongChance(two, '6>7')).toContain('is false');
    expect(wrongChance(two, '1=1/36')).toContain("can't come");
    expect(wrongChance(two, 'seven')).toContain("can't be checked");
    expect(saidKeys('7=1/6, 12=1/36')).toEqual(['7', '1/6', '12', '1/36']);
    expect(fraction(6, 36)).toBe('1/6');
  });
  it('knows which option is right', () => {
    const die = read('die; 1 throw'), two = read('2 dice; 1 throw');
    const six = answerTo(die, '6')!;
    expect(['1 in 6', '1 מתוך 6', '1 из 6: как всегда', '$\\frac{1}{6}$', '16.7%', '1 in 2', '10 in 11', 'never'].map(six.says)).toEqual([true, true, true, true, true, false, false, false]);
    expect(['7', '12', '17', 'All sums'].map(answerTo(two, 'most')!.says)).toEqual([true, false, false, false]);
    expect(answerTo(die, 'most')).toBe(null);
    expect(answerTo(read(`${BAG}; 1 throw`), 'most')!.says('Red')).toBe(true);
  });
});

describe('the throws', () => {
  const THINGS = ['die', '2 dice', '3 dice', COIN, '10 coins "heads"', BAG];
  it.each(THINGS)('%s: a longer run goes on with the shorter one, and comes close to the chances', (thing) => {
    const short = read(`${thing}; 100 throws`), long = read(`${thing}; 10000 throws`);
    expect(throwAll(long).slice(0, 100)).toEqual(throwAll(short));
    counts(long).forEach((n, i) => expect(Math.abs(n / 10_000 - long.outcomes[i].ways / long.total)).toBeLessThan(0.012));
    // A few throws don't look like the chances: that is what a lesson shows with them.
    const few = counts(read(`${thing}; 10 throws`));
    expect(few.some((n, i) => Math.abs(n / 10 - long.outcomes[i].ways / long.total) > 0.05)).toBe(true);
  });
  it('a story comes first, and chance goes on from there', () => {
    const c = read('die; 5000 throws; came 2 5 1 4 3 3 1 5 2 4'), all = throwAll(c);
    expect(all.slice(0, 10).map((x) => facesOf(c, x)[0])).toEqual([2, 5, 1, 4, 3, 3, 1, 5, 2, 4]);
    expect(Math.abs(counts(c)[5] / 5000 - 1 / 6)).toBeLessThan(0.012);
    const b = read(`${BAG}; 4 throws; came B B R B`);
    expect(throwAll(b).map((x) => outcomeOf(b, x))).toEqual([1, 1, 0, 1]);
  });
  it('the faces that lie there add up to what is counted', () => {
    const c = read('3 dice; 500 throws');
    for (const x of throwAll(c)) { const f = facesOf(c, x); expect(f.every((y) => y >= 1 && y <= 6)).toBe(true); expect(c.outcomes[outcomeOf(c, x)].key).toBe(String(f[0] + f[1] + f[2])); }
  });
});

describe('the lesson about the six', () => {
  it.each(LOCALES)('has nothing to correct (%s)', (locale) => {
    const { lesson, problems } = prepareLesson(fullLesson(SIX_LESSON[locale]), locale);
    expect(problems).toEqual([]);
    expect(lesson.scenes.map((s) => s.kind)).toEqual(['hook', 'chance', 'question', 'chance', 'math', 'question', 'chance', 'recap']);
    expect(lesson.cards).toHaveLength(3);
    // The story of the first ten goes on into the long run.
    expect(lesson.scenes[3].items.every((it) => chanceOf(it.text)!.came.length === 10)).toBe(true);
  });
  it('says what is true', () => {
    expect((5 / 6) ** 10).toBeCloseTo(1 / 6, 1);
    const c = chanceOf(prepareLesson(fullLesson(SIX_LESSON.en), 'en').lesson.scenes[3].items[2].text)!, shares = counts(c).map((n) => n / 10_000);
    expect(shares.every((x) => Math.abs(x - 1 / 6) < 0.006)).toBe(true);
    // "The columns move towards their lines."
    expect(Math.max(...counts(c, 300).map((n) => Math.abs(n / 300 - 1 / 6)))).toBeLessThan(0.05);
  });
  const withScenes = (change: (s: typeof CHANCE_EXAMPLE) => void) => {
    const scenes = structuredClone(CHANCE_EXAMPLE); change(scenes);
    const base = fullLesson(LESSON_EXAMPLES.en);
    return prepareLesson({ ...base, scenes: [base.scenes[0], ...fullLesson({ ...LESSON_EXAMPLES.en, scenes }).scenes, ...base.scenes.slice(1)] } as LessonScript, 'en').problems.join('\n');
  };
  it('finds what an AI gets wrong', () => {
    expect(withScenes((s) => { s[0].say = s[0].say.replace('{chance 6=1/6}', '{chance 6=1/2}'); })).toContain('the chance of 6 is 1/6, not 1/2');
    expect(withScenes((s) => { s[1].question!.correctIndex = 1; })).toContain('the answer is 1/6');
    expect(withScenes((s) => { s[1].question!.check = 'chance most'; })).toContain('no single answer');
    expect(withScenes((s) => { s[1].question!.check = 'chance 6>5'; })).toContain('is false');
    expect(withScenes((s) => { s[0].items![0].text = 'a wheel; 10 throws'; })).toContain("can't be thrown");
    expect(withScenes((s) => { s[2].items![2].text = '2 dice; 10000 throws'; })).toContain('another thing');
    expect(withScenes((s) => { s[2].items![1].text = 'die; 5 throws'; })).toContain('more throws');
    expect(withScenes((s) => { s[0].items![0].note = ''; })).toContain('needs a "note"');
  });
  it('the voice names the chances, and the picture knows which', () => {
    const s = prepareLesson(fullLesson(SIX_LESSON.en), 'en').lesson.scenes[6], beats = sceneBeats(s), end = stageAt(s, beats, beats.length - 1, beats.at(-1)!.cues.length);
    expect(end.said).toBe('7=1/6, 12=1/36');
    expect(['two', 'throw', 'chance'].every((x) => end.shown.has(x))).toBe(true);
    expect(parseBeats('{chance 7=1/6, 12=1/36} Look.')[0].cues[0]).toMatchObject({ id: 'chance', claim: '7=1/6, 12=1/36' });
  });
});
