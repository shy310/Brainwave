import { describe, expect, it } from 'vitest';
import { angleAt, areaOf, dist, labelNumber, mentioned, solveFigure, solveTriangle, type P } from '../../shared/figure';
import { overlap } from '../../shared/board';
import { CORNER_LESSON } from '../../shared/examples/corner';
import { fullLesson } from '../../shared/examples/lessons';
import { LOCALES } from '../../shared/locales';
import { prepareLesson, type LessonScene, type LessonScript, type Shape } from '../../shared/videoLesson';

const sh = (id: string, shape: string, over: object = {}) => ({ id, shape, label: '', points: '', given: '', n: 0, size: 0, ...over });
const solve = (...s: ReturnType<typeof sh>[]) => solveFigure(s);
const tri = (given: string, points = 'A B C') => solve(sh('t', 'triangle', { points, given }));
const facts = (r: ReturnType<typeof solve>) => { const [a, b, c] = ['A', 'B', 'C'].map((n) => r.points.get(n)!); return { ab: dist(a, b), bc: dist(b, c), ca: dist(c, a), A: angleAt(b, a, c), B: angleAt(a, b, c), C: angleAt(a, c, b) }; };

const one = (...scenes: object[]) => prepareLesson({ title: 'T', scenes: scenes.map((s) => ({ kind: 'figure', chapter: '', heading: 'H', say: 'Look.', keep: false, items: [], shapes: [], xMin: 0, xMax: 0, columns: [], code: '', from: '', ...s, ...('shapes' in s && { shapes: (s.shapes as object[]).map((x) => ({ label: '', x: 0, y: 0, x2: 0, y2: 0, size: 0, from: '', to: '', icon: '', color: 'white', fn: '', points: '', given: '', n: 0, of: 0, ...x })) }) })) } as unknown as LessonScript);

describe('triangles from what is known', () => {
  const cases: [string, Partial<ReturnType<typeof facts>>][] = [
    ['AB=3, BC=4, CA=5', { B: 90 }],
    ['AB=3, BC=4, B=90', { ca: 5 }],
    ['AB=6, A=60, B=60', { bc: 6, C: 60 }],
    ['A=30, B=60, BC=5', { ab: 10, C: 90 }],
    ['AC=5, BC=4, B=90', { ab: 3 }],
    ['AB=7, angle A=40, AC=7', { B: 70, C: 70 }],
    ['A=50, B=60', { C: 70 }],
  ];
  for (const [given, want] of cases) it(given, () => {
    const r = tri(given);
    expect(r.problems).toEqual([]);
    const got = facts(r);
    for (const [k, v] of Object.entries(want)) expect(got[k as keyof typeof got], k).toBeCloseTo(v, 4);
  });

  const impossible: [string, string][] = [
    ['AB=1, BC=2, CA=5', 'no triangle'],
    ['A=100, B=90', '180'],
    ['A=50, B=60, C=80', '180'],
    ['AB=3, BC=4, CA=5, B=80', 'is 90, not 80'],
    ['AB=3', 'three facts'],
    ['BC=5, AB=6, A=50', 'two different triangles'],
    ['AB=-3, BC=4, CA=5', 'positive'],
  ];
  for (const [given, why] of impossible) it(`refuses ${given}`, () => {
    const r = tri(given);
    expect(r.problems.join()).toContain(why);
    expect(r.geo.size).toBe(0);
  });

  it('random triangles come out the same from their sides and from an angle', () => {
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 300; i++) {
      const b = 1 + rnd() * 9, c = 1 + rnd() * 9, A = 10 + rnd() * 150;
      const one = solveTriangle(['A', 'B', 'C'], new Map([['A|B', c], ['A|C', b]]), new Map([['A', A]]));
      if (typeof one === 'string') throw new Error(one);
      const a = dist(one.pts[1], one.pts[2]);
      const two = solveTriangle(['A', 'B', 'C'], new Map([['A|B', c], ['A|C', b], ['B|C', a]]), new Map());
      if (typeof two === 'string') throw new Error(two);
      expect(angleAt(two.pts[1], two.pts[0], two.pts[2])).toBeCloseTo(A, 3);
    }
  });
});

