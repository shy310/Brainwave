/**
 * Every main page on a weak phone: the processor is slowed down (6× by default) and a student's data is there.
 *   npx tsx scripts/walk/weak-phone.ts [en] [--heavy] [--slow=6] [--only=/play,/podcasts]
 * --heavy: a student with 80 lectures, one of them two hours long, and 200 cards.
 * Needs the built app on :4173 and a machine that isn't busy with something else.
 * "ready" is the time from the tap to the page's heading, "stuck" the longest time the page couldn't react,
 * "tap" the slowest answer to a tap (Google calls up to 200 ms good).
 */
import { chromium } from '@playwright/test';
import { LOCALES, type Locale } from '../../shared/locales';
import { heavyStudent, student } from './students';

const args = process.argv.slice(2);
const locale = (args.find((a) => (LOCALES as readonly string[]).includes(a)) ?? 'en') as Locale;
const option = (name: string) => args.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
const slow = Number(option('slow') ?? 6);
const PAGES = option('only')?.split(',') ?? ['/', '/learn', '/learn/topic/sci-h-t3', '/lectures', '/lectures/lec1', '/lectures/lec1/recall', '/lectures/review', '/lectures/new', '/words', '/videos', '/videos/example', '/podcasts/example', '/tutor', '/tutor/math', '/tutor/code', '/practice', '/exams', '/exams/ex1', '/calendar', '/play', '/play/where', '/play/numbers', '/play/sides', '/groups', '/settings'];

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true });
await context.addInitScript((data) => { if (!localStorage.getItem('bw.demoUser')) for (const [k, v] of Object.entries(data)) localStorage.setItem(k, v); }, (args.includes('--heavy') ? heavyStudent : student)(locale, 'light'));
await context.addInitScript(() => {
  const w = window as unknown as { long: number[]; taps: number[] };
  w.long = []; w.taps = [];
  new PerformanceObserver((l) => l.getEntries().forEach((e) => w.long.push(e.duration))).observe({ type: 'longtask', buffered: true });
  new PerformanceObserver((l) => l.getEntries().forEach((e) => { if ((e as unknown as { interactionId?: number }).interactionId) w.taps.push(e.duration); })).observe({ type: 'event', durationThreshold: 16, buffered: true } as PerformanceObserverInit);
});
await context.route('**/api/ai/**', (r) => r.fulfill({ status: 503, json: { error: 'No AI here.' } }));
const page = await context.newPage();
const cdp = await context.newCDPSession(page);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: slow });

const rows: Record<string, number | string>[] = [];
for (const path of PAGES) {
  const from = Date.now();
  await page.goto(`http://localhost:4173${path}`);
  await page.locator('main h1, h1').first().waitFor({ timeout: 60_000 });
  const ready = Date.now() - from;
  await page.waitForTimeout(1500);
  const stuck = await page.evaluate(() => Math.max(0, ...(window as unknown as { long: number[] }).long));
  // Tap the first few things on the page that don't lead away from it.
  const buttons = page.locator('main button:visible:not([disabled]):not([type="submit"])');
  for (let i = 0; i < Math.min(4, await buttons.count()); i++) {
    await buttons.nth(i).tap({ timeout: 3000 }).catch(() => {});
    await page.waitForTimeout(500);
    await page.keyboard.press('Escape');
  }
  await page.waitForTimeout(300);
  const tap = await page.evaluate(() => Math.max(0, ...(window as unknown as { taps: number[] }).taps)).catch(() => 0);
  rows.push({ page: path, ready, stuck: Math.round(stuck), tap });
}
console.table(rows);
await browser.close();
