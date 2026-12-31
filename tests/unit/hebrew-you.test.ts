import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';

/** Hebrew has one „you” for a boy, a girl and many. The app always speaks to many (אתם), so it never changes halfway and never guesses. */
const ONE = ['שלך', 'לך', 'אותך', 'אליך', 'עליך', 'ממך', 'אצלך', 'איתך', 'בשבילך', 'בעצמך', 'ענית', 'טעית', 'סיימת', 'למדת', 'זכרת', 'שכחת', 'חזרת', 'ידעת', 'בחרת', 'סימנת', 'הגעת', 'התנתקת', 'שהפסקת'];
const files = (dir: string): string[] => readdirSync(dir).flatMap((n) => { const p = join(dir, n); return statSync(p).isDirectory() ? files(p) : /\.tsx?$/.test(n) ? [p] : []; });

it('speaks to the student in one way in Hebrew', () => {
  const found = [...files('src'), 'server/parentMail.ts'].flatMap((f) => readFileSync(f, 'utf8').split('\n').flatMap((line, i) =>
    ONE.filter((w) => new RegExp(`(?<![א-ת])[ושכ]?${w}(?![א-ת])`).test(line)).map((w) => `${f}:${i + 1} ${w}: ${line.trim().slice(0, 140)}`)));
  expect(found).toEqual([]);
});
