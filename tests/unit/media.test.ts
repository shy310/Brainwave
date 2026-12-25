import { describe, expect, it } from 'vitest';
import { compilePlot, samplePlot } from '../../shared/math/plot';
import { MediaSourceSchema } from '../../shared/media';
import { fullLesson, type LessonDraft } from '../../shared/examples/lessons';
import { prepareLesson } from '../../shared/videoLesson';

const kindOf = (scene: Partial<LessonDraft['scenes'][number]>) => prepareLesson(fullLesson({ title: 'T', scenes: [{ kind: 'term', heading: 'H', say: 'Hi.', ...scene }] })).lesson.scenes[0].kind;

describe('plots', () => {
  it('compiles plain math in x and refuses anything else', () => {
    expect(compilePlot('y = x^2 - 2*x')?.evaluate({ x: 3 })).toBe(3);
    expect(compilePlot('sin(x) + cos(pi*x)')).not.toBeNull();
    expect(compilePlot('import("fs")')).toBeNull();
    expect(compilePlot('a = 5')).toBeNull();
    expect(compilePlot('z + 1')).toBeNull();
    expect(compilePlot('')).toBeNull();
  });

  it('breaks the line at gaps', () => {
    const lines = samplePlot('1/x', -1, 1, 100);
    expect(lines.length).toBe(2);
    expect(samplePlot('sqrt(x)', -4, 4, 80).length).toBe(1);
  });
});

describe('scenes', () => {
  it('falls back when a visual cannot be drawn', () => {
    const curve = (fn: string) => [{ id: 'c', shape: 'curve' as const, fn }];
    expect(kindOf({ kind: 'graph', shapes: curve('evil()'), items: [{ text: '$y=x$' }] })).toBe('list');
    expect(kindOf({ kind: 'graph', shapes: curve('evil()') })).toBe('term');
    expect(kindOf({ kind: 'math', items: [{ text: ' ' }] })).toBe('term');
    expect(kindOf({ kind: 'cycle', items: [{ text: 'a' }, { text: 'b' }] })).toBe('list');
    expect(kindOf({ kind: 'graph', shapes: curve('x^2'), xMin: 3, xMax: 1 })).toBe('graph'); // the range is repaired
  });

  it('needs exactly one source', () => {
    expect(MediaSourceSchema.safeParse({ prompt: 'photosynthesis' }).success).toBe(true);
    expect(MediaSourceSchema.safeParse({}).success).toBe(false);
    expect(MediaSourceSchema.safeParse({ prompt: 'abc', topicId: 'math-k-t1' }).success).toBe(false);
  });
});

import { estimateMs, splitSentences } from '../../src/features/media/speech';

describe('narration', () => {
  it('splits narration into sentences', () => {
    expect(splitSentences('Hello there. How are you? Great!')).toEqual(['Hello there.', 'How are you?', 'Great!']);
    expect(splitSentences('No full stop at the end')).toEqual(['No full stop at the end']);
    expect(splitSentences('שלום. מה שלומך?')).toEqual(['שלום.', 'מה שלומך?']);
    expect(splitSentences('He said "wow." Then left.')).toEqual(['He said "wow."', 'Then left.']);
  });

  it('estimates speaking time', () => {
    expect(estimateMs('one two three four five six seven eight nine ten')).toBeGreaterThan(3000);
    expect(estimateMs('hi', 2)).toBe(1200);
  });
});

import { cleanSpoken } from '../../shared/media';
import { preparePodcast } from '../../shared/podcast';

describe('podcasts', () => {
  it('strips Markdown and LaTeX from spoken lines', () => {
    expect(cleanSpoken('A coffee is $5 and **two** are $10.')).toBe('A coffee is $5 and two are $10.');
    expect(cleanSpoken('So **x squared** is $x^2$ \\cdot fun # yes')).toBe('So x squared is x squared times fun yes');
  });

  it('cleans lines and always starts with a chapter', () => {
    const p = preparePodcast({
      title: 'Ep', hosts: [{ name: 'Maya', role: '' }, { name: 'Sam', role: '' }],
      lines: [{ speaker: 0, text: 'Hi!', chapter: '' }, { speaker: 1, text: '**', chapter: '' }, { speaker: 1, text: 'Hello.', chapter: ' Part 2 ' }],
    }, { locale: 'en' }).script;
    expect(p.lines).toMatchObject([{ speaker: 0, text: 'Hi!', chapter: 'Ep' }, { speaker: 1, text: 'Hello.', chapter: 'Part 2' }]);
    expect(p.lines).toHaveLength(2);
  });
});

import { findSpeech } from '../../src/features/media/cloudVoice';

describe('silence around a voice file', () => {
  it('finds where the words are', () => {
    const rate = 8000, clip = new Float32Array(rate * 2);
    for (let i = rate * 0.5; i < rate * 1.2; i++) clip[i] = Math.sin(i / 3) * 0.3;
    for (let i = 0; i < rate * 0.4; i++) clip[i] = 0.002 * Math.sin(i); // hiss before the first word
    const b = findSpeech(clip, rate)!;
    expect(b.start).toBeCloseTo(0.46, 1);
    expect(b.end).toBeCloseTo(1.29, 1);
    expect(findSpeech(new Float32Array(800), rate)).toBeNull();
  });
});
