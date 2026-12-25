import { describe, expect, it } from 'vitest';
import { BENCH_LEVELS, DARES, DARE_IDS, GUESSES, PER_ROUND, change, nextGuesses, outcomeOf, read, type Doing } from '../../shared/bench';
import { circuitText, partsOf, solve } from '../../shared/circuit';
import { LOCALES } from '../../shared/locales';
import { LIGHTS_TEXTS } from '../../src/features/game/lightsTexts';

const after = (text: string, what: Doing, part: string) => { const c = change(read(text), { do: what, part }); return c && circuitText(c); };

describe('changing a circuit', () => {
  it.each<[string, Doing, string, string | null]>([
    ['6V: A', 'row', 'A', '6V: A=10 + B=10'], ['6V: A', 'side', 'A', '6V: A=10 | B=10'], ['6V: A + B', 'side', 'B', '6V: A=10 + (B=10 | C=10)'], ['6V: A | B', 'row', 'B', '6V: A=10 | (B=10 + C=10)'],
    ['6V: A + B', 'out', 'B', '6V: A=10 + B=10 out'], ['6V: A + B out', 'in', 'B', '6V: A=10 + B=10'], ['6V: A + S closed', 'open', 'S', '6V: A=10 + S open'], ['6V: A + S open', 'close', 'S', '6V: A=10 + S closed'],
    ['6V: A + (B | C)', 'away', 'C', '6V: A=10 + B=10'], ['6V: A + (B | C)', 'away', 'A', '6V: B=10 | C=10'], ['6V: B', 'row', 'B', '6V: B=10 + A=10'], ['6V: A', 'switch', 'A', '6V: A=10 + S closed'],
    ['6V: A', 'away', 'A', null], ['6V: A | B | C', 'side', 'A', null], ['6V: A + B + C + D', 'row', 'A', null],
  ])('%s, %s %s', (text, what, part, wanted) => { expect(after(text, what, part)).toBe(wanted); });
  it('whatever a student does, there is always a circuit that can be drawn and solved', () => {
    const all: Doing[] = ['out', 'row', 'side', 'wire', 'switch', 'open', 'close', 'in', 'away'];
    let seed = 7, c = read('6V: A');
    const random = (n: number) => { seed = (seed * 48271) % 2147483647; return seed % n; };
    for (let i = 0; i < 1500; i++) {
      const parts = partsOf(c.net), next = change(c, { do: all[random(all.length)], part: parts[random(parts.length)].id });
      if (!next) continue;
      c = next;
      expect(new Set(partsOf(c.net).map((p) => p.id)).size).toBe(partsOf(c.net).length);
      expect(circuitText(read(circuitText(c)))).toBe(circuitText(c));
      for (const f of solve(c).parts.values()) expect(Number.isFinite(f.amps) && f.amps >= 0).toBe(true);
    }
  });
});

describe('the guesses', () => {
  // Worked out by hand, not by the program that is tested here.
  const BY_HAND: Record<string, string> = {
    rowOut: 'none', sideOut: 'same', rowAdd: 'less', sideAdd: 'same', threeOut: 'same', middleOut: 'none', switchOther: 'same', switchOwn: 'none',
    batterySide: 'more', batteryRow: 'less', rowThird: 'less', wireOther: 'more', wireOwn: 'none', pairOut: 'none', pairOther: 'same', branchLonger: 'less', branchOther: 'same',
    mixedFewer: 'less', mixedBack: 'more', mixedHelper: 'more', mixedShared: 'less', mixedAround: 'none', mixedShorter: 'more', mixedLeft: 'more', batteryFewer: 'less',
  };
  it.each(Object.keys(GUESSES))('%s has the right answer', (id) => {
    const o = outcomeOf(GUESSES[id]);
    expect(o.answer).toBe(BY_HAND[id]);
    expect(solve(o.after).short || solve(o.before).short).toBe(false);
    if (o.reason === 'own') expect(o.volts).toEqual([6, 6]);
  });
  it('no answer is right most of the time', () => {
    for (const level of BENCH_LEVELS) {
      const list = Object.values(GUESSES).filter((x) => x.level === level).map((x) => outcomeOf(x).answer);
      expect(list.length).toBeGreaterThan(PER_ROUND);
      for (const a of new Set(list)) expect(list.filter((x) => x === a).length / list.length).toBeLessThanOrEqual(0.63);
    }
  });
  it('what was wrong comes back first', () => {
    const easy = Object.keys(GUESSES).filter((id) => GUESSES[id].level === 'easy'), left = easy.slice(0, 2);
    for (let i = 0; i < 20; i++) { const next = nextGuesses('easy', easy.slice(2)); expect(next).toHaveLength(PER_ROUND); expect(next).toEqual(expect.arrayContaining(left)); expect(new Set(next).size).toBe(PER_ROUND); }
  });
  it.each(LOCALES)('every sentence is whole (%s)', (locale) => {
    const tx = LIGHTS_TEXTS[locale];
    for (const g of Object.values(GUESSES)) {
      const o = outcomeOf(g), said = `${tx.happens[g.change.do as 'out'](g.change.part, o.fresh ?? '')} ${tx.why[o.reason]({ ask: g.ask === 'battery' ? '' : g.ask, part: g.change.part, fresh: o.fresh ?? '', from: '1 A', to: '2 A', volts: '6 V' })}`;
      expect(said).not.toMatch(/undefined| {2}|battery ,/);
      if (g.ask === 'battery') expect(['longer', 'fewer', 'paths']).toContain(o.reason);
    }
  });
});

describe('the dares', () => {
  const YES: Record<string, string[]> = {
    dimmer: ['6V: A + B', '3V: A + B + C'], full: ['6V: A | B', '1.5V: A | B | C'], boss: ['6V: A + (B | C)'], onlyOne: ['6V: A | (B + S open)', '6V: (A + S open) | B | C'],
    around: ['6V: A + (B | wire)'], triple: ['6V: A | B | C', '3V: A | B | C'],
  };
  const NO: Record<string, string[]> = {
    dimmer: ['6V: A', '6V: A | B', '6V: A + B out', '6V: A + (B | C)'], full: ['6V: A + B', '6V: A | B out'], boss: ['6V: A | (B + C)', '6V: A + B + C', '6V: A + (B | C out)'], onlyOne: ['6V: A + S open', '6V: A | (B + S closed)', '6V: A | (B out + S open)'],
    around: ['6V: A + B out', '6V: A | wire', '6V: A + (B out | wire)'], triple: ['6V: A | B', '6V: A | wire'],
  };
  it.each(DARE_IDS)('%s', (id) => {
    for (const x of YES[id]) expect([x, DARES[id](read(x))]).toEqual([x, true]);
    for (const x of NO[id]) expect([x, DARES[id](read(x))]).toEqual([x, false]);
  });
});
