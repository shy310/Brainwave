import { NIGHT_LESSON } from '../../shared/examples/night';
import { splitSentences, spoken } from '../../shared/speech';
import { describe, expect, it } from 'vitest';
import { MOON_LESSON, SKY_EXAMPLE } from '../../shared/examples/moon';
import { SEASONS_LESSON } from '../../shared/examples/seasons';
import { LESSON_EXAMPLES, fullLesson, type LessonDraft } from '../../shared/examples/lessons';
import { LOCALES } from '../../shared/locales';
import { MOON_ROUNDS, SKY, SKY_VIEWS, dayAt, forwards, litPath, litShare, missOf, moonRounds, nearest, phaseAt, sideOf, skyOf, skyStop, stopAfter, stopNamed, yearAt, AXIS } from '../../shared/sky';
import { prepareLesson, sceneText, type LessonScript } from '../../shared/videoLesson';

const moon = (id: string) => skyStop('moon', id)!;

describe('the sky', () => {
  it('the Moon grows from new to full in half a month, and shrinks in the other half', () => {
    const lit = SKY.moon.map((s) => litShare(phaseAt(s.at)));
    [0, 0.146, 0.5, 0.854, 1, 0.854, 0.5, 0.146].forEach((share, i) => expect(lit[i]).toBeCloseTo(share, 2));
    expect(SKY.moon.map((s) => Math.round(dayAt(s.at) * 10) / 10)).toEqual([0, 3.7, 7.4, 11.1, 14.8, 18.5, 22.1, 25.8]);
  });
  it('draws as much light as there is, on the right while it grows and on the left while it shrinks', () => {
    // The outline as points: half a circle and half an ellipse, measured.
    const measure = (phase: number) => {
      const [, sweep, rx, inner] = /0 0 ([01]) 0,1A([\d.]+),1 0 0 ([01]) 0,-1Z/.exec(litPath(1, phase))!;
      const N = 2000, pts: [number, number][] = [];
      for (let i = 0; i <= N; i++) { const a = (i / N) * Math.PI; pts.push([(sweep === '1' ? 1 : -1) * Math.sin(a), -Math.cos(a)]); }
      for (let i = 0; i <= N; i++) { const a = (i / N) * Math.PI; pts.push([(inner === '1' ? -1 : 1) * Math.sin(a) * Number(rx), Math.cos(a)]); }
      let area = 0, cx = 0;
      pts.forEach(([x, y], i) => { const [u, v] = pts[(i + 1) % pts.length], c = x * v - u * y; area += c / 2; cx += (x + u) * c / 6; });
      return { share: Math.abs(area) / Math.PI, side: Math.abs(area) < 1e-6 ? 0 : Math.sign(Math.round((cx / area) * 1000)) };
    };
    for (const p of [20, 45, 90, 135, 170, 190, 225, 270, 315, 340]) {
      const m = measure(p);
      expect(m.share, `${p}`).toBeCloseTo(litShare(p), 3);
      expect(m.side, `${p}`).toBe(p < 180 ? 1 : -1);
    }
  });
  it('in June the north leans towards the sun, in December away from it, and the axis never changes', () => {
    // The sun stands at 0: towards it is the other way than the Earth's own place.
    expect(Math.sign(AXIS.x * -yearAt(skyStop('year', 'june')!.at).x)).toBe(1);
    expect(Math.sign(AXIS.x * -yearAt(skyStop('year', 'december')!.at).x)).toBe(-1);
    // Behind the sun we look at the bright side, in front of it at the dark one.
    expect(yearAt(skyStop('year', 'march')!.at).phase).toBeGreaterThan(150);
    expect(yearAt(skyStop('year', 'september')!.at).phase).toBeLessThan(30);
  });
  it('everything goes forwards, once round and on', () => {
    expect(stopAfter('moon', 'waning-crescent')!.id).toBe('new-moon');
    expect(SKY.day.map((s) => stopAfter('day', s.id)!.id)).toEqual(['sunset', 'midnight', 'sunrise', 'noon']);
    expect(forwards(315, 0)).toBe(360);
    expect(forwards(370, 0)).toBe(720);
    for (const v of SKY_VIEWS) for (const s of SKY[v]) { expect(nearest(v, s.at + 361).id).toBe(s.id); for (const l of LOCALES) expect(stopNamed(v, s.name[l]), s.name[l]).toBe(s.id); }
    expect(stopNamed('moon', 'A new moon')).toBe('new-moon');
    expect(['Moon phases', 'the seasons', 'day and night', 'mars'].map(skyOf)).toEqual(['moon', 'year', 'day', null]);
  });
  it('the game asks for different moons and knows a mirrored one', () => {
    for (let i = 0; i < 20; i++) expect(new Set(moonRounds().map((s) => s.id)).size).toBe(MOON_ROUNDS);
    expect(missOf(moon('first-quarter'), moon('last-quarter'))).toBe('mirrored');
    expect(missOf(moon('waxing-crescent'), moon('waning-crescent'))).toBe('mirrored');
    expect(missOf(moon('full-moon'), moon('new-moon'))).toBe('opposite');
    expect(missOf(moon('waxing-crescent'), moon('waning-gibbous'))).toBe('opposite');
    expect(missOf(moon('full-moon'), moon('waxing-gibbous'))).toBeNull();
    expect(SKY.moon.map(sideOf)).toEqual(['new', 'growing', 'growing', 'growing', 'full', 'shrinking', 'shrinking', 'shrinking']);
  });
});

