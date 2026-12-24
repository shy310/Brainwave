import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const vercel = JSON.parse(readFileSync('vercel.json', 'utf8')) as { headers: { source: string; headers: { key: string; value: string }[] }[] };

describe('links that students share', () => {
  it('ask search engines not to list them, and let them read that', () => {
    const rule = vercel.headers.find((h) => h.headers.some((x) => x.key === 'X-Robots-Tag' && x.value === 'noindex'))!;
    const hides = (path: string) => new RegExp(`^${rule.source}$`).test(path);
    expect(['/s/abc-123', '/join/K7WQ2'].every(hides)).toBe(true);
    expect(['/', '/privacy', '/signin', '/settings'].some(hides)).toBe(false);
    // Blocked in robots.txt, the page would never be read, and its "noindex" neither.
    expect(readFileSync('public/robots.txt', 'utf8')).not.toMatch(/^Disallow: \/(s|join|$)/m);
  });
  it('the picture under a link is small enough for WhatsApp, and has the size the page says', () => {
    const png = readFileSync('public/brand/preview.png');
    expect(png.length).toBeLessThan(300_000);
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
  });
});
