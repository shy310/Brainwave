/**
 * Somebody who taps on everything: a student does hundreds of random things (tap, type nonsense, keys, back, reload,
 * turn the phone) and the script writes down what breaks, with the last steps before it.
 *   BASE=http://localhost:5199 npx tsx scripts/walk/monkey.ts [steps=300] [seed=1] [student …]
 * A student is language-theme-device as in walk.ts. The dev server (npx vite --port 5199) also shows React's own warnings.
 * AI requests are answered with an error, a broken answer or nothing for a while: no credits are ever spent.
 */
import { chromium, type Page } from '@playwright/test';
import type { Locale } from '../../shared/locales';
import { student } from './students';

const [steps = '300', seedArg = '1', ...rest] = process.argv.slice(2);
const students = rest.length ? rest : ['en-light-phone', 'he-dark-small', 'ar-light-laptop', 'ru-dark-tablet'];
const BASE = process.env.BASE ?? 'http://localhost:4173';
const DEVICES = { phone: { width: 390, height: 780 }, small: { width: 320, height: 640 }, tablet: { width: 820, height: 1100 }, laptop: { width: 1366, height: 768 } } as const;
const START = ['/', '/learn', '/learn/topic/sci-h-t3', '/lectures', '/lectures/new', '/words', '/lectures/lec1', '/lectures/lec1/map', '/lectures/lec1/cheatsheet', '/lectures/lec1/recall', '/lectures/study', '/lectures/review',
  '/lectures/schedule', '/videos', '/videos/vid1', '/videos/example', '/videos/example-corner', '/podcasts', '/podcasts/pod1', '/podcasts/example', '/tutor', '/grader', '/practice', '/exams', '/exams/ex1', '/calendar', '/play', '/play/lights', '/play/push', '/play/when',
  '/play/numbers', '/play/sides', '/play/where', '/play/dive', '/play/glide', '/tutor/math', '/tutor/code', '/groups', '/groups/g1', '/settings'];
const NASTY = ['a', '0', '-1', '99999999999', '1/0', '   ', '<b>x</b>', '😀🎉', 'שלום', 'مرحبا', '\\frac{1}{0}', '$$x^', 'x^2+2x+1=0', "Robert'); DROP TABLE", 'https://', 'http://localhost/', 'a'.repeat(400), 'print(1/0)', 'while True: pass', '%E0%A4%A'];
const KEYS = ['Escape', 'Enter', 'Tab', 'Tab', 'Shift+Tab', 'ArrowLeft', 'ArrowRight', 'ArrowDown', 'Space', 'Control+k', '1', '2', 'Backspace'];

