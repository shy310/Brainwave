import { describe, expect, it } from 'vitest';
import { boxOf, layoutBoard, overlap } from '../../shared/board';
import { LESSON_EXAMPLES, fullLesson, type LessonDraft } from '../../shared/examples/lessons';
import { LOCALES } from '../../shared/locales';
import { parseBeats, spoken, splitSentences } from '../../shared/speech';
import { VideoLessonSchema, checkEquation, inLanguage, prepareLesson, sceneBeats, sceneIds, stageAt, toVideoLesson, type LessonScene } from '../../shared/videoLesson';

const one = (scene: LessonDraft['scenes'][number], ...more: LessonDraft['scenes']) => prepareLesson(fullLesson({ title: 'T', scenes: [scene, ...more] }));

describe('sentences', () => {
  it('keeps decimals, titles, initials and trailing thoughts together', () => {
    expect(splitSentences('It is 3.5 metres. Dr. Smith saw it!')).toEqual(['It is 3.5 metres.', 'Dr. Smith saw it!']);
    expect(splitSentences('J. Watson and F. Crick did. Wait… what? Yes.')).toEqual(['J. Watson and F. Crick did.', 'Wait… what?', 'Yes.']);
    expect(splitSentences('А. С. Пушкин родился в 1799 г. в Москве. Правда?')).toEqual(['А. С. Пушкин родился в 1799 г. в Москве.', 'Правда?']);
  });
  it('knows the Arabic question mark', () => {
    expect(splitSentences('هل هذا صحيح؟ نعم.')).toEqual(['هل هذا صحيح؟', 'نعم.']);
  });
});

describe('cues inside narration', () => {
  it('are not spoken, and know where in the sentence they are', () => {
    const say = 'Light from {sun} the sun hits {leaf}, the leaf. {ball>80,20} It moves. {-sun}';
    expect(spoken(say)).toBe('Light from the sun hits, the leaf. It moves.');
    const [a, b] = parseBeats(say);
    expect(a.text).toBe('Light from the sun hits, the leaf.');
    expect(a.cues.map((c) => c.id)).toEqual(['sun', 'leaf']);
    expect(a.cues[0].at).toBeCloseTo('Light from '.length / a.text.length, 1);
    expect(a.cues[1].at).toBeGreaterThan(a.cues[0].at);
    expect(b.cues[0]).toMatchObject({ id: 'ball', do: 'move', x: 80, y: 20, at: 0 });
    expect(b.cues.at(-1)).toMatchObject({ id: 'sun', do: 'hide' });
  });
  it('work inside Hebrew and Arabic', () => {
    expect(parseBeats('הנה {leaf} עלה. ו{sun} השמש?').map((b) => [b.text, b.cues.map((c) => c.id)])).toEqual([['הנה עלה.', ['leaf']], ['ו השמש?', ['sun']]]);
    expect(parseBeats('هذا {a} الثلث؟ نعم {b}.')).toHaveLength(2);
  });
});

describe('the example lessons', () => {
  for (const locale of LOCALES) {
    const raw = fullLesson(LESSON_EXAMPLES[locale]);
    it(`${locale}: valid, and the checker has nothing to complain about`, () => {
      expect(VideoLessonSchema.safeParse(raw).success).toBe(true);
      const { lesson, problems } = prepareLesson(raw, locale);
      expect(problems).toEqual([]);
      expect(lesson.scenes).toHaveLength(raw.scenes.length);
    });
    it(`${locale}: everything is shown by the end of its scene, and every cue has a target`, () => {
      for (const s of prepareLesson(raw, locale).lesson.scenes) {
        const beats = sceneBeats(s);
        const end = stageAt(s, beats, beats.length - 1, 99);
        expect(sceneIds(s).filter((id) => !end.shown.has(id))).toEqual([]);
        expect([...end.shown].filter((id) => !sceneIds(s).includes(id))).toEqual([]);
      }
    });
    it(`${locale}: nothing on a board covers anything else`, () => {
      for (const s of prepareLesson(raw, locale).lesson.scenes.filter((x) => x.kind === 'board')) expectTidy(s);
    });
  }
});

