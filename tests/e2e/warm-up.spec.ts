import { test, expect, onboard, hasHorizontalOverflow } from './fixtures';
import { en } from '../../src/i18n/en';
import { he } from '../../src/i18n/he';
import type { Page } from '@playwright/test';

const t = en.home.warm;
const BACKS = ['Absorbs light', 'From split water', 'Starch', 'Building sugar'];
const FRONTS = ['What does chlorophyll do?', 'Where does the oxygen come from?', 'What do plants store sugar as?', 'What is carbon dioxide used for?'];
const withCards = async (page: Page) => {
  await page.evaluate(([F, B]) => localStorage.setItem('bw.lectures', JSON.stringify([{ id: 'a', title: 'Photosynthesis', source: 'record', language: 'auto', status: 'ready', duration_sec: 0,
    segments: [], slides_text: null, notes: null, quiz: null, folder_id: null, created_at: new Date().toISOString(), updated_at: '',
    flashcards: { cards: F.map((front, i) => ({ front, back: B[i] })) } }])), [FRONTS, BACKS]);
  await page.goto('/');
};
const bubble = (page: Page) => page.locator('section[aria-labelledby="warm-q"]');
const ask = async (page: Page) => {
  const prompt = await bubble(page).getByRole('heading').innerText();
  return BACKS[FRONTS.indexOf(prompt)];
};

test('warm-up: three questions on Home, a miss comes back in Review, then a fun fact', async ({ page }) => {
  await onboard(page);
  await withCards(page);
  const right = await ask(page);
  await bubble(page).getByRole('group').getByRole('button').filter({ hasNotText: right }).first().click();
  await expect(bubble(page)).toContainText(right);
  await expect(bubble(page)).toContainText(t.comesBack);
  const next = bubble(page).getByRole('button', { name: en.common.continue });
  await expect(next).toBeFocused();
  // Not hidden under the tab bar on a phone.
  await expect.poll(() => next.evaluate((el) => { const r = el.getBoundingClientRect(); return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)); })).toBe(true);
  await next.click();
  const states = await page.evaluate(() => Object.values(JSON.parse(localStorage.getItem('bw.cardReviews') ?? '{}') as Record<string, { box: number }>));
  expect(states).toHaveLength(1);

  await bubble(page).getByRole('button', { name: await ask(page), exact: true }).click();
  await expect(bubble(page)).toContainText(en.quiz.correct);
  // Leaving in the middle keeps the place: one is left.
  await page.reload();
  await bubble(page).getByRole('button', { name: await ask(page), exact: true }).click();
  await bubble(page).getByRole('button', { name: t.finish }).click();
  await expect(page.getByText(t.score(2, 3))).toBeVisible();
  await expect(page.getByText(t.fact)).toBeVisible();
  // Once a day: after that it's Wave's facts, without a score.
  await page.reload();
  await expect(page.getByText(en.home.fun.title)).toBeVisible();
  await expect(bubble(page)).toHaveCount(0);
});

test('warm-up: "Not now" brings the fun fact and does not ask again today', async ({ page }) => {
  await onboard(page);
  await withCards(page);
  await bubble(page).getByRole('button', { name: t.skip }).click();
  await expect(page.getByText(en.home.fun.title)).toBeVisible();
  await page.reload();
  await expect(page.getByText(en.home.fun.title)).toBeVisible();
  await expect(bubble(page)).toHaveCount(0);
});

test('warm-up fits a small phone in Hebrew', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await onboard(page, { locale: 'he' });
  await withCards(page);
  await expect(page.getByText(he.home.warm.title)).toBeVisible();
  expect(await hasHorizontalOverflow(page)).toBe(false);
});
