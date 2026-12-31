import { describe, expect, it } from 'vitest';
import { arrowsTurn } from '../../src/lib/arrows';

describe('arrows in text that is read from right to left', () => {
  it('turn in Hebrew and Arabic', () => {
    expect(arrowsTurn('לב → ריאות → לב')).toBe(true);
    expect(arrowsTurn('القلب → الرئتان')).toBe(true);
    expect(arrowsTurn('המסלול: לב (4) → ריאות')).toBe(true);
  });
  it('stay in English and Russian, and between two foreign words', () => {
    expect(arrowsTurn('heart → lungs')).toBe(false);
    expect(arrowsTurn('сердце → лёгкие')).toBe(false);
    expect(arrowsTurn('בתהליך CO2 → O2 קורה הרבה')).toBe(false);
    expect(arrowsTurn('שלום')).toBe(false);
  });
  it('with one side foreign, go by how the text begins', () => {
    expect(arrowsTurn('אנזים → ATP')).toBe(true);
    expect(arrowsTurn('ATP → אנרגיה')).toBe(false);
  });
});
