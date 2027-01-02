import { readFileSync } from 'node:fs';
import type { Page } from '@playwright/test';
import { test, expect, onboard } from './fixtures';
import { en } from '../../src/i18n/en';

// What else moves, apart from the signs (DESIGN.md, "Movement"): each says something, ends where it should, and is simply there with "less movement".
const student = JSON.parse(readFileSync(new URL('./old-student.json', import.meta.url), 'utf8')) as Record<string, string>;
const one = (JSON.parse(student['bw.lectures']) as object[])[0];
const four = JSON.stringify(['Cells', 'Atoms', 'Rivers', 'Baroque'].map((title, i) => ({ ...one, id: `m${i}`, title, created_at: new Date(Date.UTC(2026, 9, 20 - i)).toISOString() })));
const open = async (page: Page, path: string, extra: Record<string, string> = {}) => {
  await page.goto('/privacy');
  await page.evaluate((data) => { for (const [k, v] of Object.entries(data)) localStorage.setItem(k, v); }, { ...student, ...extra });
  await page.goto(path);
  await expect(page.locator('main h1').first()).toBeVisible();
  await still(page);
};
/** Nothing that ends is still on its way. */
const still = (page: Page) => page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running' || a.effect?.getTiming().iterations === Infinity || !(a.effect as KeyframeEffect).target?.closest('main')));
/** Writes down what is moved by code: what it is, and where from. */
const moves = (page: Page) => page.addInitScript(() => {
  const w = window as unknown as { moved: string[] }; w.moved = [];
  const animate = Element.prototype.animate;
  Element.prototype.animate = function (this: Element, frames, how) { if (this.closest('main')) w.moved.push(`${this.tagName} ${JSON.stringify(frames)}`); return animate.call(this, frames, how); };
});
const moved = (page: Page) => page.evaluate(() => (window as unknown as { moved: string[] }).moved.splice(0));

test('a list keeps its things in sight: sorted, they glide to their new place and end exactly there', async ({ page }) => {
  await moves(page);
  await open(page, '/lectures', { 'bw.lectures': four, 'bw.lectures.view': '{}' });
  const names = () => page.locator('main ul > li a').allInnerTexts();
  await expect(page.locator('main ul > li')).toHaveCount(4);
  const before = await names();
  await moved(page);
  await page.locator('main select').last().selectOption({ index: 2 });
  const list = await moved(page);
  expect(await names()).not.toEqual(before);
  expect(list.length).toBeGreaterThan(0);
  expect(list.every((m) => m.startsWith('LI') && m.includes('translate('))).toBe(true);
  await still(page);
  expect(await page.locator('main ul > li').evaluateAll((all) => all.every((el) => getComputedStyle(el).transform === 'none'))).toBe(true);
});

test('the next month comes from the end side, the one before from the start side, and the other way round in Hebrew', async ({ page }) => {
  await moves(page);
  for (const [locale, next] of [['en', 24], ['he', -24]] as const) {
    await open(page, '/calendar', { 'bw.locale': locale, 'bw.demoProfile': student['bw.demoProfile'].replace(/"locale":"\w+"/, `"locale":"${locale}"`) });
    await moved(page);
    const arrows = page.locator('main section').first().getByRole('button').filter({ has: page.locator('svg') });
    await arrows.nth(1).click();
    expect((await moved(page)).join()).toContain(`translateX(${next}px)`);
    await arrows.nth(0).click();
    expect((await moved(page)).join()).toContain(`translateX(${-next}px)`);
  }
});

test('a deadline that is done: its tick is drawn and a line goes through its name', async ({ page }) => {
  const today = new Date(), day = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  await onboard(page);
  await page.goto('/calendar');
  await page.getByRole('button', { name: en.calendar.addDeadline }).click();
  const form = page.getByRole('dialog');
  await form.getByRole('textbox').first().fill('Lab report');
  await form.locator('input[type=date]').fill(day);
  await form.locator('[data-main], button[type=submit]').last().click();
  await expect(form).toBeHidden();
  const box = page.getByRole('checkbox', { name: en.calendar.done('Lab report') }), line = page.locator('.strike', { hasText: 'Lab report' });
  await expect(box).not.toBeChecked();
  const size = (await box.boundingBox())!;
  expect([Math.round(size.width), Math.round(size.height)]).toEqual([24, 24]);
  await expect(line).toHaveCSS('background-size', '0px 1.5px');
  await box.check();
  await expect(line).toHaveCSS('background-size', '100% 1.5px');
  expect(await box.evaluate((el) => getComputedStyle(el, '::before').opacity)).toBe('1');
});

test('dark flows over the page from the button, and the page can be used at once', async ({ page }) => {
  await onboard(page);
  await page.goto('/settings');
  await page.evaluate(() => { const w = window as unknown as { flowed: number }; w.flowed = 0; const start = document.startViewTransition?.bind(document); if (start) document.startViewTransition = ((f: () => void) => { w.flowed++; return start(f); }) as typeof start; });
  await page.getByRole('button', { name: new RegExp(`^${en.settings.theme}`) }).click();
  await page.getByRole('radio', { name: en.settings.themeDark }).click();
  await expect(page.locator('html')).toHaveClass(/dark/);
  expect(await page.evaluate(() => (window as unknown as { flowed: number }).flowed)).toBe(1);
  await page.getByRole('radio', { name: en.settings.themeLight }).click();
  await expect(page.locator('html')).not.toHaveClass(/dark/);
});

test('with less movement everything is simply there', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await moves(page);
  await open(page, '/lectures', { 'bw.lectures': four, 'bw.lectures.view': '{}' });
  await moved(page);
  await page.locator('main select').last().selectOption({ index: 2 });
  expect(await moved(page)).toEqual([]);
  await page.goto('/');
  await expect(page.locator('main h1')).toBeVisible();
  expect(await page.evaluate(() => document.getAnimations().map((a) => (a as CSSAnimation).animationName).filter((n) => /^(grows|dealt|ring-fills|unfolds|just-sent)/.test(n ?? '')))).toEqual([]);
  await page.goto('/calendar');
  await page.locator('main section').first().getByRole('button').filter({ has: page.locator('svg') }).nth(1).click();
  expect((await moved(page)).join()).not.toContain('translate');
});
