import { describe, expect, it } from 'vitest';
import { COIN_LESSON, TRADE_EXAMPLE } from '../../shared/examples/coin';
import { LESSON_EXAMPLES, fullLesson, type LessonDraft } from '../../shared/examples/lessons';
import { LOCALES } from '../../shared/locales';
import { isHappy, parseTraders, playTrade, readTradeCheck, stepTrade, tradeAnswer, tradersText } from '../../shared/trade';
import { prepareLesson, type LessonScript } from '../../shared/videoLesson';

const MARKET = 'A "Mia" fish > shoe, B "Ben" bread > fish, C "Zoe" shoe > bread';
const hands = (lines: string[]) => playTrade(lines).map((f) => f.people.map((p) => `${p.has.map((g) => g.what).join('+')}${p.coins.length}`).join(' '));
const no = (from: string, step: string) => { const r = stepTrade(playTrade([from])[0].people, step); return 'error' in r ? r.error : null; };

describe('people who swap and buy', () => {
  it('one coin goes around, everybody is happy, and it is back where it was', () => {
    const lines = [MARKET, 'ask A C no', 'coin A 1', 'buy A C', 'buy C B', 'buy B A'];
    expect(hands(lines)).toEqual(['fish0 bread0 shoe0', 'fish0 bread0 shoe0', 'fish1 bread0 shoe0', 'shoe+fish0 bread0 1', 'shoe+fish0 1 bread0', 'shoe1 fish0 bread0']);
    expect(playTrade(lines).at(-1)!.people.every(isHappy)).toBe(true);
    // The same thing stays the same one, also in other hands.
    expect(playTrade(lines).at(-1)!.people.map((p) => p.has[0].id)).toEqual(['C', 'A', 'B']);
  });
  it('swaps, and goes on from any moment written as a line', () => {
    expect(hands(['A "Mia" fish > shoe, B "Zoe" shoe > fish', 'ask A B yes', 'swap A B'])).toEqual(['fish0 shoe0', 'fish0 shoe0', 'shoe0 fish0']);
    const middle = playTrade([MARKET, 'coin A 1', 'buy A C']).at(-1)!.people;
    expect(tradersText(middle)).toBe('A "Mia" shoe+fish > shoe, B "Ben" bread > fish, C "Zoe" - > bread 1');
    expect(hands([`${tradersText(middle)} | buy C B`, 'buy B A'])).toEqual(['shoe+fish0 1 bread0', 'shoe1 fish0 bread0']);
  });
  it('says what is wrong', () => {
    expect(no(MARKET, 'ask A C yes')).toContain('the answer is "no"');
    expect(no(MARKET, 'ask A C')).toContain('say whether');
    expect(no(MARKET, 'buy A C')).toContain('no coin');
    expect(no(MARKET, 'swap A D')).toContain('two different people');
    expect(no(MARKET, 'coin A 9')).toContain('at most 3');
    expect(no(MARKET, 'give A B')).toContain('write "ask');
    const bad = (t: string) => { const r = parseTraders(t); return 'error' in r ? r.error : null; };
    expect(bad('A "Mia" unicorn > shoe, B "Ben" bread > fish')).toContain('no picture "unicorn"');
    expect(bad('A "Mia" fish > shoe')).toContain('2 to 4');
    expect(bad('A "Mia" fish > shoe, A "Ben" bread > fish')).toContain('letter of their own');
  });
  it('knows the answer to a question', () => {
    expect(readTradeCheck('trade wants fish')).toEqual({ next: false, wants: 'fish' });
    expect(readTradeCheck('next trade coin')).toEqual({ next: true, wants: null });
    expect(readTradeCheck('herd R')).toBeNull();
    const all = playTrade([MARKET, 'coin A 1', 'buy A C']);
    expect([tradeAnswer(all[0].people, 'fish'), tradeAnswer(all[0].people, null), tradeAnswer(all[2].people, null), tradeAnswer(all[2].people, 'shoe')]).toEqual(['Ben', null, 'Zoe', null]);
  });
});

describe('the lesson about money', () => {
  it.each(LOCALES)('has nothing to correct, and ends with everybody happy (%s)', (locale) => {
    const { lesson, problems } = prepareLesson(fullLesson(COIN_LESSON[locale]), locale);
    expect(problems).toEqual([]);
    const last = lesson.scenes.findLast((s) => s.kind === 'trade')!, end = playTrade(last.items.map((x) => x.text)).at(-1)!.people;
    expect(end.every(isHappy)).toBe(true);
    expect(end[0].coins).toHaveLength(1);
  });
  const problems = (change: (s: LessonDraft['scenes']) => void) => {
    const scenes = structuredClone(TRADE_EXAMPLE); change(scenes);
    const base = fullLesson(LESSON_EXAMPLES.en);
    return prepareLesson({ ...base, scenes: [base.scenes[0], ...fullLesson({ ...LESSON_EXAMPLES.en, scenes }).scenes, ...base.scenes.slice(1)] } as LessonScript, 'en').problems.join('\n');
  };
  it('finds what an AI gets wrong', () => {
    expect(problems(() => {})).toBe('');
    expect(problems((s) => { s[1].question!.correctIndex = 1; })).toContain('the answer is Ben');
    expect(problems((s) => { s[1].question!.check = 'trade wants cake'; })).toContain('not exactly one person');
    expect(problems((s) => { s[0].items![1].text = 'ask A C yes'; })).toContain('Correct what you say');
    expect(problems((s) => { s[0].say = s[0].say.replace('{ask}', ''); })).toContain('put the cues of all steps');
    expect(problems((s) => { s[2].items![1].text = 'buy B C'; })).toContain('no coin to pay');
    expect(problems((s) => { s[0].items![0].text = 'three people'; })).toContain("can't be drawn");
  });
});