/** No shape or label covers another, and everything is on the board. */
const expectTidy = (s: Pick<LessonScene, 'shapes'>) => {
  const nodes = s.shapes.filter((x) => x.shape !== 'arrow' && x.shape !== 'path').map((x) => ({ id: x.id, ...boxOf(x) }));
  const labels = s.shapes.filter((x) => x.lx !== undefined && !['box', 'text'].includes(x.shape) && !(x.shape === 'circle' && x.lx === x.x && x.ly === x.y))
    .map((x) => ({ id: `label ${x.id}`, x: x.lx!, y: x.ly!, w: x.lw!, h: x.lh! }));
  const all = [...nodes, ...labels];
  for (const a of all) {
    expect(a.x - a.w / 2, a.id).toBeGreaterThanOrEqual(0);
    expect(a.x + a.w / 2, a.id).toBeLessThanOrEqual(100);
    expect(a.y - a.h / 2, a.id).toBeGreaterThanOrEqual(0);
    expect(a.y + a.h / 2, a.id).toBeLessThanOrEqual(50);
    for (const b of all) if (a.id < b.id && !(a.w > b.w * 1.3 && a.h > b.h * 1.3) && !(b.w > a.w * 1.3 && b.h > a.h * 1.3)) expect(overlap(a, b), `${a.id} × ${b.id}`).toBeLessThan(0.3);
  }
};

describe('the board', () => {
  const shape = (id: string, over: object) => ({ id, shape: 'icon', label: id, x: 50, y: 25, x2: 0, y2: 0, size: 0, from: '', to: '', points: '', n: 0, of: 0, ...over });
  it('separates things the AI put in one spot, or off the board', () => {
    expectTidy({ shapes: layoutBoard([shape('sun', {}), shape('leaf', { x: 52 }), shape('water', { y: 27 }), shape('soil', { x: 400, y: -90, shape: 'box' })]) as never });
  });
  it('keeps the picture still when more is drawn on it', () => {
    const { lesson } = one({ kind: 'board', say: '{a} One. {b} Two.', shapes: [{ id: 'a', shape: 'icon', icon: 'sun', label: 'Sun', x: 20, y: 20 }, { id: 'b', shape: 'icon', icon: 'tree', label: 'Tree', x: 80, y: 20 }] },
      { kind: 'board', keep: true, say: '{b>60,40} It moves.', shapes: [] }, { kind: 'board', keep: true, say: '{c} Three.', shapes: [{ id: 'c', shape: 'icon', icon: 'cloud', x: 20, y: 20 }] });
    const [first, , third] = lesson.scenes;
    expect(third.shapes[0]).toMatchObject({ id: 'a', x: first.shapes[0].x, y: first.shapes[0].y, kept: true });
    expect(third.shapes[1]).toMatchObject({ id: 'b', x: 60 });
    expect(third.shapes[1].y).toBeGreaterThan(38); // as low as its label allows
    expectTidy(third);
  });
});

