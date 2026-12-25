import { describe, expect, it } from 'vitest';
import { crossText, isShare, parseCross, shareOf, squareOf, wrongCross, type Cross } from '../../shared/genes';
import { LESSON_EXAMPLES, fullLesson } from '../../shared/examples/lessons';
import { GENES_EXAMPLE, PEAS_LESSON } from '../../shared/examples/peas';
import { LOCALES } from '../../shared/locales';
import { parseBeats } from '../../shared/speech';
import { prepareLesson, sceneBeats, stageAt, type LessonScript } from '../../shared/videoLesson';

const read = (text: string): Cross => { const r = parseCross(text); if ('error' in r) throw new Error(r.error); return r.cross; };
const error = (text: string) => { const r = parseCross(text); return 'error' in r ? r.error : ''; };
const PEAS = 'R "round", r "wrinkled"', FLOWERS = 'RR "red", RW "pink", WW "white"';

describe('reading a cross', () => {
  it('reads what an AI writes, and writes it one way', () => {
    expect(crossText(read('rR × RR : r "wrinkled", R "round"'))).toBe(`Rr x RR: ${PEAS}`);
    expect(crossText(read(`Rr x Rr: ${PEAS}; children: 1 r, 3 R`))).toBe(`Rr x Rr: ${PEAS}; children 3 R, 1 r`);
    expect(crossText(read(`WR x RW: WW "white", RR "red", WR "pink"`))).toBe(`RW x RW: ${FLOWERS}`);
  });
  it.each([
    ['round x wrinkled', 'two parents'], [`Rr x Tt: ${PEAS}`, 'no look'], ['Rr x Rr: R round, r wrinkled', 'in quotes'], ['Ss x Ss: S "round", s "wrinkled"', 'too much alike'],
    ['Rr x Rr: R "round"', 'two looks'], ['RW x RW: RR "red", WW "white"', 'three looks'], [`RR x Rr: ${PEAS}; children 3 R, 1 r`, "can't have a child"], [`Rr x Rr: ${PEAS}; children 13 R`, '1 to 12'],
  ])('%s', (text, why) => expect(error(text)).toContain(why));
});

describe('the square', () => {
  // Worked out by hand.
  it.each([
    [`Rr x Rr: ${PEAS}`, ['RR', 'Rr', 'Rr', 'rr'], { R: 3, r: 1, RR: 1, Rr: 2, rr: 1 }],
    [`RR x rr: ${PEAS}`, ['Rr', 'Rr', 'Rr', 'Rr'], { R: 4, r: 0, Rr: 4 }],
    [`Rr x rr: ${PEAS}`, ['Rr', 'rr', 'Rr', 'rr'], { R: 2, r: 2 }],
    [`RW x RW: ${FLOWERS}`, ['RR', 'RW', 'RW', 'WW'], { RR: 1, RW: 2, WW: 1 }],
    [`RR x RW: ${FLOWERS}`, ['RR', 'RR', 'RW', 'RW'], { RR: 2, RW: 2, WW: 0 }],
  ])('%s', (text, fields, shares) => {
    const c = read(text);
    expect(squareOf(c)).toEqual(fields);
    for (const [k, n] of Object.entries(shares)) expect(shareOf(c, k), k).toBe(n);
    expect(shareOf(c, 'T')).toBe(null);
  });
  it('checks what is said about it', () => {
    const c = read(`Rr x Rr: ${PEAS}; children 4 R, 0 r`);
    for (const ok of ['R=3, r=1', 'r=1/4', 'R=75%', 'rR=1/2', 'RR=1, Rr=2, rr=1']) expect(wrongCross(c, 'ratio', ok), ok).toBe(null);
    expect(wrongCross(c, 'ratio', 'r=2')).toContain('1 times in 4');
    expect(wrongCross(c, 'ratio', 'x=1')).toContain('neither');
    expect(wrongCross(c, 'children', 'R=4, r=0')).toBe(null);
    expect(wrongCross(c, 'children', 'R=3')).toContain('4 are R');
  });
  it('reads a share in an option', () => {
    for (const [o, n] of [['1 in 4', 1], ['25 %', 1], ['٪25'.replace('٪25', '25٪'), 1], ['$\\frac{3}{4}$', 3], ['2 из 4', 2], ['0 in 4: the big R wins', 0], ['4 מתוך 4', 4]] as const) expect(isShare(o, n), o).toBe(true);
    expect(isShare('1 in 4', 2)).toBe(false);
    expect(isShare('never', 0)).toBe(null);
  });
});

describe('the lesson about peas', () => {
  it.each(LOCALES)('has nothing to correct (%s)', (locale) => {
    const { lesson, problems } = prepareLesson(fullLesson(PEAS_LESSON[locale]), locale);
    expect(problems).toEqual([]);
    expect(lesson.scenes.map((s) => s.kind)).toEqual(['hook', 'genes', 'question', 'genes', 'genes', 'question', 'bars', 'compare', 'recap']);
    expect(lesson.cards).toHaveLength(3);
  });
  const withScenes = (change: (s: typeof GENES_EXAMPLE) => void) => {
    const scenes = structuredClone(GENES_EXAMPLE); change(scenes);
    const base = fullLesson(LESSON_EXAMPLES.en);
    return prepareLesson({ ...base, scenes: [base.scenes[0], ...fullLesson({ ...LESSON_EXAMPLES.en, scenes }).scenes, ...base.scenes.slice(1)] } as LessonScript, 'en').problems.join('\n');
  };
  it('finds what an AI gets wrong', () => {
    expect(withScenes((s) => { s[1].say = s[1].say.replace('{ratio R=3, r=1}', '{ratio R=2, r=2}'); })).toContain('R comes 3 times in 4, not 2');
    expect(withScenes((s) => { s[0].question!.correctIndex = 2; })).toContain('the answer is 1/4');
    expect(withScenes((s) => { s[2].items![0].text = s[2].items![0].text!.replace('4 R, 0 r', '3 R, 1 r'); })).toContain('in this family 3 are R, not 4');
    expect(withScenes((s) => { s[1].items![0].text = 'round x wrinkled'; })).toContain("can't be drawn");
    expect(withScenes((s) => { s[0].question!.check = 'genes r'; })).toContain('no cross before it');
  });
  it('the same parents keep their square, and only the family changes', () => {
    const s = prepareLesson(fullLesson(PEAS_LESSON.en), 'en').lesson.scenes[4], beats = sceneBeats(s), end = stageAt(s, beats, beats.length - 1, beats.at(-1)!.cues.length);
    expect(['split', 'square', 'children', 'f3'].every((x) => end.shown.has(x))).toBe(true);
    const at = beats.findIndex((b) => b.cues.some((c) => c.id === 'f2')), then = stageAt(s, beats, at, beats[at].cues.findIndex((c) => c.id === 'f2') + 1);
    expect(then.shown.has('children')).toBe(false);
    expect(then.shown.has('square')).toBe(true);
    expect(parseBeats('{ratio R=3, r=1} Three.')[0].cues[0]).toMatchObject({ id: 'ratio', claim: 'R=3, r=1' });
  });
});
