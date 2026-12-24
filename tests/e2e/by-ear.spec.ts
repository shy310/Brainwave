import type { Page } from '@playwright/test';
import { expect, hasHorizontalOverflow, test } from './fixtures';
import { violations } from './axe';
import { EAR_TEXTS } from '../../src/features/lectures/earTexts';
import { en } from '../../src/i18n/en';
import { he } from '../../src/i18n/he';
import { ar } from '../../src/i18n/ar';
import { ru } from '../../src/i18n/ru';
import { student } from '../../scripts/walk/students';

const DICT = { en, he, ar, ru };
type L = keyof typeof DICT;
/** Voices that finish a sentence after a moment, and keep a list of what was said. */
const withVoices = (page: Page, langs: string[], ms = 40) => page.addInitScript(({ langs, ms }) => {
  const w = window as unknown as { said: string[] };
  w.said = [];
  let now: SpeechSynthesisUtterance | null = null;
  const voices = langs.map((lang) => ({ lang, name: lang, localService: true, default: false, voiceURI: lang }));
  Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
    getVoices: () => voices, addEventListener() {}, removeEventListener() {}, cancel() { now = null; },
    speak(u: SpeechSynthesisUtterance) { now = u; w.said.push(u.text); setTimeout(() => { if (now === u) u.onend?.(new Event('end') as SpeechSynthesisEvent); }, ms); },
  } });
  Object.defineProperty(window, 'SpeechSynthesisUtterance', { configurable: true, value: class { text: string; constructor(t: string) { this.text = t; } } });
}, { langs, ms });
const said = (page: Page) => page.evaluate(() => (window as unknown as { said: string[] }).said);
const states = (page: Page) => page.evaluate(() => Object.values(JSON.parse(localStorage.getItem('bw.cardReviews') ?? '{}') as Record<string, { box: number }>).map((s) => s.box));
const open = async (page: Page, locale: L = 'en') => {
  await page.addInitScript((data) => { for (const [k, v] of Object.entries(data)) if (localStorage.getItem(k) === null) localStorage.setItem(k, v); }, { ...student(locale, 'light'), 'bw.cardReviews': '{}', 'bw.earWait': '4' });
  await page.goto('/lectures/review');
};
const dialog = (page: Page, l: L = 'en') => page.getByRole('dialog', { name: EAR_TEXTS[l].title });

test('a card is said, there is time to answer, and one tap moves on', async ({ page }) => {
  await withVoices(page, ['en-US']);
  await open(page);
  const before = await states(page);
  await page.getByRole('button', { name: EAR_TEXTS.en.title }).click();
  const d = dialog(page);
  await expect(d).toHaveAttribute('data-phase', 'think');
  const front = (await said(page)).length;
  expect(front).toBeGreaterThan(0);
  // The answer isn't given away while thinking.
  await expect(d.getByRole('button', { name: en.lectures.knewIt })).toHaveCount(0);
  await expect(d).toHaveAttribute('data-phase', /back|tap/, { timeout: 8000 });
  await expect.poll(async () => (await said(page)).length).toBeGreaterThan(front);
  await d.getByRole('button', { name: en.lectures.knewIt }).click();
  await expect(d).toHaveAttribute('data-phase', 'front');
  await expect.poll(async () => (await states(page)).length).toBe(before.length + 1);
});

test('a card without a tap is not counted, and waits in the review', async ({ page }) => {
  await withVoices(page, ['en-US']);
  await open(page);
  const front = await page.locator('main').getByText(/\?/).first().textContent();
  await page.getByRole('button', { name: EAR_TEXTS.en.title }).click();
  const d = dialog(page);
  await d.getByRole('button', { name: EAR_TEXTS.en.now }).click();
  await expect(d).toHaveAttribute('data-phase', 'tap');
  await expect(d).toHaveAttribute('data-phase', 'front', { timeout: 8000 });
  expect(await states(page)).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(d).toHaveCount(0);
  await expect(page.locator('main').getByText(front!).first()).toBeVisible();
});

test('a double tap on "Tell me the answer" is not an answer', async ({ page }) => {
  await withVoices(page, ['en-US']);
  await open(page);
  await page.getByRole('button', { name: EAR_TEXTS.en.title }).click();
  const at = (await dialog(page).getByRole('button', { name: EAR_TEXTS.en.now }).boundingBox())!;
  await page.mouse.dblclick(at.x + at.width * 0.8, at.y + at.height / 2);
  await expect(dialog(page)).toHaveAttribute('data-phase', 'tap');
  expect(await states(page)).toEqual([]);
});

test('pause stops the voice, going on says the card again; to the end by keyboard', async ({ page }) => {
  await withVoices(page, ['en-US']);
  await open(page);
  await page.getByRole('button', { name: EAR_TEXTS.en.title }).click();
  const d = dialog(page);
  await expect(d).toHaveAttribute('data-phase', 'think');
  await d.getByRole('button', { name: en.podcasts.pause, exact: true }).click();
  const n = (await said(page)).length;
  await page.waitForTimeout(4600);
  expect(await said(page)).toHaveLength(n);
  await d.getByRole('button', { name: en.podcasts.play, exact: true }).click();
  await expect.poll(async () => (await said(page)).length).toBeGreaterThan(n);
  for (let i = 0; i < 40 && await d.getAttribute('data-phase') !== 'end'; i++) {
    const now = d.getByRole('button', { name: EAR_TEXTS.en.now });
    if (await now.isVisible()) await now.press('Enter');
    await expect(d.locator(':focus')).toHaveCount(1);
    await page.waitForTimeout(520); // A double tap doesn't count.
    await d.getByRole('button', { name: en.lectures.knewIt }).press('Enter');
    await page.waitForTimeout(60);
  }
  await expect(d.getByText(EAR_TEXTS.en.ended)).toBeVisible();
  await d.getByRole('button', { name: EAR_TEXTS.en.close }).last().press('Enter');
  await expect(page.getByText(en.lectures.review.done)).toBeVisible();
});

test('search opens it, and without a voice it is not offered', async ({ page }) => {
  await withVoices(page, ['en-US']);
  await open(page);
  await page.goto('/lectures/review?ear');
  await expect(dialog(page)).toBeVisible();
  await expect(page).toHaveURL(/review$/);
  const other = await page.context().newPage();
  await withVoices(other, []);
  await other.goto('/lectures/review');
  await expect(other.getByText(en.lectures.flip)).toBeVisible();
  await expect(other.getByRole('button', { name: EAR_TEXTS.en.title })).toHaveCount(0);
});

for (const l of ['en', 'he', 'ar', 'ru'] as const) for (const [w, h] of [[320, 568], [740, 340]]) test(`every button is on the screen (${l}, ${w}x${h})`, async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: w, height: h });
  await withVoices(page, ['en-US', 'he-IL', 'ar-SA', 'ru-RU']);
  await open(page, l);
  await page.getByRole('button', { name: EAR_TEXTS[l].title }).click();
  const d = dialog(page, l);
  await d.getByRole('button', { name: EAR_TEXTS[l].now }).click();
  for (const name of [DICT[l].podcasts.pause, DICT[l].lectures.knewIt, DICT[l].lectures.again]) await expect(d.getByRole('button', { name, exact: true })).toBeInViewport({ ratio: 1 });
  // The card has room, also on a phone held sideways.
  expect((await d.getByRole('region').boundingBox())!.height).toBeGreaterThan(90);
  expect(await hasHorizontalOverflow(page)).toBe(false);
  await d.getByRole('button', { name: DICT[l].podcasts.pause, exact: true }).click();
  expect(await violations(page)).toEqual([]);
});