describe('bad scripts', () => {
  it('false maths never reaches a student', () => {
    expect(checkEquation('3*4 + 2 = 14')).toBe(true);
    expect(checkEquation('3*4 + 2 = 15')).toBe(false);
    expect(checkEquation('E = mc^2')).toBeNull();
    const { lesson, problems } = one({ kind: 'math', say: '{a} Six times seven. {b} Then add.', items: [{ id: 'a', text: '$6 \\cdot 7 = 48$', check: '6*7 = 48' }, { id: 'b', text: '$42 + 1 = 43$', check: '42+1 = 43' }] });
    expect(problems[0]).toContain('6*7 = 48');
    expect(lesson.scenes[0].items.map((x) => x.id)).toEqual(['b']);
  });
  it('a question whose answer is wrong is dropped, not repaired in silence', () => {
    const q = { prompt: 'What is 6 × 7?', options: ['42', '48', '36'], replies: ['a', 'b', 'c'], check: '6*7' };
    expect(one({ kind: 'question', say: 'Well?', question: { ...q, correctIndex: 0 } }).lesson.scenes).toHaveLength(1);
    const wrong = one({ kind: 'question', say: 'Well?', question: { ...q, correctIndex: 1 } });
    expect(wrong.lesson.scenes).toHaveLength(0);
    expect(wrong.problems.join()).toContain('correctIndex');
  });
  it('graphs that cannot be drawn, arrows to nowhere, unknown pictures', () => {
    const g = one({ kind: 'graph', say: 'Look.', heading: 'A curve', shapes: [{ id: 'c', shape: 'curve', fn: 'evil()' }, { id: 'p', shape: 'point', x: 1 }] });
    expect(g.lesson.scenes[0]).toMatchObject({ kind: 'term', shapes: [] });
    const b = one({ kind: 'board', say: '{a} A.', shapes: [{ id: 'a', shape: 'icon', icon: 'dragonfruit', label: 'A' }, { id: 'z', shape: 'arrow', from: 'a', to: 'nobody' }] });
    expect(b.lesson.scenes[0].shapes.map((x) => x.shape)).toEqual(['circle']);
    expect(b.problems.join()).toContain('nobody');
  });

  const DULL: Record<string, string> = {
    en: 'Hello and welcome to this video about gravity.', he: 'שלום לכולם, היום נלמד על כוח הכבידה.', ar: 'مرحبا بكم في هذا الفيديو عن الجاذبية.', ru: 'Привет! Сегодня мы поговорим о гравитации.',
  };
  for (const locale of LOCALES) it(`${locale}: a greeting, only bullet points and no question are all noticed`, () => {
    const list = (say: string): LessonDraft['scenes'][number] => ({ kind: 'list', say, items: [{ id: 'a', text: 'A' }, { id: 'b', text: 'B' }] });
    const problems = prepareLesson(fullLesson({ title: 'T', scenes: [list(DULL[locale]), list('A.'), list('B.'), list('C.')] })).problems.join('\n');
    expect(problems).toContain('greets');
    expect(problems).toContain('no "question"');
    expect(problems).toContain('only words');
    expect(problems).toContain('no {id} cues');
    expect(problems).toContain('recap');
  });
  it('the wrong language is noticed', () => {
    expect(inLanguage(DULL.en.repeat(2), 'he')).toBe(false);
    expect(inLanguage(DULL.he.repeat(2), 'he')).toBe(true);
    expect(inLanguage(DULL.ru.repeat(2), 'en')).toBe(false);
  });
});

describe('playing', () => {
  it('knows exactly what is on the picture at any moment', () => {
    const { lesson } = one({ kind: 'graph', xMin: 0, xMax: 4, say: '{c} A curve. {p} A point {p>3} slides. {-c} Gone.', shapes: [{ id: 'c', shape: 'curve', fn: 'x^2' }, { id: 'p', shape: 'point', x: 1 }] });
    const s = lesson.scenes[0], beats = sceneBeats(s);
    expect([...stageAt(s, beats, 0, 0).shown]).toEqual([]);
    expect([...stageAt(s, beats, 0, 1).shown]).toEqual(['c']);
    expect(stageAt(s, beats, 1, 1).moved.size).toBe(0);
    expect(stageAt(s, beats, 1, 2)).toMatchObject({ focus: 'p' });
    expect(stageAt(s, beats, 1, 2).moved.get('p')).toEqual({ x: 3, y: undefined });
    expect([...stageAt(s, beats, 2, 1).shown]).toEqual(['p']);
  });
  it('things nobody mentions still come in', () => {
    const { lesson } = one({ kind: 'list', say: 'First this. Then that. And the rest.', items: [{ text: 'A' }, { text: 'B' }, { text: 'C' }] });
    const beats = sceneBeats(lesson.scenes[0]);
    expect(beats.flatMap((b) => b.cues.map((c) => c.id))).toEqual(['i1', 'i2', 'i3']);
    expect(beats[2].cues).toHaveLength(1);
  });
  it('lessons saved in the old format still play', () => {
    const o = (over: object) => ({ kind: 'title', heading: 'H', items: [], latex: '', fn: '', xMin: -5, xMax: 5, narration: 'Hello there.', ...over });
    const l = toVideoLesson({ title: 'Old', scenes: [o({}), o({ kind: 'equation', latex: 'y=x^2' }), o({ kind: 'graph', fn: 'x^2' }), o({ kind: 'steps', items: ['a', 'b'] }), o({ kind: 'summary', items: ['x'] })] })!;
    expect(l.scenes.map((s) => s.kind)).toEqual(['hook', 'math', 'graph', 'math', 'recap']);
    expect(l.scenes[1].items[0].text).toBe('$y=x^2$');
    expect(l.scenes[2].shapes[0]).toMatchObject({ shape: 'curve', fn: 'x^2' });
    expect(toVideoLesson(null)).toBeNull();
    expect(toVideoLesson({ v: 2, title: 'x' })).toBeNull();
  });
});
