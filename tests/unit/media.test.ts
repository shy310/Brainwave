import { describe, expect, it } from 'vitest';
import { compilePlot, samplePlot } from '../../shared/math/plot';
import { MediaSourceSchema, sanitizeScene, type Scene } from '../../shared/media';
import { layoutDiagram } from '../../src/features/videos/diagramLayout';

const scene = (over: Partial<Scene>): Scene => ({ kind: 'title', heading: 'H', items: [], edges: [], latex: '', fn: '', xMin: -5, xMax: 5, narration: 'Hi.', ...over });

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
    expect(sanitizeScene(scene({ kind: 'graph', fn: 'evil()', latex: 'y=x' })).kind).toBe('equation');
    expect(sanitizeScene(scene({ kind: 'graph', fn: 'x', xMin: 3, xMax: 1, items: ['a'] })).kind).toBe('bullets');
    expect(sanitizeScene(scene({ kind: 'equation', latex: ' ' })).kind).toBe('title');
    expect(sanitizeScene(scene({ kind: 'steps', items: ['', ' '] })).kind).toBe('title');
    expect(sanitizeScene(scene({ kind: 'graph', fn: 'x^2' })).kind).toBe('graph');
  });

  it('keeps diagrams drawable', () => {
    const d = sanitizeScene(scene({
      kind: 'diagram', items: ['Sun', 'Leaf', 'Sugar', ' '],
      edges: [{ from: 0, to: 1, label: ' powers ' }, { from: 1, to: 2, label: '' }, { from: 1, to: 2, label: 'dup' }, { from: 2, to: 2, label: '' }, { from: 1, to: 7, label: '' }],
    }));
    expect(d.kind).toBe('diagram');
    expect(d.items).toEqual(['Sun', 'Leaf', 'Sugar']);
    expect(d.edges).toEqual([{ from: 0, to: 1, label: 'powers' }, { from: 1, to: 2, label: '' }]);
    expect(sanitizeScene(scene({ kind: 'diagram', items: ['Alone'] })).kind).toBe('bullets');
    // Videos saved before diagrams existed have no edges at all.
    expect(sanitizeScene({ ...scene({ kind: 'bullets', items: ['a'] }), edges: undefined as never }).edges).toEqual([]);
  });

  it('lays out diagram boxes inside the frame', () => {
    const inFrame = (ps: { x: number; y: number }[]) => ps.every((p) => p.x > 5 && p.x < 95 && p.y > 5 && p.y < 95);
    const chain = layoutDiagram(3, [{ from: 0, to: 1, label: '' }, { from: 1, to: 2, label: '' }]);
    expect(chain[0].x).toBeLessThan(chain[1].x);
    expect(chain[1].x).toBeLessThan(chain[2].x);
    const branch = layoutDiagram(3, [{ from: 0, to: 1, label: '' }, { from: 0, to: 2, label: '' }]);
    expect(branch[1].x).toBe(branch[2].x);
    expect(branch[1].y).not.toBe(branch[2].y);
    const cycle = layoutDiagram(4, [{ from: 0, to: 1, label: '' }, { from: 1, to: 2, label: '' }, { from: 2, to: 3, label: '' }, { from: 3, to: 0, label: '' }]);
    expect(new Set(cycle.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)).size).toBe(4);
    expect(inFrame(chain) && inFrame(branch) && inFrame(cycle) && inFrame(layoutDiagram(5, []))).toBe(true);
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

import { cleanSpoken, sanitizePodcast } from '../../shared/media';

describe('podcasts', () => {
  it('strips Markdown and LaTeX from spoken lines', () => {
    expect(cleanSpoken('So **x squared** is $x^2$ \\cdot fun # yes')).toBe('So x squared is x^2 fun yes');
  });

  it('cleans lines and always starts with a chapter', () => {
    const p = sanitizePodcast({
      title: 'Ep', hosts: [{ name: 'Maya', role: '' }, { name: 'Sam', role: '' }],
      lines: [{ speaker: 0, text: 'Hi!', chapter: '' }, { speaker: 1, text: '**', chapter: '' }, { speaker: 1, text: 'Hello.', chapter: ' Part 2 ' }],
    });
    expect(p.lines).toEqual([{ speaker: 0, text: 'Hi!', chapter: 'Ep' }, { speaker: 1, text: 'Hello.', chapter: 'Part 2' }]);
  });
});