describe('the rest of the figure', () => {
  it('squares on the sides stand outside, with the right areas', () => {
    const r = solve(sh('t', 'triangle', { points: 'A B C', given: 'AB=3, BC=4, B=90' }), sh('p', 'square', { points: 'A B', label: '9' }), sh('q', 'square', { points: 'B C', label: '16' }), sh('r', 'square', { points: 'A C', label: '25' }));
    expect(r.problems).toEqual([]);
    expect(['p', 'q', 'r'].map((k) => Math.round(areaOf(r.geo.get(k)!.pts)))).toEqual([9, 16, 25]);
    const inside = (p: P, poly: P[]) => { const s = poly.map((a, i) => { const b = poly[(i + 1) % 3]; return Math.sign((b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x)); }); return s.every((x) => x >= 0) || s.every((x) => x <= 0); };
    for (const k of ['p', 'q', 'r']) { const c = r.geo.get(k)!.pts, m = { x: (c[0].x + c[2].x) / 2, y: (c[0].y + c[2].y) / 2 }; expect(inside(m, r.geo.get('t')!.pts), k).toBe(false); }
    expect(r.geo.get('r')!.grid).toBe(5);
  });
  it('a height, a middle, a crossing and a point on a circle', () => {
    const r = solve(sh('t', 'triangle', { points: 'A B C', given: 'AB=10, BC=10, CA=10' }), sh('h', 'point', { points: 'H', given: 'foot C A B' }), sh('m', 'point', { points: 'M', given: 'mid A C' }), sh('x', 'point', { points: 'X', given: 'meet C H B M' }), sh('ch', 'segment', { points: 'C H', label: '8.66' }));
    expect(r.problems).toEqual([]);
    expect(r.points.get('H')!.x).toBeCloseTo(5);
    expect(dist(r.points.get('X')!, r.points.get('H')!) * 3).toBeCloseTo(dist(r.points.get('C')!, r.points.get('H')!));
    const c = solve(sh('o', 'circle', { points: 'O', given: 'r=5' }), sh('p', 'point', { points: 'P', given: 'on O 0' }), sh('q', 'point', { points: 'Q', given: 'on O 180' }), sh('s', 'point', { points: 'S', given: 'on O 70' }), sh('a', 'angle', { points: 'P S Q', label: '$90^\\circ$' }));
    expect(c.problems).toEqual([]);
    expect(angleAt(c.points.get('P')!, c.points.get('S')!, c.points.get('Q')!)).toBeCloseTo(90);
  });
  it('things may come before the points they use', () => {
    const r = solve(sh('s', 'segment', { points: 'A B', label: '4' }), sh('t', 'triangle', { points: 'A B C', given: 'AB=4, BC=4, CA=4' }));
    expect(r.problems).toEqual([]);
    expect(r.geo.size).toBe(2);
  });
  it('a second triangle on a shared side lands on the other side of it', () => {
    const r = solve(sh('t', 'triangle', { points: 'A B C', given: 'AB=4, BC=4, CA=4' }), sh('u', 'triangle', { points: 'B C D', given: 'CD=4, BD=4' }));
    expect(r.problems).toEqual([]);
    expect(dist(r.points.get('A')!, r.points.get('D')!)).toBeCloseTo(4 * Math.sqrt(3));
  });
  it('parallelograms, trapezoids and regular polygons', () => {
    const p = solve(sh('q', 'quad', { points: 'A B C D', given: 'AB=6, BC=4, A=60' }));
    expect(areaOf(p.geo.get('q')!.pts)).toBeCloseTo(24 * Math.sin(Math.PI / 3));
    expect(angleAt(p.points.get('B')!, p.points.get('A')!, p.points.get('D')!)).toBeCloseTo(60);
    expect(areaOf(solve(sh('q', 'quad', { points: 'A B C D', given: 'AB=6, CD=2, h=3' })).geo.get('q')!.pts)).toBeCloseTo(12);
    expect(areaOf(solve(sh('q', 'quad', { points: 'A B C D', given: 'AB=6, BC=2' })).geo.get('q')!.pts)).toBeCloseTo(12);
    const h = solve(sh('p', 'polygon', { n: 6, given: 'side=2' })).geo.get('p')!.pts;
    expect(h).toHaveLength(6);
    expect(areaOf(h)).toBeCloseTo(6 * Math.sqrt(3));
  });
});

