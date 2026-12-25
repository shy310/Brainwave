import { describe, expect, it } from 'vitest';
import { LESSON_EXAMPLES, fullLesson, type LessonDraft } from '../../shared/examples/lessons';
import { MARKET_EXAMPLE, TICKETS_LESSON } from '../../shared/examples/tickets';
import { LOCALES } from '../../shared/locales';
import { balance, gap, parsePrices, priceIn, readMarketCheck, sells, wants, wrongMarket } from '../../shared/market';
import { marketOf, prepareLesson, sceneBeats, sceneText, stageAt, type LessonScript } from '../../shared/videoLesson';

const concert = { buyers: [10, 9, 8, 7, 6, 5, 4, 3], sellers: [0, 0, 0, 0] };

describe('a market', () => {
  it('counts who buys, who goes without and what is left over', () => {
    expect([3, 5, 7, 10, 11].map((p) => wants(concert, p))).toEqual([8, 6, 4, 1, 0]);
    expect([3, 5, 7, 10].map((p) => gap(concert, p))).toEqual([4, 2, 0, -3]);
    expect(balance(concert)).toEqual([7]);
    // Sellers who want something for it: more of them come when the price is higher.
    const apples = { buyers: [9, 8, 7, 6, 5], sellers: [2, 4, 6, 7, 9] };
    expect([3, 6, 9].map((p) => sells(apples, p))).toEqual([1, 3, 5]);
    // A price below everybody fits nobody: nothing wanted and nothing for sale is no balance.
    expect(balance({ buyers: [2, 3], sellers: [5, 6] })).toEqual([]);
  });
  it('reads prices and cues, and nothing that only looks like them', () => {
    expect(parsePrices('10, 9;8 7')).toEqual([10, 9, 8, 7]);
    for (const no of ['5', '1.5 2', '21 3', '-1 3', 'ten nine', '1 2 3 4 5 6 7 8 9 10 11 12 13']) expect(parsePrices(no), no).toBeNull();
    expect(['p0', 'p20', 'p21', 'x7', 'p'].map(priceIn)).toEqual([0, 20, null, null, null]);
    expect(readMarketCheck('market short 5')).toEqual({ what: 'short', at: 5 });
    expect(readMarketCheck('Market price')).toEqual({ what: 'price', at: 0 });
    expect(['market', 'market short', 'market fits 3', 'walk at 3'].map(readMarketCheck)).toEqual([null, null, null, null]);
  });
  it('checks the answer of a question', () => {
    const ask = (check: string, options: string[], right = 0, m: typeof concert | null = concert) => wrongMarket(readMarketCheck(check)!, m, options, right);
    expect(ask('market short 5', ['2', '4', '0'])).toBeNull();
    expect(ask('market short 5', ['2', '4', '0'], 1)).toContain('the answer is 2');
    expect(ask('market left 10', ['3 seats', '1 seat'])).toBeNull();
    expect(ask('market price', ['7 coins', '10 coins'])).toBeNull();
    // At 11 or 12 nobody buys; two options that are both right are no question.
    expect(ask('market price', ['7', '8'], 0, { buyers: [9, 8, 5], sellers: [0, 0] })).toContain('only one');
    expect(ask('market price', ['7', '8'], 0, { buyers: [8, 8, 8], sellers: [0, 0] })).toContain('no whole price');
    expect(ask('market wants 5', ['6', '4'], 0, null)).toContain('no market before it');
  });
});

describe('the lesson about the tickets', () => {
  it.each(LOCALES)('has nothing to correct, and what the voice counts is true (%s)', (locale) => {
    const { lesson, problems } = prepareLesson(fullLesson(TICKETS_LESSON[locale]), locale);
    expect(problems).toEqual([]);
    expect(lesson.scenes.map((s) => s.kind)).toEqual(['hook', 'market', 'question', 'market', 'question', 'market', 'question', 'market', 'compare', 'list', 'recap']);
    const markets = lesson.scenes.filter((s) => s.kind === 'market');
    // One scale for all of them, or a line that moved could look the same.
    expect(new Set(markets.map((s) => String(s.scale))).size).toBe(1);
    const said = (i: number, price: number) => gap(marketOf(markets[i]), price);
    expect([said(0, 3), said(1, 5), said(1, 10), said(1, 7)]).toEqual([4, 2, -3, 0]);
    expect([said(2, 7), said(2, 10), said(3, 10), said(3, 8)]).toEqual([3, 0, -2, 0]);
    expect(sceneText(markets[0])).toContain(locale === 'ar' ? '10، 9' : '10, 9');
    // The picture beside the first question still shows the old price, not the answer.
    const beats = sceneBeats(markets[0]);
    expect([...stageAt(markets[0], beats, beats.length - 1, 99).shown]).toEqual(['buyers', 'sellers', 'p3']);
    const later = sceneBeats(markets[1]);
    expect([...stageAt(markets[1], later, later.length - 1, 99).shown].filter((x) => priceIn(x) !== null)).toEqual(['p7']);
  });
  const problems = (change: (s: LessonDraft['scenes']) => void) => {
    const scenes = structuredClone(MARKET_EXAMPLE); change(scenes);
    const base = fullLesson(LESSON_EXAMPLES.en);
    return prepareLesson({ ...base, scenes: [base.scenes[0], ...fullLesson({ ...LESSON_EXAMPLES.en, scenes }).scenes, ...base.scenes.slice(1)] } as LessonScript, 'en').problems.join('\n');
  };
  it('finds what an AI gets wrong', () => {
    expect(problems((s) => { s[1].question!.correctIndex = 1; })).toContain('the answer is 2');
    expect(problems((s) => { s[0].items![0].text = '10 9 25'; })).toContain("can't be drawn");
    expect(problems((s) => { s[0].items!.pop(); })).toContain('needs an item with the id "buyers"');
    expect(problems((s) => { s[0].say = '{buyers} {sellers} Look {p3} here {hall} now.'; })).toContain("{hall} isn't in this market");
    expect(problems((s) => { s[0].say = '{buyers} {sellers} Look here now.'; })).toContain('there is no price');
  });
});
