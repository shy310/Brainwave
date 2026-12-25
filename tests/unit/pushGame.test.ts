import { describe, expect, it } from 'vitest';
import { filmLength, momentAt, scaleFor, untilStop } from '../../shared/forces';
import { LOCALES } from '../../shared/locales';
import { CASES, CASE_IDS, PUSH_LEVELS, PUSH_ROUND, caseOf, nextCases, type CaseId, type PushAnswer } from '../../shared/pushGame';
import { PUSH_TEXTS } from '../../src/features/game/pushTexts';

describe('Push and pull', () => {
  // Worked out by hand, not by the program.
  const ANSWERS: Record<CaseId, PushAnswer> = {
    sled: 'faster', box: 'still', boxHard: 'starts', cart: 'slower', bike: 'steady', ice: 'steady', jump: 'faster',
    car: 'steady', tired: 'slower', engineOn: 'faster', engineOff: 'steady', parachute: 'slower', suitcase: 'equal',
    thrown: 'slower', against: 'slower', braking: 'slower', liftUp: 'equal', liftTop: 'second', liftDown: 'first',
  };
  it.each(CASE_IDS)('%s has the right answer, and it is one of the choices', (id) => {
    const c = caseOf(id);
    expect(c.answer).toBe(ANSWERS[id]);
    expect(c.options).toContain(c.answer);
  });
  it('a film that would show something untrue ends before it does', () => {
    // A lift, a parachute and tired legs slow down, but never turn round. A cart stops, and friction doesn't pull it back.
    for (const id of CASE_IDS) {
      const { pushed, until, answer } = caseOf(id), scale = scaleFor([pushed]);
      if (!until) continue;
      const end = untilStop(pushed, scale) * until;
      expect(Number.isFinite(end) && end > 0).toBe(true);
      expect(end).toBeLessThanOrEqual(filmLength(pushed, scale) * 2);
      const at = (t: number) => { const [x, y] = momentAt(pushed, scale, t).at; return Math.abs(x) + Math.abs(y); };
      let last = 0;
      for (let t = end / 20; t <= end + 1e-9; t += end / 20) { expect(at(t)).toBeGreaterThan(last); last = at(t); }
      expect(['slower', 'first', 'second']).toContain(answer);
    }
  });
  it('every level has more than one round, and different answers', () => {
    for (const level of PUSH_LEVELS) {
      const ids = CASE_IDS.filter((id) => CASES[id].level === level);
      expect(ids.length).toBeGreaterThan(PUSH_ROUND);
      expect(new Set(ids.map((id) => caseOf(id).answer)).size).toBeGreaterThan(2);
    }
  });
  it('what was wrong comes back first', () => {
    const easy = CASE_IDS.filter((id) => CASES[id].level === 'easy');
    for (let i = 0; i < 30; i++) {
      const next = nextCases('easy', easy.filter((id) => id !== 'cart' && id !== 'ice'));
      expect(next).toHaveLength(PUSH_ROUND);
      expect(new Set(next.slice(0, 2))).toEqual(new Set(['cart', 'ice']));
    }
  });
  it.each(LOCALES)('texts are complete, and force names fit beside an arrow (%s)', (l) => {
    const tx = PUSH_TEXTS[l];
    for (const id of CASE_IDS) {
      expect(tx.says[id].length).toBeGreaterThan(5);
      const c = caseOf(id, (f) => tx.force[f as keyof typeof tx.force]);
      for (const f of c.pushed.forces) { expect(f.name).toBeTruthy(); expect(f.name.length).toBeLessThanOrEqual(18); }
      if (l !== 'en') { expect(tx.says[id]).not.toBe(PUSH_TEXTS.en.says[id]); expect(Object.keys(tx.but)).toEqual(Object.keys(PUSH_TEXTS.en.but)); }
    }
  });
});
