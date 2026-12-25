/**
 * Does what a student saved with an older version open in this one, and is all of it still there afterwards?
 *   npx tsx scripts/walk/old-data.ts <folder with dumps> [base=http://localhost:4173]
 * A dump is a JSON file { local: { 'bw.lectures': '…', … }, session?: {…} }. docs/nonstop/PROGRESS.md says how
 * to make them from an older version. Every page that shows saved things is opened; the script writes down
 * errors, empty pages, "undefined" on the screen, and saved things that were gone or changed afterwards.
 */
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';

const [folder, BASE = 'http://localhost:4173'] = process.argv.slice(2);
type Dump = { file: string; local: Record<string, string>; session?: Record<string, string> };
const dumps = readdirSync(folder).filter((f) => f.endsWith('.json')).map((file): Dump => ({ file, ...JSON.parse(readFileSync(path.join(folder, file), 'utf8')) as Omit<Dump, 'file'> }));

/** What a student would miss. The rest (theme, drafts, last band) may change by itself. */
const PRECIOUS = ['bw.lectures', 'bw.lectureFolders', 'bw.media', 'bw.exams', 'bw.deadlines', 'bw.classSlots', 'bw.cardReviews', 'bw.mistakes', 'bw.progress', 'bw.studyDays', 'bw.groups', 'bw.groupScores', 'bw.grader.history', 'bw.demoProfile', 'bw.essays'];
const list = <T extends { id: string }>(d: Dump, key: string): T[] => { try { const x: unknown = JSON.parse(d.local[key] ?? '[]'); return Array.isArray(x) ? x as T[] : []; } catch { return []; } };
/** Everything the old text says that the new one doesn't: things that were lost, not things that were added. */
const lost = (before: unknown, after: unknown, at = ''): string[] => {
  if (before === null || before === '' || before === undefined) return [];
  if (Array.isArray(before)) {
    if (!Array.isArray(after)) return [at];
    // A list with ids may be sorted differently.
    const id = (x: unknown) => (x && typeof x === 'object' && 'id' in x ? (x as { id: string }).id : undefined);
    return before.flatMap((x, i) => lost(x, id(x) === undefined ? after[i] : after.find((y) => id(y) === id(x)), `${at}[${id(x) ?? i}]`));
  }
  if (typeof before === 'object') return after && typeof after === 'object' ? Object.entries(before).flatMap(([k, v]) => lost(v, (after as Record<string, unknown>)[k], `${at}.${k}`)) : [at];
  return before === after || /updated_at|updatedAt|lastSeen|open/i.test(at) ? [] : [`${at}: ${JSON.stringify(before).slice(0, 60)} → ${JSON.stringify(after)?.slice(0, 60)}`];
};

const found = new Map<string, string[]>();
const note = (what: string, where: string) => { const key = what.replace(/[0-9a-f]{8}-[0-9a-f-]{27}|\d+/g, '#').slice(0, 260); found.set(key, [...(found.get(key) ?? []), where]); };
const browser = await chromium.launch();
let pages = 0;
const work = [...dumps];
await Promise.all(Array.from({ length: 2 }, async () => {
  for (let d = work.pop(); d; d = work.pop()) {
    if (!d.local['bw.demoUser']) continue;
    const context = await browser.newContext({ viewport: { width: 390, height: 780 }, reducedMotion: 'reduce', serviceWorkers: 'block' });
    await context.route('**/api/ai/**', (r) => r.fulfill({ status: 503, json: { error: 'No AI here.' } }));
    await context.route(/^https?:\/\/(?!localhost)/, (r) => r.abort());
    const page = await context.newPage();
    let here = '';
    page.on('pageerror', (e) => note(`ERROR ${e.message} ${e.stack?.split('\n').slice(1, 3).join(' ') ?? ''}`, here));
    page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) note(`console: ${m.text()}`, here); });
    await page.goto(`${BASE}/api/health`);
    await page.evaluate((x) => { for (const [k, v] of Object.entries(x.local)) localStorage.setItem(k, v); for (const [k, v] of Object.entries(x.session ?? {})) sessionStorage.setItem(k, v); }, d);
    const topics = Object.keys((() => { try { return JSON.parse(d.local['bw.progress'] ?? '{}') as object; } catch { return {}; } })()).filter((t) => /-t\d+$/.test(t));
    const PATHS = ['/', '/lectures', '/lectures/study', '/lectures/review', '/lectures/schedule', '/learn', '/videos', '/podcasts', '/tutor', '/grader', '/practice', '/exams', '/calendar', '/play', '/groups', '/settings', '/search?q=the',
      ...list(d, 'bw.lectures').slice(0, 4).flatMap((l) => [`/lectures/${l.id}`, `/lectures/${l.id}/map`, `/lectures/${l.id}/cheatsheet`, `/lectures/${l.id}/recall`, `/lectures/${l.id}/print`]),
      ...list<{ id: string; kind: string }>(d, 'bw.media').slice(0, 4).map((m) => `/${m.kind === 'video' ? 'videos' : 'podcasts'}/${m.id}`),
      ...list(d, 'bw.exams').slice(0, 3).map((e) => `/exams/${e.id}`), ...list(d, 'bw.groups').slice(0, 2).map((g) => `/groups/${g.id}`), ...topics.slice(0, 2).map((t) => `/learn/topic/${t}`)];
    for (const at of PATHS) {
      here = `${at}  (${d.file})`;
      pages++;
      await page.goto(BASE + at, { waitUntil: 'domcontentloaded' });
      await page.locator('h1').first().waitFor({ timeout: 10_000 }).catch(() => { if (!at.endsWith('/print')) note('no heading', here); });
      await page.waitForTimeout(250);
      // Each view of a lecture, and the first thing to start on it.
      if (/^\/lectures\/[^/]+$/.test(at) && !/study|review|schedule/.test(at)) {
        for (const r of await page.locator('main input[type=radio]').all()) { await r.check({ force: true, timeout: 1500 }).catch(() => {}); await page.waitForTimeout(120); }
      }
      const bad = await page.evaluate(() => {
        const text = document.body.innerText;
        return [document.querySelector('[data-route-error]') && 'error page', /\b(undefined|NaN|\[object Object\])\b/.exec(text)?.[0], document.documentElement.scrollWidth > document.documentElement.clientWidth + 1 && 'scrolls sideways', text.trim().length < 40 && 'empty page'].filter(Boolean) as string[];
      });
      for (const b of bad) note(b, here);
    }
    const after = await page.evaluate(() => ({ ...localStorage }) as Record<string, string>);
    for (const k of PRECIOUS) {
      if (d.local[k] === undefined) continue;
      let a: unknown, b: unknown;
      try { b = JSON.parse(d.local[k]); } catch { continue; }
      try { a = JSON.parse(after[k] ?? 'null'); } catch { a = null; }
      for (const x of lost(b, a, k)) note(`LOST ${x}`, d.file);
    }
    await context.close();
  }
}));
await browser.close();
console.log(`${dumps.length} students, ${pages} pages, ${found.size} finding(s)`);
for (const [what, where] of found) console.log(`\n• ${what}\n   ${where.length}×, for example ${where.slice(0, 3).join('\n   ')}`);
