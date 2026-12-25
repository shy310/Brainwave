import { describe, expect, it } from 'vitest';
import { DEBT_LESSON } from '../../shared/examples/debt';
import { fullLesson } from '../../shared/examples/lessons';
import { LOCALES } from '../../shared/locales';
import { compilePlot } from '../../shared/math/plot';
import { prepareLesson, sceneBeats } from '../../shared/videoLesson';

describe('the lesson about a debt that grows by itself', () => {
  it.each(LOCALES)('has nothing to correct, and is the same in every language (%s)', (locale) => {
    const { lesson, problems } = prepareLesson(fullLesson(DEBT_LESSON[locale]), locale);
    expect(problems).toEqual([]);
    const shape = (l: typeof lesson) => l.scenes.map((s) => [s.kind, s.question?.correctIndex, sceneBeats(s).flatMap((b) => b.cues.map((c) => [c.do, c.id, c.x]))]);
    expect(shape(lesson)).toEqual(shape(prepareLesson(fullLesson(DEBT_LESSON.en), 'en').lesson));
    expect(lesson.scenes.filter((s) => s.kind === 'question')).toHaveLength(3);
  });
  it('what the voice says about the curve is true', () => {
    const [grow, flat] = DEBT_LESSON.en.scenes.filter((s) => s.kind === 'graph').at(-1)!.shapes!.slice(0, 2).map((s) => (x: number) => compilePlot(s.fn!)!.evaluate({ x }));
    expect(grow(3)).toBeLessThan(200);
    expect(grow(4)).toBeGreaterThan(200);
    for (const [k, amount] of [[1, 200], [2, 400], [3, 800]]) expect(Math.abs(grow(3.80178 * k) - amount)).toBeLessThan(0.1);
    expect(flat(12)).toBe(340);
    expect(Math.round(grow(12))).toBe(892);
    expect(0.8018 * 12).toBeGreaterThan(9.5); // "nearly ten months"
    // Paying twenty changes nothing; paying thirty ends it.
    const after = (years: number, pays: number) => { let owed = 100; for (let i = 0; i < years && owed > 0; i++) owed = owed * 1.2 - pays; return owed; };
    expect(after(10, 20)).toBeCloseTo(100);
    expect(after(1, 30)).toBeCloseTo(90);
    expect(after(7, 30)).toBeLessThan(0);
  });
});

describe('the names of a graph’s axes', () => {
  const graph = (columns: string[], keep = false) => ({ ...fullLesson(DEBT_LESSON.en).scenes[6], columns, keep, say: 'Look at this. {grow} It bends.' });
  const made = (...scenes: ReturnType<typeof graph>[]) => { const base = fullLesson(DEBT_LESSON.en); return prepareLesson({ ...base, scenes: [base.scenes[0], ...scenes, ...base.scenes.slice(7)] }, 'en').lesson.scenes; };
  it('stay while the picture stays, also for the question on it, and long ones are left out', () => {
    const s = made(graph(['years', 'debt']), graph([], true));
    expect(s.slice(1, 4).map((x) => [x.kind, x.columns])).toEqual([['graph', ['years', 'debt']], ['graph', ['years', 'debt']], ['place', ['years', 'debt']]]);
    expect(made(graph(['years', 'how much money is owed altogether']))[1].columns).toEqual(['years', '']);
  });
});
