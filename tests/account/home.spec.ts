import type { Page } from '@playwright/test';
import { GO_ON_TEXTS } from '../../src/features/media/goOnTexts';
import { cellLecture, expect, test } from './fixtures';

// The big card on Home is one button. It used to show the last lecture first and turn into "cards to review" when their
// number arrived, under the finger of whoever was pressing it.
const LECTURE = `/lectures/${cellLecture.id}`, REVIEW = '/lectures/review';
const watch = (page: Page, title: string) => page.addInitScript((name) => {
  const seen: string[] = []; Object.assign(window, { seen });
  setInterval(() => {
    const to = document.querySelector(`nav[aria-label="${name}"] a`)?.getAttribute('href');
    if (to && seen.at(-1) !== to) seen.push(to);
  }, 10);
}, title);
const seen = (page: Page) => page.evaluate(() => (window as unknown as { seen: string[] }).seen);
const slow = (page: Page, ms: number) => page.route('**/rest/v1/card_reviews*', async (r) => { await new Promise((ok) => setTimeout(ok, ms)); await r.continue(); });

test('the big card on Home waits until it is known what comes first, and then stays', async ({ page, student }) => {
  await watch(page, GO_ON_TEXTS.en.title);
  await slow(page, 1500);
  await student.signIn(page);
  await page.goto('/');
  const row = page.getByRole('navigation', { name: GO_ON_TEXTS.en.title });
  await expect(row.getByRole('link')).toHaveCount(2);
  expect(await seen(page)).toEqual([REVIEW]);
});

test('on a very slow connection the lecture is there after a while, and what comes later stands behind it', async ({ page, student }) => {
  await watch(page, GO_ON_TEXTS.en.title);
  await slow(page, 7000);
  await student.signIn(page);
  await page.goto('/');
  const links = page.getByRole('navigation', { name: GO_ON_TEXTS.en.title }).getByRole('link');
  await expect(links).toHaveCount(1, { timeout: 7000 });
  await expect(links).toHaveCount(2, { timeout: 10_000 });
  await expect(links.nth(1)).toHaveAttribute('href', REVIEW);
  expect(await seen(page)).toEqual([LECTURE]);
});
