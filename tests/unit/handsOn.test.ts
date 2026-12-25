import { describe, expect, it } from 'vitest';
import { fitsBench, handsOn } from '../../src/features/videos/handsOn';
import { EXAMPLE_IDS, loadExample } from '../../src/features/videos/examples';
import { LOCALES } from '../../shared/locales';
import { runPython } from '../../shared/python';
import type { LessonScene, VideoLesson } from '../../shared/videoLesson';

const lesson = (...scenes: { kind: string; code?: string; items?: { id: string; text: string }[] }[]) =>
  ({ v: 2, title: 'x', scenes: scenes.map((s) => ({ items: [], code: '', ...s }) as unknown as LessonScene) }) as VideoLesson;
const circuits = (...text: string[]) => lesson({ kind: 'circuit', items: text.map((t, i) => ({ id: `c${i}`, text: t })) });

describe('what to do after a lesson', () => {
  it('each example leads to something about the same thing, or to nothing', async () => {
    for (const locale of LOCALES) {
      const got: Record<string, string | undefined> = {};
      for (const id of EXAMPLE_IDS.slice(1)) {
        const next = handsOn((await loadExample(id, locale)).lesson, { example: id }, locale);
        got[id] = !next ? undefined : next.kind === 'find' ? next.found.id : next.kind;
      }
      expect(got).toEqual({ 'example-corner': undefined, 'example-summer': undefined, 'example-flame': 'sides', 'example-loop': 'code', 'example-lights': 'circuit', 'example-push': 'push', 'example-peas': 'peas', 'example-six': 'luck', 'example-heart': 'parts', 'example-moon': 'moon', 'example-walk': 'trip', 'example-hum': 'voice', 'example-tickets': 'price', 'example-pill': 'moths', 'example-coin': 'coins', 'example-half': 'line' });
    }
  });
  it('gives the last circuit with nothing broken in it, on batteries the bench has', () => {
    expect(handsOn(circuits('6V: A=10 + B=10', '6V: A=10 | B=10', '6V: A=10 | B=10 out'), {}, 'en')).toEqual({ kind: 'circuit', text: '6V: A=10 | B=10' });
    expect(handsOn(circuits('230V: A=100'), {}, 'en')).toMatchObject({ kind: 'find', found: { id: 'lights' } });
    expect([1.5, 6, 9].every(fitsBench)).toBe(true);
    expect([0, 5, 12, 230].some(fitsBench)).toBe(false);
  });
  it('gives a program only if it runs', () => {
    expect(handsOn(lesson({ kind: 'code', code: 'n = 1\nprint(n)' }), {}, 'en')).toEqual({ kind: 'code', code: 'n = 1\nprint(n)' });
    expect(runPython('for each day:\n  rest well').steps?.length ?? 0).toBeLessThan(2);
    expect(handsOn(lesson({ kind: 'code', code: 'for each day:\n  rest well' }), {}, 'en')).toBeNull();
  });
  it('numbers between the whole ones lead to the same line, with the same kind of numbers', async () => {
    const line = (...points: [number, string][]) => ({ v: 2, title: 'x', scenes: [{ kind: 'line', items: [], code: '', shapes: points.map(([x, label], i) => ({ id: `p${i}`, shape: 'point', x, label })) }] }) as unknown as VideoLesson;
    const to = (l: VideoLesson) => { const n = handsOn(l, {}, 'en'); return n?.kind === 'find' ? n.found.to : null; };
    expect(to(line([0.25, '$\\frac{1}{4}$'], [1 / 3, '$\\frac{1}{3}$']))).toBe('/play/line?what=fractions');
    expect(to(line([0.35, '0.35']))).toBe('/play/line?what=names');
    expect(to(line([1.75, '1.75']))).toBe('/play/line?what=above');
    expect(to(line([-0.5, '-0.5'], [0.5, '0.5']))).toBe('/play/line?what=below');
    expect(to(line([3, '3'], [7, '7']))).toBeNull();
    expect(handsOn((await loadExample('example', 'ar')).lesson, { example: 'example' }, 'ar')).toMatchObject({ kind: 'find', found: { id: 'line' } });
  });
  it('a topic leads to its game or workspace, never to another film', () => {
    expect(handsOn(lesson({ kind: 'timeline' }), { topicId: 'hist-mid-t1' }, 'he')).toMatchObject({ kind: 'find', found: { id: 'when' } });
    expect(handsOn(lesson({ kind: 'cycle' }), { topicId: 'sci-h-t2' }, 'ru')).toBeNull();
  });
});
