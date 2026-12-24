import type { Page } from '@playwright/test';
import { expect, hasHorizontalOverflow, onboard, test } from './fixtures';
import { violations } from './axe';
import { MOON_TEXTS } from '../../src/features/game/moonTexts';
import { SKY, missOf, skyStop } from '../../shared/sky';

const tx = MOON_TEXTS.en;
const stageOf = (page: Page) => page.getByTestId('stage');
const nameOf = (page: Page) => stageOf(page).getByTestId('sky-name');
const wanted = async (page: Page) => (await page.getByTestId('moon-asked').getAttribute('data-stop'))!;
const place = (page: Page, id: string) => page.locator(`[data-place="${id}"]`);
const opposite = (id: string) => SKY.moon.find((s) => (s.at + 180) % 360 === skyStop('moon', id)!.at)!;

test('the lesson: the Moon goes where the voice is, the question keeps it in sight, and the game comes next', async ({ page }) => {
  await onboard(page);
  await page.goto('/videos/example-moon');
  await stageOf(page).waitFor();
  await page.locator('summary').last().click();
  const line = (text: string) => page.locator('details p button').filter({ hasText: text }).first();
  await line('After one week we see half').click();
  await expect(nameOf(page)).toHaveAttribute('data-stop', 'first-quarter');
  await line('Now stop for a moment').click();
  await expect(stageOf(page).getByTestId('question-picture')).toBeVisible();
  await stageOf(page).getByRole('button', { name: 'A new moon' }).click();
  await expect(stageOf(page).getByText('Which half looks at us')).toBeVisible();
  await stageOf(page).getByRole('button', { name: 'A full moon' }).click();
  await expect(stageOf(page).getByText('all of the bright half is in front of us')).toBeVisible();
  // "Once around" ends where it began.
  await line('And everything starts over').click();
  await expect(nameOf(page)).toBeVisible();
});

test('the game: look, find six moons, with a second try that says what is wrong', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await onboard(page);
  await page.goto('/play/moon');
  const slider = page.getByRole('slider', { name: tx.day });
  await slider.fill('15');
  await expect(page.getByTestId('moon-name')).toHaveText('full moon');
  await expect(slider).toHaveAttribute('aria-valuetext', 'Day 15: full moon');
  expect(await violations(page)).toEqual([]);
  await page.getByRole('button', { name: tx.start }).click();

  const first = await wanted(page);
  await place(page, opposite(first).id).click();
  await expect(page.getByRole('status').filter({ hasText: tx[missOf(skyStop('moon', first)!, opposite(first))!] })).toBeVisible();
  await expect(page.getByRole('button', { name: tx.show })).toHaveCount(0);
  expect(await violations(page)).toEqual([]);
  await place(page, first).click();
  await expect(page.getByRole('status').filter({ hasText: tx.right })).toBeVisible();
  await expect(page.getByRole('button', { name: tx.next })).toBeFocused();
  await page.keyboard.press('Enter');
  // Twice wrong: the place can be shown.
  const second = await wanted(page);
  for (const s of SKY.moon.filter((x) => x.id !== second).slice(0, 2)) await place(page, s.id).click();
  await page.getByRole('button', { name: tx.show }).click();
  await expect(page.getByRole('status').filter({ hasText: tx.shown })).toBeVisible();
  await page.getByRole('button', { name: tx.next }).click();
  for (let i = 0; i < 4; i++) { await place(page, await wanted(page)).click(); await page.getByRole('button', { name: i < 3 ? tx.next : tx.result }).click(); }
  await expect(page.getByRole('heading', { name: tx.done(4, 6) })).toBeFocused();
  await page.getByRole('link', { name: tx.lesson }).click();
  await expect(page).toHaveURL(/example-moon/);
});

for (const locale of ['en', 'he', 'ar', 'ru'] as const) test(`on a small phone the hint and the picture fit together (${locale})`, async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'dark' });
  await onboard(page, { locale });
  await page.goto('/play/moon');
  await page.getByRole('button', { name: MOON_TEXTS[locale].start }).click();
  const id = await wanted(page);
  await place(page, opposite(id).id).click();
  await expect(page.getByText(MOON_TEXTS[locale][missOf(skyStop('moon', id)!, opposite(id))!])).toBeInViewport({ ratio: 1 });
  for (const s of SKY.moon) await expect(place(page, s.id)).toBeInViewport({ ratio: 0.6 });
  expect(await hasHorizontalOverflow(page)).toBe(false);
  await place(page, id).click();
  await expect(page.getByRole('button', { name: MOON_TEXTS[locale].next })).toBeInViewport({ ratio: 1 });
});
