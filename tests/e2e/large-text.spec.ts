import { chromium, type Page } from '@playwright/test';
import { test, expect, hasHorizontalOverflow, onboard } from './fixtures';
import { en } from '../../src/i18n/en';
import { he } from '../../src/i18n/he';
import { ru } from '../../src/i18n/ru';

// A student who set larger text on the phone (or in the browser): everything grows, and nothing is cut, covered or out of reach.
const T = { en, he, ru };
const q = (prompt: string, options: string[]) => ({ kind: 'choice', prompt, options, correctIndex: 0, answer: options[0], accepted: [], check: '', hint: 'Подумайте о хлорофилле.', explanation: 'Там находится хлорофилл.' });
const lecture = { id: 'w', title: 'Фотосинтез', source: 'record', language: 'auto', status: 'ready', duration_sec: 60, folder_id: null, segments: [{ start: 0, text: 'x' }], slides_text: null,
  notes: { title: 'Фотосинтез', summary: 'Свет превращается в энергию.', sections: [{ heading: 'Общее определение фотосинтеза', points: ['В хлоропластах.'] }], keyTerms: [], reminders: [] }, flashcards: null, created_at: new Date().toISOString(), updated_at: '',
  quiz: { questions: [q('Где идёт фотосинтез?', ['В хлоропластах', 'В рибосомах', 'В ядре']), q('Что поглощает свет?', ['Хлорофилл', 'Крахмал', 'Вода'])] } };

/** What on this page has a word broken in two, or text wider than its button. */
const broken = (page: Page) => page.evaluate(() => {
  const out: string[] = [];
  for (const el of document.querySelectorAll<HTMLElement>('h1, h2, h3, nav a, button, main a')) {
    if (!el.checkVisibility() || el.closest('.sr-only')) continue;
    if (el.matches('button, nav a') && el.textContent!.trim() && el.scrollWidth > el.clientWidth + 2) out.push(`cut: ${el.textContent}`);
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let node = walk.nextNode(); node; node = walk.nextNode()) for (const m of (node.textContent ?? '').matchAll(/[^\s\-–—/·]+/g)) {
      if (node.parentElement?.closest('.sr-only')) continue;
      const range = document.createRange(); range.setStart(node, m.index); range.setEnd(node, m.index + m[0].length);
      if (new Set([...range.getClientRects()].filter((r) => r.width > 1).map((r) => Math.round(r.top / 12))).size > 1) out.push(`broken: ${m[0]}`);
    }
  }
  return [...new Set(out)];
});
/** Buttons and links of the top bar that are not wholly in the window. */
const outside = (page: Page) => page.evaluate(() => [...document.querySelectorAll<HTMLElement>('header.app-menu a, header.app-menu button')].filter((e) => e.checkVisibility())
  .filter((e) => { const r = e.getBoundingClientRect(); return r.left < -1 || r.right > innerWidth + 1; }).map((e) => e.getAttribute('aria-label') || e.textContent));

for (const [locale, px, width] of [['ru', 32, 390], ['ru', 24, 430], ['ru', 24, 360], ['he', 32, 360], ['en', 32, 320]] as const) {
  test(`everything stays readable and in reach with text at ${px / 16 * 100}% (${locale}, ${width})`, async ({ baseURL }, info) => {
    test.skip(info.project.name !== 'mobile', 'about phones'); test.setTimeout(60_000);
    const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM_PATH || undefined, args: [`--blink-settings=defaultFontSize=${px}`] });
    try {
      const page = await browser.newPage({ baseURL, viewport: { width, height: 844 }, hasTouch: true, isMobile: true }), t = T[locale];
      await onboard(page, { locale }); await page.evaluate((l) => localStorage.setItem('bw.lectures', JSON.stringify([l])), lecture);
      const small: string[] = [];
      for (const path of ['/', '/lectures', '/lectures/w', '/study', '/lectures/new?tab=document', '/settings']) {
        await page.goto(path); await expect(page.getByRole('heading', { level: 1 }).first()).toBeAttached(); await page.waitForTimeout(300);
        expect.soft(await outside(page), `top bar on ${path}`).toEqual([]);
        expect.soft(await hasHorizontalOverflow(page), `${path} scrolls sideways`).toBe(false);
        expect.soft(await broken(page), path).toEqual([]);
      }
      // Small text grows too: nothing on the page stays at a size in pixels.
      small.push(...await page.evaluate((base) => [...document.querySelectorAll<HTMLElement>('main *')].filter((e) => e.checkVisibility() && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim()) && parseFloat(getComputedStyle(e).fontSize) < base * 0.7).map((e) => e.textContent!.slice(0, 40)), px));
      expect.soft(small).toEqual([]);

      // Asking Wave on a lecture: the name of the panel is whole and its buttons are in the window.
      await page.goto('/lectures/w'); await page.getByRole('button', { name: t.lectures.askPanel.open }).first().click();
      const panel = page.getByRole('dialog'), title = panel.getByRole('heading').first(); await expect(title).toBeVisible();
      const at = await title.evaluate((e) => ({ lines: e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight), cut: e.scrollWidth > e.clientWidth + 1 }));
      expect.soft(at.lines).toBeLessThan(3.2); expect.soft(at.cut).toBe(false);
      expect.soft(await broken(page), 'ask panel').toEqual([]);

      // The quiz: help and the main button each have their own place.
      await page.goto('/lectures/w'); await page.getByRole('radio', { name: t.lectures.tabsView.quiz }).click();
      await page.getByRole('radio', { name: /В рибосомах/ }).click();
      const hint = (await page.getByRole('button', { name: t.quiz.hint }).boundingBox())!, check = (await page.getByRole('button', { name: t.quiz.check, exact: true }).boundingBox())!;
      expect.soft(hint.x + hint.width <= check.x + 1 || check.x + check.width <= hint.x + 1 || hint.y + hint.height <= check.y + 1, 'hint and check overlap').toBe(true);
      expect.soft(check.x >= 0 && check.x + check.width <= width && check.y + check.height <= 844).toBe(true);
      await page.getByRole('button', { name: t.quiz.check, exact: true }).click(); await page.waitForTimeout(900);
      expect.soft(await broken(page), 'quiz').toEqual([]);
      if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/quiz-${locale}-${px}-${width}.png` });
    } finally { await browser.close(); }
  });
}
