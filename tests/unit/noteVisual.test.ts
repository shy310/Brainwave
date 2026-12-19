import { describe, expect, it } from 'vitest';
import { sanitizeNoteVisual, type NoteVisual } from '../../shared/lectures';

const v = (o: Partial<NoteVisual>): NoteVisual => ({ kind: 'flow', title: 't', items: [], rows: [], fn: '', xMin: 0, xMax: 0, ...o });

describe('sanitizeNoteVisual', () => {
  it('keeps a flow with at least two steps, trimmed', () => {
    expect(sanitizeNoteVisual(v({ items: [' a ', '', 'b'] }))?.items).toEqual(['a', 'b']);
    expect(sanitizeNoteVisual(v({ items: ['only'] }))).toBeUndefined();
  });
  it('keeps a table with a header and rows of the same width', () => {
    const t = sanitizeNoteVisual(v({ kind: 'table', rows: [['A', 'B'], ['1', '2'], ['3'], ['', '']] }));
    expect(t?.rows).toEqual([['A', 'B'], ['1', '2']]);
    expect(sanitizeNoteVisual(v({ kind: 'table', rows: [['A', 'B']] }))).toBeUndefined();
    expect(sanitizeNoteVisual(v({ kind: 'table', rows: [['A'], ['1']] }))).toBeUndefined();
  });
  it('keeps a graph only when the function parses and the range is real', () => {
    expect(sanitizeNoteVisual(v({ kind: 'graph', fn: 'x^2', xMin: -2, xMax: 2 }))).toBeTruthy();
    expect(sanitizeNoteVisual(v({ kind: 'graph', fn: 'x^2', xMin: 2, xMax: 2 }))).toBeUndefined();
    expect(sanitizeNoteVisual(v({ kind: 'graph', fn: 'import(1)', xMin: 0, xMax: 1 }))).toBeUndefined();
  });
  it('passes undefined through', () => expect(sanitizeNoteVisual(undefined)).toBeUndefined());
});