const browser = await chromium.launch();
await Promise.all(students.map(async (id, k) => {
  const [locale, theme, device] = id.split('-') as [Locale, 'light' | 'dark', keyof typeof DEVICES];
  let state = Number(seedArg) * 7919 + k * 104729 + 1;
  const rand = () => { state = (state * 16807) % 2147483647; return state / 2147483647; };
  const one = <T>(list: readonly T[]) => list[Math.floor(rand() * list.length)];
  for (let i = 0; i < 5; i++) rand();
  const context = await browser.newContext({ viewport: DEVICES[device], reducedMotion: rand() < 0.5 ? 'reduce' : 'no-preference', hasTouch: device !== 'laptop', isMobile: device === 'phone' || device === 'small', serviceWorkers: 'block' });
  await context.addInitScript((data) => { if (!localStorage.getItem('bw.demoUser')) for (const [n, v] of Object.entries(data)) localStorage.setItem(n, v); }, student(locale, theme));
  await context.route('**/api/ai/**', async (r) => {
    const way = rand();
    if (way < 0.2) await new Promise((done) => setTimeout(done, 1500));
    await r.fulfill(way < 0.6 ? { status: 503, json: { error: 'The monkey never uses AI.' } } : way < 0.8 ? { json: {} } : { body: '{"half": ' }).catch(() => {});
  });
  await context.route(/^https?:\/\/(?!localhost)/, (r) => r.abort());
  let page: Page;
  const found = new Map<string, string>();
  const trail: string[] = [];
  const note = (what: string) => {
    const key = what.replace(/\d+/g, '#').slice(0, 160);
    if (!found.has(key)) found.set(key, `${what.slice(0, 700)}\n     at ${page.url().replace(BASE, '')}\n     after ${trail.slice(-7).join('  →  ')}`);
  };
  const listen = (p: Page) => {
    p.on('pageerror', (e) => note(`ERROR ${e.message} ${e.stack?.split('\n').slice(1, 4).join(' ') ?? ''}`));
    p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|net::ERR|AudioContext/.test(m.text())) note(`console: ${m.text()}`); });
    p.on('dialog', (d) => void d.dismiss().catch(() => {}));
  };
  page = await context.newPage();
  listen(page);
  context.on('page', (p) => { if (p !== page) void p.close().catch(() => {}); });
  const open = async (path: string) => { trail.push(`open ${path}`); await page.goto(BASE + path, { waitUntil: 'domcontentloaded' }).catch(() => {}); await page.locator('h1').first().waitFor({ timeout: 8000 }).catch(() => note('no h1')); };
  await open(one(START));
  for (let i = 0, here = 0; i < Number(steps); i++, here++) {
    const dice = rand();
    try {
      if (here > 25 || (await page.evaluate(() => !localStorage.getItem('bw.demoUser')).catch(() => false))) { await open(one(START)); here = 0; }
      else if (dice < 0.04) { trail.push('back'); await page.goBack({ timeout: 3000, waitUntil: 'commit' }).catch(() => {}); }
      else if (dice < 0.06) { trail.push('reload'); await page.reload({ waitUntil: 'domcontentloaded' }); }
      else if (dice < 0.07) { const v = one(Object.values(DEVICES)); trail.push(`width ${v.width}`); await page.setViewportSize(v); }
      else if (dice < 0.18) { const key = one(KEYS); trail.push(key); await page.keyboard.press(key); }
      else {
        const all = await page.locator('button:visible, a[href]:visible, input:visible, textarea:visible, select:visible, summary:visible, [role=button]:visible, [role=slider]:visible, [tabindex="0"]:visible').elementHandles();
        if (!all.length) { await page.waitForTimeout(500); continue; }
        const el = one(all);
        const { tag, type, name, away } = await el.evaluate((node) => { const e = node as HTMLElement; return { tag: e.tagName, type: (e as HTMLInputElement).type, name: (e.getAttribute('aria-label') || (e as HTMLElement).innerText || e.tagName).trim().slice(0, 40).replace(/\s+/g, ' '), away: e.tagName === 'A' && ((e as HTMLAnchorElement).target === '_blank' || new URL((e as HTMLAnchorElement).href).origin !== location.origin) }; });
        if (away) continue;
        if (tag === 'TEXTAREA' || (tag === 'INPUT' && /text|search|number|email|url|tel|password/.test(type))) { const w = type === 'number' ? String(Math.floor(rand() * 2000 - 500)) : one(NASTY); trail.push(`type “${w.slice(0, 20)}” in ${name}`); await el.fill(w, { timeout: 1200 }); if (rand() < 0.5) await page.keyboard.press('Enter'); }
        else if (tag === 'SELECT') { trail.push(`choose in ${name}`); const n = await el.evaluate((e) => (e as HTMLSelectElement).options.length); await el.selectOption({ index: Math.floor(rand() * n) }, { timeout: 1200 }); }
        else if (type === 'file') continue;
        else if (type === 'range') { trail.push(`slide ${name}`); await el.focus(); await page.keyboard.press(one(['Home', 'End', 'ArrowRight'])); }
        else { trail.push(`tap “${name}”`); await el.click({ timeout: 1200, clickCount: rand() < 0.1 ? 2 : 1 }); }
      }
    } catch { /* covered or gone in the meantime: a student's tap would miss too */ }
    await page.waitForTimeout(rand() < 0.3 ? 20 : 250);
    const bad = await page.evaluate(() => {
      const root = document.documentElement, main = document.querySelector('main');
      return { wide: root.scrollWidth > root.clientWidth + 1, empty: !document.body.innerText.trim(), odd: /\bNaN\b|\bundefined\b|\[object Object\]|\bnull\b|Infinity/.exec((main ?? document.body).innerText)?.[0], failed: !!document.querySelector('[data-route-error]') };
    }).catch(() => null);
    if (bad?.wide) note('scrolls sideways');
    if (bad?.failed) { note('THE ERROR PAGE'); await open(one(START)); here = 0; }
    if (bad?.empty) { await page.waitForTimeout(3000); if (await page.evaluate(() => !document.body.innerText.trim()).catch(() => false)) note('EMPTY PAGE'); }
    if (bad?.odd) note(`says “${bad.odd}”`);
  }
  console.log(`── ${id}, seed ${seedArg}: ${steps} steps, ${found.size} finding(s)\n${[...found.values()].map((f) => `   • ${f}`).join('\n')}`);
  await context.close();
}));
await browser.close();
