import { describe, expect, it } from 'vitest';
import { crosses, outside, overlap } from '../../shared/board';
import { SUMMER_LESSON } from '../../shared/examples/summer';
import { LESSON_EXAMPLES, fullLesson } from '../../shared/examples/lessons';
import { awayFrom, holds, kmBetween, kmIn, onMap, placeMap, scaleBar, unpackRings, unwrap, viewOf, type MapShape } from '../../shared/geo';
import { prepareLesson, sceneText, toVideoLesson, type LessonScript } from '../../shared/videoLesson';
import { LAND, SCALE } from '../../src/features/videos/stage/land/world';
import { inCountry } from '../../server/places';

const shape = (id: string, x: number, y: number, more: Partial<MapShape> = {}): MapShape => ({ id, shape: 'pin', label: id, x, y, from: '', to: '', size: 0, ...more });
const cairo = shape('Cairo', 31.2, 30), rome = shape('Rome', 12.5, 41.9), sydney = shape('Sydney', 151.2, -33.9), santiago = shape('Santiago', -70.7, -33.4), nome = shape('Nome', -165.4, 64.5), tokyo = shape('Tokyo', 139.7, 35.7);

describe('which part of the world a map shows', () => {
  it.each([['one city', [cairo]], ['two cities', [cairo, rome]], ['half the world', [sydney, rome, santiago]], ['across the Pacific', [tokyo, nome, santiago]], ['the far north', [nome, shape('Longyearbyen', 15.6, 78.2)]],
    ['a big area', [shape('here', 118, -8, { shape: 'circle', size: 5000 })]]])('%s: everything is on it, and no edge of the world shows', (_n, shapes) => {
    const view = viewOf(shapes);
    for (const s of shapes) { const p = onMap(view, s.x, s.y); expect(p.x).toBeGreaterThan(5); expect(p.x).toBeLessThan(95); expect(p.y).toBeGreaterThan(1); expect(p.y).toBeLessThan(49); }
    expect(50 / view[2]).toBeLessThanOrEqual(180.01);
    expect(Math.abs(view[1]) + 25 / view[3]).toBeLessThanOrEqual(90.01);
  });
  it('goes the short way over the Pacific', () => {
    const [a, b] = unwrap([170, -170]);
    expect(b - a).toBe(20);
    const view = viewOf([shape('Fiji', 178, -17.7), shape('Samoa', -171.8, -13.8)]);
    expect(onMap(view, -171.8, -13.8).x).toBeGreaterThan(onMap(view, 178, -17.7).x);
    expect(50 / view[2]).toBeLessThan(30);
  });
  it('stays where it is while new things fit', () => {
    const view = viewOf([cairo, rome]);
    expect(holds(view, [shape('Athens', 23.7, 38)])).toBe(true);
    expect(holds(view, [sydney])).toBe(false);
  });
  it('has a bar that is true: Cairo to Rome is about 2,100 km', () => {
    const view = viewOf([cairo, rome]), bar = scaleBar(view)!, a = onMap(view, cairo.x, cairo.y), b = onMap(view, rome.x, rome.y);
    const measured = (Math.hypot(a.x - b.x, a.y - b.y) / bar.w) * bar.km;
    expect(measured / kmBetween(cairo, rome)).toBeGreaterThan(0.95);
    expect(measured / kmBetween(cairo, rome)).toBeLessThan(1.05);
    expect(scaleBar(viewOf([sydney, rome, santiago]))).toBeNull();
  });
});

