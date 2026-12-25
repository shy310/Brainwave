/**
 * Walks through every page as different students and takes screenshots, to look at with human eyes.
 *   npx tsx scripts/walk/walk.ts <folder> [student …] [--only=/videos,/lectures/lec1]
 * A student is language-theme-device, e.g. he-dark-phone. Needs the demo server on :4173 (see docs/nonstop/PROGRESS.md).
 * Reports script errors, failed requests, words cut off and pages that scroll sideways.
 * AI requests are refused, so no credits are ever spent.
 */
import { mkdirSync, readFileSync } from 'node:fs';
import { chromium, type Page } from '@playwright/test';
import { LOCALES, type Locale } from '../../shared/locales';
import { brokenWords } from './broken';
import { student } from './students';

const [out = 'walk', ...rest] = process.argv.slice(2);
const only = rest.find((a) => a.startsWith('--only='))?.slice(7).split(',');
const chosen = rest.filter((a) => !a.startsWith('--'));
const students = chosen.length ? chosen : ['en-light-phone', 'he-dark-phone', 'ar-light-laptop', 'ru-dark-tablet'];
const BASE = process.env.BASE ?? 'http://localhost:4173';
const DEVICES = { phone: { width: 390, height: 780 }, small: { width: 320, height: 640 }, tablet: { width: 820, height: 1100 }, laptop: { width: 1366, height: 768 } } as const;

const PAGES = ['/', '/learn', '/learn/course/science-high910', '/learn/topic/sci-h-t3', '/learn/topic/sci-h-t3/quiz', '/lectures', '/lectures/new', '/words', '/essays', '/lectures/lec1',
  '/lectures/lec2', '/lectures/lec1/map', '/lectures/lec1/cheatsheet', '/lectures/lec1/recall', '/lectures/lec1/print', '/lectures/study', '/lectures/review', '/lectures/schedule',
  '/videos', '/videos/vid1', '/podcasts', '/podcasts/pod1', '/podcasts/guest', '/podcasts/guest?episode=example', '/tutor', '/grader', '/practice', '/search?q=atp', '/exams', '/exams/ex1', '/calendar',
  '/play', '/play/lights', '/play/push', '/play/luck', '/play/ten', '/play/moon', '/play/line', '/play/voice', '/play/price', '/play/fingers', '/play/moths', '/play/clock', '/play/lines', '/play/lines?part=make', '/play/story?part=join', '/play/story?part=compare', '/play/story?part=groups', '/play/columns?part=add', '/play/columns?part=take', '/play/columns?part=divide', '/play/coins', '/play/coins?part=pay', '/play/coins?part=change', '/play/clock?part=five', '/play/voice?with=dials', '/play/trip', '/play/trip?what=read', '/play/trip?what=speed', '/play/peas', '/play/peas?what=find', '/play/parts', '/play/parts?show=heart', '/play/when', '/play/numbers', '/play/sides', '/play/where', '/tutor/math', '/tutor/code', '/play/glide', '/play/rush', '/groups', '/groups/g1', '/groups/g1/s/s1', '/settings', '/delete-account', '/nowhere'];

/** Text that doesn't fit its box and isn't meant to be shortened with "…". */
const cutOff = (page: Page) => page.evaluate(() => [...document.querySelectorAll('body *')].filter((e) => {
  const s = getComputedStyle(e);
  if (!e.childNodes.length || ![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent?.trim())) return false;
  if (s.textOverflow === 'ellipsis' || s.webkitLineClamp !== 'none' || e.clientWidth < 4 || e.closest('.sr-only, [aria-hidden="true"], svg, .katex')) return false;
  return s.overflowX !== 'visible' && e.scrollWidth > e.clientWidth + 2;
}).map((e) => e.textContent!.trim().slice(0, 40)));

const sheet = async (page: Page, files: string[], file: string, width: number) => {
  const cells = files.map((f) => `<figure><img src="data:image/jpeg;base64,${readFileSync(f).toString('base64')}"><figcaption>${f.split('/').pop()}</figcaption></figure>`).join('');
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.setContent(`<style>body{margin:8px;display:flex;flex-wrap:wrap;gap:8px;font:12px sans-serif;background:#999}figure{margin:0;width:${width}px}img{width:100%;display:block}</style>${cells}`);
  await page.screenshot({ path: file, fullPage: true, type: 'jpeg', quality: 80 });
};

const browser = await chromium.launch();
await Promise.all(students.map(async (id) => {
  const [locale, theme, device] = id.split('-') as [Locale, 'light' | 'dark', keyof typeof DEVICES];
  if (!LOCALES.includes(locale) || !DEVICES[device]) throw new Error(`Unknown student: ${id}`);
  const dir = `${out}/${id}`;
  mkdirSync(dir, { recursive: true });
  const context = await browser.newContext({ viewport: DEVICES[device], reducedMotion: 'reduce', hasTouch: device !== 'laptop', isMobile: device === 'phone' || device === 'small' });
  await context.addInitScript((data) => { if (!localStorage.getItem('bw.demoUser')) for (const [k, v] of Object.entries(data)) localStorage.setItem(k, v); }, student(locale, theme));
  await context.route('**/api/ai/**', (r) => r.fulfill({ status: 503, json: { error: 'The walker never uses AI.' } }));
  const page = await context.newPage();
  const problems: string[] = [];
  let at = '';
  page.on('pageerror', (e) => problems.push(`${at}  ERROR ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error' && !/503|404/.test(m.text())) problems.push(`${at}  console: ${m.text().slice(0, 200)}`); });
  page.on('response', (r) => { if (r.status() >= 400 && !r.url().includes('/api/ai/')) problems.push(`${at}  ${r.status()} ${r.url().slice(0, 120)}`); });
  const files: string[] = [];
  for (const path of only ?? PAGES) {
    at = path;
    await page.goto(BASE + path);
    await page.locator('h1').first().waitFor({ timeout: 6000 }).catch(() => problems.push(`${path}  no h1`));
    await page.waitForTimeout(350);
    if (await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1)) problems.push(`${path}  scrolls sideways`);
    for (const word of await brokenWords(page)) problems.push(`${path}  broken word: ${word}`);
    for (const text of await cutOff(page)) problems.push(`${path}  cut off: ${text}`);
    const file = `${dir}/${String(files.length).padStart(2, '0')}${path.replace(/[^\w]+/g, '_')}.jpg`;
    await page.screenshot({ path: file, type: 'jpeg', quality: 85 });
    files.push(file);
  }
  const per = device === 'laptop' ? 9 : device === 'tablet' ? 8 : 10;
  for (let i = 0; i < files.length; i += per) await sheet(page, files.slice(i, i + per), `${out}/${id}-${i / per + 1}.jpg`, device === 'laptop' ? 520 : device === 'tablet' ? 385 : 306);
  console.log(`── ${id}: ${files.length} pages\n${problems.join('\n') || 'no problems found by the script'}`);
  await context.close();
}));
await browser.close();
