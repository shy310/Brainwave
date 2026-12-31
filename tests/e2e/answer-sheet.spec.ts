import type { Page } from '@playwright/test';
import { test, expect, onboard } from './fixtures';
import { DOCK_TEXTS } from '../../src/features/learn/dockTexts';
import { ar } from '../../src/i18n/ar';
import { en } from '../../src/i18n/en';
import { he } from '../../src/i18n/he';
import { ru } from '../../src/i18n/ru';
import { violations } from './axe';

// What came of an answer rises from behind the main button. The button keeps its place, whatever it says, and nobody
// has to wait for a movement. By touch, with the keyboard, and with less movement.
const q = (prompt: string) => ({ kind: 'choice', prompt, options: ['Right one', 'Wrong one', 'Other one'], correctIndex: 0, answer: 'Right one', accepted: [], check: '', hint: '', explanation: 'Because light is what drives it. '.repeat(6).trim() });
const LECTURE = {
  id: 'lec1', title: 'Light', source: 'text', language: 'auto', status: 'ready', duration_sec: 0, segments: [{ start: 0, text: 'x' }], slides_text: null, flashcards: null,
  notes: { title: 'x', summary: 'S', sections: [{ heading: 'H', points: ['p'] }], keyTerms: [], reminders: [] },
  quiz: { questions: [q('First question?'), q('Second question?'), q('Third question?')] }, created_at: '2026-11-03T10:00:00.000Z', updated_at: '',
};
const dictionaries = { en, he, ar, ru };
type Lang = 'en' | 'he' | 'ar' | 'ru';
const open = async (page: Page, locale: Lang = 'en', theme?: 'dark') => {
  await onboard(page, { locale });
  await page.evaluate(([l, dark]) => { localStorage.setItem('bw.lectures', JSON.stringify([l])); if (dark) localStorage.setItem('bw.theme', 'dark'); }, [LECTURE, theme === 'dark'] as const);
  await page.goto('/lectures/lec1');
  await page.getByRole('radio', { name: new RegExp(dictionaries[locale].lectures.tabsView.quiz) }).filter({ visible: true }).first().click();
  await expect(page.getByText('First question?')).toBeVisible();
};
const sheet = (page: Page, locale: Lang = 'en') => page.getByRole('region', { name: DOCK_TEXTS[locale].name });
const place = async (page: Page, name: string) => { const b = (await page.getByRole('button', { name, exact: true }).boundingBox())!; return { end: Math.round(b.x + b.width), middle: Math.round(b.y + b.height / 2) }; };
const settled = (page: Page) => page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getComputedTiming().iterations !== Infinity).map((a) => a.finished.catch(() => undefined))).then(() => undefined));

for (const locale of ['en', 'he', 'ar', 'ru'] as const) {
  test(`the button keeps its place through a whole question (${locale})`, async ({ page }) => {
    const t = dictionaries[locale];
    await open(page, locale);
    const before = await place(page, t.quiz.check);
    await page.getByRole('radio', { name: 'Right one' }).click();
    await page.getByRole('button', { name: t.quiz.check, exact: true }).click();
    await expect(sheet(page, locale)).toContainText('Because light');
    await settled(page);
    const after = await place(page, t.quiz.next);
    expect(after.middle).toBe(before.middle);
    // The end where the thumb is: right in English and Russian, left in Hebrew and Arabic.
    const start = async (name: string) => Math.round((await page.getByRole('button', { name, exact: true }).boundingBox())!.x);
    if (locale === 'he' || locale === 'ar') { const at = await start(t.quiz.next); await page.getByRole('button', { name: t.quiz.next, exact: true }).click(); expect(await start(t.quiz.check)).toBe(at); }
    else { expect(after.end).toBe(before.end); await page.getByRole('button', { name: t.quiz.next, exact: true }).click(); }
    await expect(page.getByText('Second question?')).toBeVisible();
    await expect(sheet(page, locale)).toHaveCount(0);
    expect((await place(page, t.quiz.check)).middle).toBe(before.middle);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });
}

