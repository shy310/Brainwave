import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { regex, withoutLookbehind } from '@shared/regex';
import { INLINE, plain } from '@shared/plain';

const root = join(__dirname, '../..');
const files = ['src', 'shared'].flatMap((d) => (readdirSync(join(root, d), { recursive: true }) as string[]).filter((f) => /\.(tsx?|css)$/.test(f)).map((f) => `${d}/${f}`));

/** What the last iPhones and iPads that stay on iOS 15 can't do (Safari 15.4 to 15.8), and what to do instead. */
const TOO_NEW: [RegExp, string][] = [
  [/\(\?<[=!]/, 'use regex() from shared/regex.ts: in Safari 15 a lookbehind stops the whole file from loading'],
  [/\.(toSorted|toReversed|toSpliced)\(/, 'copy the list first: [...list].sort()'],
  [/withResolvers|Object\.groupBy|Map\.groupBy|Array\.fromAsync|URL\.(canParse|parse)\(|AbortSignal\.(any|timeout)\(/, 'write it out'],
  [/bg-gradient-to-/, 'use bg-linear-to-: the old name has no colours before Chrome 111 and Safari 16.2'],
];

describe('devices that schools still use', () => {
  it('our code has nothing an iPad Air 2 stumbles over', () => {
    const found = files.filter((f) => f !== 'shared/regex.ts' && f !== 'shared/oldEngine.ts').flatMap((f) => {
      const text = readFileSync(join(root, f), 'utf8').split('\n').map((l) => (/regex\(/.test(l) || (f === 'shared/fairQuiz.ts' && /String\.raw/.test(l)) ? '' : l)).join('\n');
      return TOO_NEW.filter(([r]) => r.test(text)).map(([, tip]) => `${f}: ${tip}`);
    });
    expect(found).toEqual([]);
  });

  it('a pattern without its look behind still finds what it is for', () => {
    expect(withoutLookbehind(String.raw`(?<![\\$\w])\$(?!\s)a(?<!\s)\$(?<!\p{L})b(?<!x)`)).toBe(String.raw`\$(?!\s)a\$b`);
    const old = new RegExp(withoutLookbehind(INLINE.source), 'g');
    expect(old.source).not.toMatch(/\(\?<[=!]/);
    const text = 'The **slope** is $3x$ and *not* `y`, it costs $5 or $6.';
    expect([...text.matchAll(old)].map((m) => m[0])).toEqual([...text.matchAll(INLINE)].map((m) => m[0]));
    expect(plain('**Hi** $x$')).toBe('Hi x');
  });

  it('is used as written wherever the browser can', () => { expect(regex('(?<!a)b', 'g').source).toBe('(?<!a)b'); });
});