describe('numbers written on a figure', () => {
  it('are read the way people write them', () => {
    expect(['5', '5 cm', '3,5 см', '$\\sqrt{2}$', 'x = 7', '60°', '$45^\\circ$', '$\\frac{1}{2}$', '12 cm²', '$5\\sqrt{3}$', '≈ 3.6'].map((x) => Number(labelNumber(x)?.value.toFixed(3)))).toEqual([5, 5, 3.5, 1.414, 7, 60, 45, 0.5, 12, 8.66, 3.6]);
    expect(['x', '?', 'a', '$\\alpha$', 'ребро', '$a^2$'].map(labelNumber)).toEqual([null, null, null, null, null, null]);
  });
  it('a wrong length, angle or area is reported and never drawn', () => {
    const t = sh('t', 'triangle', { points: 'A B C', given: 'AB=3, BC=4, B=90' });
    for (const [wrong, real] of [[sh('w', 'segment', { points: 'A C', label: '6' }), '5'], [sh('w', 'angle', { points: 'B A C', label: '60°' }), '53.13'], [sh('w', 'square', { points: 'A C', label: '24' }), '25'], [sh('w', 'area', { points: 'A B C', label: '12' }), '6']] as const) {
      const r = solve({ ...t }, wrong);
      expect(r.problems.join()).toContain(`it really is ${real}`);
      expect(wrong.label).toBe('');
    }
  });
  it('a length on a figure without any length is not believed', () => {
    expect(solve(sh('t', 'triangle', { points: 'A B C', given: 'A=60, B=60' }), sh('s', 'segment', { points: 'A B', label: '7' })).problems.join()).toContain('no length');
  });
  it('marks for "equal" only stand on equal things', () => {
    const r = solve(sh('t', 'triangle', { points: 'A B C', given: 'AB=3, BC=4, B=90' }), sh('a', 'segment', { points: 'A B', n: 1 }), sh('b', 'segment', { points: 'B C', n: 1 }));
    expect(r.problems.join()).toContain('not equal');
  });
  it('corners get a name only when the lesson speaks of them', () => {
    expect([...mentioned(['A', 'B', 'C'], 'Look at side AB of the triangle.')]).toEqual(['A', 'B']);
    expect([...mentioned(['A', 'B', 'C'], 'A triangle has three sides.')]).toEqual([]);
    expect([...mentioned(['A', 'B', 'C'], 'הצלע AB והזווית C')]).toEqual(['A', 'B', 'C']);
    expect([...mentioned(['أ', 'ب'], 'الضلع أب')]).toEqual(['أ', 'ب']);
  });
});