describe('names on a map', () => {
  it('cover no other name, no place and no edge, also when places are close', () => {
    const close = [shape('Jerusalem', 35.2, 31.8), shape('Tel Aviv', 34.8, 32.1), shape('Amman', 35.9, 31.95), shape('Haifa', 35, 32.8), shape('Dead Sea', 35.5, 31.5, { shape: 'text' })];
    for (const shapes of [close, [cairo, rome, shape('to', 0, 0, { shape: 'arrow', from: 'Cairo', to: 'Rome', label: '2,100 km' })], [tokyo, nome, santiago, sydney]]) {
      const view = viewOf(shapes), placed = placeMap(shapes, view);
      // Only the name of a sea or a region may be left out.
      shapes.forEach((s, i) => { if (s.shape !== 'text') expect(placed[i].lx, s.id).toBeDefined(); });
      const names = placed.filter((p) => p.lx !== undefined).map((p) => ({ x: p.lx!, y: p.ly!, w: p.lw!, h: p.lh! }));
      names.forEach((a, i) => {
        expect(outside(a)).toBe(0);
        names.slice(i + 1).forEach((b) => expect(overlap({ ...a, w: a.w * 0.9, h: a.h * 0.8 }, { ...b, w: b.w * 0.9, h: b.h * 0.8 })).toBe(0));
        for (const s of shapes.filter((q) => q.shape === 'pin')) { const p = onMap(view, s.x, s.y); expect(overlap({ ...a, w: a.w * 0.9, h: a.h * 0.8 }, { ...p, w: 2, h: 2 })).toBe(0); }
      });
    }
    expect(crosses({ x1: 0, y1: 0, x2: 10, y2: 10 }, { x: 5, y: 5, w: 2, h: 2 })).toBeTruthy();
  });
  it('a region has its name where it is, or no name', () => {
    const sea = shape('Java Sea', 112, -5, { shape: 'text' }), near = [shape('Jakarta', 106.8, -6.2), shape('Surabaya', 112.7, -7.25), sea];
    for (const shapes of [near, [...near, rome, sydney]]) {
      const view = viewOf(shapes), name = placeMap(shapes, view)[2], p = onMap(view, sea.x, sea.y);
      if (name.lx !== undefined) expect(Math.hypot(name.lx - p.x, name.ly! - p.y)).toBeLessThan(4);
    }
  });
});

describe('checking places', () => {
  it('knows land from sea', () => {
    const land = unpackRings(LAND, SCALE);
    for (const s of [cairo, santiago, shape('Moscow', 37.6, 55.8), shape('Nairobi', 36.8, -1.3)]) expect(awayFrom(land, s.x, s.y), s.label).toBe(0);
    for (const [x, y] of [[-30, 0], [80, -30], [-140, 30], [178, 0]]) expect(awayFrom(land, x, y)).toBeGreaterThan(5);
  });
  it('finds places in their countries, also on coasts and small islands', () => {
    for (const [c, x, y] of [['Egypt', 31.2, 30], ['Italy', 12.5, 41.9], ['United States', -74, 40.7], ['usa', -157.9, 21.3], ['UK', -0.1, 51.5], ['Indonesia', 118, -8.25], ['Israel', 35.2, 31.8], ['Palestine', 35.2, 31.8], ['Turkey', 28.98, 41], ['Türkiye', 32.9, 39.9], ['Chile', -70.7, -33.4], ['Japan', 139.7, 35.7], ['South Africa', 18.4, -33.9], ['Russia', 131.9, 43.1], ['Russia', -172, 65.5], ['Fiji', 178, -17.8]] as const)
      expect(inCountry(c, x, y), `${c} ${x},${y}`).toBe(true);
  });
  it('catches a missing minus, swapped numbers and a wrong country', () => {
    expect(inCountry('United States', 74, 40.7)).toBe(false);
    expect(inCountry('Egypt', 30, 31.2 + 20)).toBe(false);
    expect(inCountry('Australia', 151.2, 33.9)).toBe(false);
    expect(inCountry('Portugal', 38.7, -9.1)).toBe(false);
  });
  it('says nothing about what it does not know', () => {
    for (const c of ['Atlantis', 'Roman Empire', 'Singapore', '']) expect(inCountry(c, 100, 50)).toBeNull();
  });
  it('reads distances in four languages', () => {
    expect([kmIn('2,100 km'), kmIn('2 100 км'), kmIn('800 ק"מ'), kmIn('1.200 كم'), kmIn('5.5 km'), kmIn('100 miles')]).toEqual([2100, 2100, 800, 1200, 5.5, 160.9]);
    expect([kmIn('by ship'), kmIn('1492'), kmIn('3 months')]).toEqual([null, null, null]);
  });
});