describe('the lesson about the moon', () => {
  it.each(LOCALES)('has nothing to correct (%s)', (locale) => {
    const { lesson, problems } = prepareLesson(fullLesson(MOON_LESSON[locale]), locale);
    expect(problems).toEqual([]);
    expect(lesson.scenes.map((s) => s.kind)).toEqual(['hook', 'sky', 'question', 'sky', 'question', 'compare', 'recap']);
    expect(lesson.scenes[2].keep).toBe(true);
    expect(sceneText(lesson.scenes[1])).toContain(moon('full-moon').name[locale]);
  });
  const problems = (change: (s: LessonDraft['scenes']) => void) => {
    const scenes = structuredClone(SKY_EXAMPLE); change(scenes);
    const base = fullLesson(LESSON_EXAMPLES.en);
    return prepareLesson({ ...base, scenes: [base.scenes[0], ...fullLesson({ ...LESSON_EXAMPLES.en, scenes }).scenes, ...base.scenes.slice(1)] } as LessonScript, 'en').problems.join('\n');
  };
  it('finds what an AI gets wrong', () => {
    expect(problems((s) => { s[1].question!.correctIndex = 1; })).toContain('the next part is the full moon');
    expect(problems((s) => { s[1].question!.check = 'after noon'; })).toContain('the picture "moon" has no "noon"');
    expect(problems((s) => { s[0].items = [{ id: 'a', text: 'mars' }]; })).toContain('there is no picture of the sky "mars"');
    expect(problems((s) => { s[0].say = 'The moon {eclipse} goes dark.'; })).toContain('{eclipse} isn\'t in the picture "moon"');
  });
});

describe('the lesson about day and night, for the youngest', () => {
  it.each(LOCALES)('has nothing to correct, and is told in short sentences (%s)', (locale) => {
    const { lesson, problems } = prepareLesson(fullLesson(NIGHT_LESSON[locale]), locale);
    expect(problems).toEqual([]);
    expect(lesson.scenes.map((s) => s.kind)).toEqual(['hook', 'question', 'sky', 'question', 'sky', 'compare', 'flow', 'recap']);
    const sentences = lesson.scenes.flatMap((s) => splitSentences(spoken(s.say))).map((x) => x.split(/\s+/).length);
    expect(Math.max(...sentences)).toBeLessThanOrEqual(17);
    expect(sentences.reduce((a, b) => a + b) / sentences.length).toBeLessThan(8);
  });
});

describe('the lesson about the seasons', () => {
  /** Hours between sunrise and sunset, with the light bent by the air. */
  const light = (lat: number, lean: number) => {
    const rad = Math.PI / 180, up = Math.sin(-0.833 * rad);
    return (2 * Math.acos((up - Math.sin(lat * rad) * Math.sin(lean * rad)) / (Math.cos(lat * rad) * Math.cos(lean * rad)))) / rad / 15;
  };
  const PLACES = { en: 40.7, he: 31.8, ar: 30, ru: 55.75 };
  it.each(LOCALES)('has nothing to correct, and the hours of light are right (%s)', (locale) => {
    const { lesson, problems } = prepareLesson(fullLesson(SEASONS_LESSON[locale]), locale);
    expect(problems).toEqual([]);
    expect(lesson.scenes.map((s) => s.kind)).toEqual(['hook', 'question', 'sky', 'question', 'board', 'bars', 'compare', 'recap']);
    const [june, december] = lesson.scenes[5].items.map((x) => x.value);
    expect(Math.abs(june - light(PLACES[locale], 23.44))).toBeLessThan(0.3);
    expect(Math.abs(december - light(PLACES[locale], -23.44))).toBeLessThan(0.3);
  });
  it('the slanted light covers twice as much ground, with the same distance between its rays', () => {
    const { lesson } = prepareLesson(fullLesson(SEASONS_LESSON.en), 'en'), at = (id: string) => lesson.scenes[4].shapes.find((x) => x.id === id)!;
    const across = (a: string, b: string) => { const s = at(a), dx = s.x2 - s.x, dy = s.y2 - s.y; return Math.abs((at(b).x - s.x) * dy) / Math.hypot(dx, dy); };
    expect(across('l1', 'l2')).toBeCloseTo(across('h1', 'h2'), 1);
    expect((at('l3').x2 - at('l1').x2) / (at('h3').x2 - at('h1').x2)).toBe(2);
  });
});