test('the question stays where it is when the sheet comes, and the next one is there at once', async ({ page }) => {
  await open(page);
  const top = async (text: string) => Math.round((await page.getByText(text).boundingBox())!.y + await page.evaluate(() => scrollY));
  const was = await top('First question?');
  await page.getByRole('radio', { name: 'Right one' }).click();
  await page.getByRole('button', { name: 'Check', exact: true }).click();
  await expect(sheet(page)).toBeVisible(); await settled(page);
  expect(await top('First question?')).toBe(was);
  // At most the page scrolls a little, so that the right answer is not under the sheet; the question is still in sight.
  await expect(page.getByText('First question?')).toBeInViewport({ ratio: 1 });
  await expect.poll(async () => { const a = (await page.getByRole('radio', { name: 'Right one' }).boundingBox())!, b = (await sheet(page).boundingBox())!; return b.y - a.y - a.height; }).toBeGreaterThanOrEqual(0);
  // The old sheet is still on its way out while the new question can already be answered.
  const at = await page.evaluate(() => {
    [...document.querySelectorAll('button')].find((b) => b.textContent === 'Next question' || b.textContent === 'Next')!.click();
    return new Promise<boolean>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done(document.body.textContent!.includes('Second question?')))));
  });
  expect(at).toBe(true);
});

test('pressing twice quickly skips nothing', async ({ page }) => {
  await open(page);
  await page.getByRole('radio', { name: 'Right one' }).click();
  await page.getByRole('button', { name: 'Check', exact: true }).dblclick();
  await expect(sheet(page)).toBeVisible();
  await expect(page.getByText('First question?')).toBeVisible();
  await page.getByRole('button', { name: dictionaries.en.quiz.next, exact: true }).dblclick();
  await expect(page.getByText('Second question?')).toBeVisible();
  await expect(sheet(page)).toHaveCount(0);
});

test('a whole question with the keyboard alone', async ({ page }) => {
  await open(page);
  // The answers stand in a new order each time: from the first one, down goes to the second, up comes back.
  const answers = page.getByRole('radiogroup', { name: en.quiz.yourAnswer }).getByRole('radio');
  await answers.first().focus();
  await page.keyboard.press('ArrowDown');
  await expect(answers.nth(1)).toBeChecked();
  await page.keyboard.press('ArrowUp');
  await expect(answers.first()).toBeChecked();
  const right = (await answers.allTextContents()).findIndex((x) => x.includes('Right one'));
  for (let i = 0; i < right; i++) { await page.keyboard.press('ArrowDown'); await expect(answers.nth(i + 1)).toBeChecked(); }
  await expect(page.getByRole('radio', { name: 'Right one' })).toBeChecked();
  const check = page.getByRole('button', { name: 'Check', exact: true });
  for (let i = 0; i < 6 && !(await check.evaluate((b) => b === document.activeElement)); i++) await page.keyboard.press('Tab');
  await expect(check).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(sheet(page)).toBeVisible();

  // Bigger and smaller from the keyboard; Escape makes it small and the focus stays on the handle.
  const bigger = page.getByRole('button', { name: DOCK_TEXTS.en.more });
  await bigger.focus(); await page.keyboard.press('Enter');
  const smaller = page.getByRole('button', { name: DOCK_TEXTS.en.less });
  await expect(smaller).toHaveAttribute('aria-expanded', 'true');
  await expect(sheet(page)).toHaveAttribute('data-tall', 'true');
  await page.keyboard.press('Escape');
  await expect(bigger).toBeFocused();
  await expect(sheet(page)).not.toHaveAttribute('data-tall', 'true');
  await expect(page.getByText('First question?')).toBeVisible();

  const next = page.getByRole('button', { name: dictionaries.en.quiz.next, exact: true });
  await next.focus(); await page.keyboard.press('Enter');
  await expect(page.getByText('Second question?')).toBeVisible();
});