describe('maps in a lesson', () => {
  const lesson = (...maps: object[]) => {
    const base = fullLesson(LESSON_EXAMPLES.en), blank = fullLesson({ title: 'x', scenes: maps as never }).scenes;
    const { lesson: out, problems } = prepareLesson({ ...base, scenes: [base.scenes[0], ...blank, ...base.scenes.slice(1)] } as LessonScript, 'en', undefined, inCountry);
    return { maps: out.scenes.filter((s) => s.kind === 'map'), problems: problems.join('\n'), out };
  };
  const pin = (id: string, x: number, y: number, given: string) => ({ id, shape: 'pin', label: id, x, y, given });
  const say = 'Goods left the city and crossed the sea.';

  it('a place that is somewhere else is sent back and never shown, with its arrow', () => {
    const { maps, problems } = lesson({ kind: 'map', say, shapes: [pin('rome', 12.5, 41.9, 'Italy'), pin('lisbon', 9.1, 38.7, 'Portugal'), { id: 'a', shape: 'arrow', from: 'rome', to: 'lisbon' }] });
    expect(problems).toContain('is not in Portugal');
    expect(maps[0].shapes.map((s) => s.id)).toEqual(['rome']);
  });
  it('a distance shorter than the straight way is caught; a longer journey is fine', () => {
    const go = (label: string) => lesson({ kind: 'map', say, shapes: [pin('rome', 12.5, 41.9, 'Italy'), pin('cairo', 31.2, 30, 'Egypt'), { id: 'a', shape: 'arrow', from: 'rome', to: 'cairo', label }] });
    expect(go('900 km').problems).toContain("can't be right");
    expect(go('900 km').maps[0].shapes[2].label).toBe('');
    expect(go('2,500 km').problems).not.toContain("can't be right");
  });
  it('places without real numbers are not guessed', () => {
    expect(lesson({ kind: 'map', say, shapes: [pin('a', 0, 0, ''), pin('b', 200, 10, '')] }).problems).toMatch(/has no real place[\s\S]*nothing to draw/);
  });
  it('the map moves back only when a new place needs it, and is still there after saving', () => {
    const { maps, out } = lesson({ kind: 'map', say, shapes: [pin('rome', 12.5, 41.9, 'Italy'), pin('cairo', 31.2, 30, 'Egypt')] }, { kind: 'map', keep: true, say, shapes: [pin('athens', 23.7, 38, 'Greece')] }, { kind: 'map', keep: true, say, shapes: [pin('sydney', 151.2, -33.9, 'Australia')] });
    expect(maps[1].view).toEqual(maps[0].view);
    expect(maps[2].view![3]).toBeLessThan(maps[0].view![3] / 2);
    expect(toVideoLesson(JSON.parse(JSON.stringify(out)))!.scenes.filter((s) => s.kind === 'map')).toEqual(maps);
  });
  it('is described in words for the tutor and the transcript', () => {
    const { maps } = lesson({ kind: 'map', say, shapes: [pin('rome', 12.5, 41.9, 'Italy'), pin('cairo', 31.2, 30, 'Egypt'), { id: 'a', shape: 'arrow', from: 'rome', to: 'cairo', label: 'grain' }] });
    expect(sceneText(maps[0])).toContain('rome → cairo: grain');
  });
});

describe('the lesson about the year without a summer', () => {
  it.each(['en', 'he', 'ar', 'ru'] as const)('has nothing to correct (%s)', (locale) => {
    const { lesson, problems } = prepareLesson(fullLesson(SUMMER_LESSON[locale]), locale, undefined, inCountry);
    expect(problems).toEqual([]);
    expect(lesson.scenes).toHaveLength(8);
    expect(lesson.scenes[3]).toMatchObject({ kind: 'question', keep: true });
    expect(lesson.cards).toHaveLength(4);
  });
  it('its distances are true', () => {
    const [near, far] = prepareLesson(fullLesson(SUMMER_LESSON.en), 'en').lesson.scenes.filter((s) => s.kind === 'map');
    const at = (id: string) => far.shapes.find((s) => s.id === id)!;
    expect(kmBetween(at('t'), at('g'))).toBeGreaterThan(12_000);
    expect(kmBetween(at('t'), at('n'))).toBeGreaterThan(kmBetween(at('t'), at('g')));
    expect(near.shapes.find((s) => s.id === 'c')!.size).toBe(2000);
  });
});
