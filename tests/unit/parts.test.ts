import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { LOCALES } from '../../shared/locales';
import { PARTS, PICTURES, askParts } from '../../shared/parts';
import { JOBS } from '../../src/features/game/partsTexts';

describe('pictures with parts', () => {
  it('every part has a place, a name of its own and a job in every language', () => {
    for (const pic of PICTURES) for (const locale of LOCALES) {
      const names = PARTS[pic].map((x) => x.name[locale]);
      expect(new Set(names).size).toBe(names.length);
      for (const x of PARTS[pic]) {
        expect(JOBS[locale][x.id], `${locale} ${x.id}`).toMatch(/\S.*\.$/);
        // The job stands in for the picture when someone can't see it, so it must not say the name.
        expect(JOBS[locale][x.id].toLowerCase(), `${locale} ${x.id}`).not.toContain(x.name[locale].toLowerCase());
        expect(x.at.every((n) => n > 0 && n < 50)).toBe(true);
      }
    }
  });
  it('no job is left over', () => {
    const ids = new Set(PICTURES.flatMap((p) => PARTS[p].map((x) => x.id)));
    for (const locale of LOCALES) expect(Object.keys(JOBS[locale]).filter((id) => !ids.has(id))).toEqual([]);
  });
  it('every part is drawn', () => {
    const code = readFileSync('src/features/videos/stage/PartsDrawing.tsx', 'utf8');
    for (const pic of PICTURES) for (const x of PARTS[pic]) expect(code, x.id).toContain(`d('${x.id}'`);
  });
  it('what only plants have is not in the animal cell', () => {
    const has = (p: 'animal' | 'plant') => PARTS[p].map((x) => x.id);
    for (const id of ['wall', 'chloroplast', 'vacuole']) { expect(has('plant')).toContain(id); expect(has('animal')).not.toContain(id); }
    expect(has('plant')).toContain('mitochondrion');
  });
  it('asks for every part once, with four different names and the right one among them', () => {
    for (const pic of PICTURES) {
      const asks = askParts(pic);
      expect(asks.map((a) => a.part).sort()).toEqual(PARTS[pic].map((x) => x.id).sort());
      for (const a of asks) { expect(a.options).toContain(a.part); expect(new Set(a.options).size).toBe(4); }
    }
    expect(askParts('heart', Math.random, ['aorta']).map((a) => a.part)).toEqual(['aorta']);
  });
});