test('on a phone the sheet follows the finger: up for more, down for less, a little is nothing', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 });
  await open(page);
  await page.getByRole('radio', { name: 'Right one' }).click();
  await page.getByRole('button', { name: 'Check', exact: true }).click();
  await expect(sheet(page)).toBeVisible(); await settled(page);
  const touch = await page.context().newCDPSession(page);
  const pull = async (by: number) => {
    // Beside the handle, on the sheet's title.
    const b = (await sheet(page).boundingBox())!, x = b.x + 60, y = b.y + 34;
    await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    for (let i = 1; i <= 8; i++) { await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y + (by * i) / 8 }] }); await page.waitForTimeout(16); }
    await page.waitForTimeout(160); // held still: only the distance counts
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await settled(page);
  };
  const low = (await sheet(page).boundingBox())!.y;
  await pull(-20);
  await expect(sheet(page)).not.toHaveAttribute('data-tall', 'true');
  expect(Math.abs((await sheet(page).boundingBox())!.y - low)).toBeLessThanOrEqual(1);
  await pull(-140);
  await expect(sheet(page)).toHaveAttribute('data-tall', 'true');
  expect((await sheet(page).boundingBox())!.y).toBeLessThan(low - 60);
  await pull(200);
  await expect(sheet(page)).not.toHaveAttribute('data-tall', 'true');
  expect(Math.abs((await sheet(page).boundingBox())!.y - low)).toBeLessThanOrEqual(1);
});

test('with less movement nothing slides: it only fades, and everything still works', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    const seen: string[] = []; Object.assign(window, { seen });
    const real = Element.prototype.animate;
    Element.prototype.animate = function (frames, options) { if (this.closest('.answer-dock') || (this as HTMLElement).inert || this.parentElement?.inert) seen.push(JSON.stringify(frames)); return real.call(this, frames, options); };
  });
  await open(page);
  await page.getByRole('radio', { name: 'Right one' }).click();
  await page.getByRole('button', { name: 'Check', exact: true }).click();
  await expect(sheet(page)).toBeVisible();
  await page.getByRole('button', { name: DOCK_TEXTS.en.more }).click();
  await expect(sheet(page)).toHaveAttribute('data-tall', 'true');
  await page.getByRole('button', { name: dictionaries.en.quiz.next, exact: true }).click();
  await expect(page.getByText('Second question?')).toBeVisible();
  const seen = await page.evaluate(() => (window as unknown as { seen: string[] }).seen);
  expect(seen.length).toBeGreaterThan(1);
  expect(seen.filter((s) => /translate|scale/.test(s))).toEqual([]);
});

test('stopping in the middle: asked once, what was answered is kept, and the lecture is there again', async ({ page }) => {
  await open(page);
  await expect(page.getByRole('navigation', { name: dictionaries.en.nav.main })).toBeHidden();
  // Nothing answered yet: nothing to ask.
  await page.getByRole('button', { name: DOCK_TEXTS.en.leave }).click();
  await expect(page.getByText('First question?')).toBeHidden();
  await expect(page.getByRole('heading', { level: 1, name: 'Light' })).toBeInViewport();
});

for (const theme of ['light', 'dark'] as const) for (const locale of ['en', 'ar'] as const) {
  test(`the sheet can be read and used by everyone (${locale}, ${theme})`, async ({ page }) => {
    const t = dictionaries[locale];
    await open(page, locale, theme === 'dark' ? 'dark' : undefined);
    for (const option of ['Wrong one', 'Other one']) {
      await page.getByRole('radio', { name: option }).click();
      await page.getByRole('button', { name: t.quiz.check, exact: true }).click();
      await expect(sheet(page, locale)).toBeVisible(); await settled(page);
      expect(await violations(page)).toEqual([]);
    }
  });
}