describe('figures in a lesson', () => {
  const board = (s: LessonScene) => {
    const labels = s.shapes.flatMap((x) => [...(x.marks ?? []).map((m) => ({ id: m.t, x: m.x, y: m.y, w: 3, h: 4 })), ...(x.label ? [{ id: x.id, x: x.lx!, y: x.ly!, w: x.lw! * 0.9, h: x.lh! * 0.85 }] : [])]);
    for (const x of s.shapes) for (const v of x.at!) expect(Number.isFinite(v), x.id).toBe(true);
    for (const x of s.shapes) if (x.at!.length !== 3) x.at!.forEach((v, i) => { expect(v).toBeGreaterThanOrEqual(0); expect(v, x.id).toBeLessThanOrEqual(i % 2 ? 50 : 100); });
    for (const a of labels) {
      expect(a.x - a.w / 2, a.id).toBeGreaterThanOrEqual(-0.5); expect(a.x + a.w / 2, a.id).toBeLessThanOrEqual(100.5);
      expect(a.y - a.h / 2, a.id).toBeGreaterThanOrEqual(-0.5); expect(a.y + a.h / 2, a.id).toBeLessThanOrEqual(50.5);
      for (const b of labels) if (a.id < b.id) expect(overlap(a, b), `${a.id} × ${b.id}`).toBeLessThan(1);
    }
  };
  const t = { id: 't', shape: 'triangle', points: 'A B C', given: 'AB=3, BC=4, B=90' };
  it('goes on with the same drawing', () => {
    const { lesson, problems } = one({ say: 'Sides {t} AB and BC.', shapes: [t, { id: 'r', shape: 'angle', points: 'A B C' }] }, { kind: 'question', say: 'Which?', question: { prompt: 'What is $3^2$?', options: ['9', '6'], replies: ['Yes.', 'No.'], correctIndex: 0, check: '3^2', x: 0 } },
      { keep: true, say: 'Now {p} the squares {q} of all {s}.', shapes: [{ id: 'p', shape: 'square', points: 'A B', label: '9' }, { id: 'q', shape: 'square', points: 'B C', label: '16' }, { id: 's', shape: 'square', points: 'A C', label: '25' }] });
    expect(problems.filter((p) => p.startsWith('Scene'))).toEqual([]);
    const [a, , b] = lesson.scenes;
    expect(b.shapes.map((x) => x.id)).toEqual(['t', 'r', 'p', 'q', 's']);
    expect(b.shapes[0].kept).toBe(true);
    // The figure moves back to make room for the squares, and keeps its form.
    const side = (x: Shape) => Math.hypot(x.at![2] - x.at![0], x.at![3] - x.at![1]) / Math.hypot(x.at![4] - x.at![2], x.at![5] - x.at![3]);
    expect(side(b.shapes[0])).toBeCloseTo(3 / 4, 1);
    expect(side(a.shapes[0])).toBeCloseTo(3 / 4, 1);
    expect(a.shapes[0].marks!.map((m) => m.t)).toEqual(['A', 'B', 'C']);
    board(a); board(b);
  });
  it('an impossible figure goes back to the AI and is never shown', () => {
    const { lesson, problems } = one({ say: 'Look.', shapes: [{ ...t, given: 'AB=1, BC=2, CA=9' }, { id: 's', shape: 'segment', points: 'A B' }] });
    expect(problems.join()).toContain('no triangle has the sides');
    expect(lesson.scenes[0].kind).toBe('term');
  });
  it('labels keep clear of each other in many figures', () => {
    const figures: Partial<Shape>[][] = [
      [{ ...t } as Partial<Shape>, { id: 'a', shape: 'segment', points: 'A B', label: '3 cm' }, { id: 'b', shape: 'segment', points: 'B C', label: '4 cm' }, { id: 'c', shape: 'segment', points: 'A C', label: '5 cm' }, { id: 'd', shape: 'angle', points: 'A B C' }, { id: 'e', shape: 'angle', points: 'B A C', label: '$\\alpha$' }, { id: 'f', shape: 'angle', points: 'A C B', label: '$\\beta$' }],
      [{ id: 't', shape: 'triangle', points: 'A B C', given: 'A=50, B=60' }, { id: 'a', shape: 'angle', points: 'B A C', label: '50°' }, { id: 'b', shape: 'angle', points: 'A B C', label: '60°' }, { id: 'c', shape: 'angle', points: 'A C B', label: '70°' }],
      [{ id: 'o', shape: 'circle', points: 'O', given: 'r=5' }, { id: 'p', shape: 'point', points: 'P', given: 'on O 20' }, { id: 'r', shape: 'segment', points: 'O P', label: '5' }],
      [{ id: 'q', shape: 'quad', points: 'A B C D', given: 'AB=8, BC=3' }, { id: 'a', shape: 'segment', points: 'A B', label: '8 m' }, { id: 'b', shape: 'segment', points: 'B C', label: '3 m' }, { id: 'z', shape: 'area', points: 'A B C D', label: '24 m²' }, { id: 'd', shape: 'segment', points: 'A C', given: 'dashed' }],
    ];
    for (const shapes of figures) { const { lesson, problems } = one({ say: 'The points A B C, D, O and P.', shapes }); expect(problems.filter((p) => p.startsWith('Scene'))).toEqual([]); board(lesson.scenes[0]); }
  });
});

describe('the geometry lesson that comes with the app', () => {
  for (const locale of LOCALES) it(locale, () => {
    const { lesson, problems } = prepareLesson(fullLesson(CORNER_LESSON[locale]), locale);
    expect(problems).toEqual([]);
    expect(lesson.scenes).toHaveLength(8);
    expect(lesson.cards).toHaveLength(4);
    for (const s of lesson.scenes) {
      const cued = new Set([...s.say.matchAll(/\{(\w+)\}/g)].map((m) => m[1]));
      const own = [...s.shapes.filter((x) => !x.kept), ...s.items].map((x) => x.id);
      expect([...cued].sort(), s.heading).toEqual(own.sort());
    }
  });
});
