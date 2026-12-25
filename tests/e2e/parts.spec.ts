import type { Page } from '@playwright/test';
import { test, expect, hasHorizontalOverflow, onboard } from './fixtures';
import { violations } from './axe';
import { JOBS, PARTS_TEXTS } from '../../src/features/game/partsTexts';
import { PARTS, PICTURES, PICTURE_NAMES } from '../../shared/parts';
import { en } from '../../src/i18n/en';

const tx = PARTS_TEXTS.en;
const lit = async (page: Page) => (await page.getByTestId('parts').getAttribute('data-lit'))!;
const option = (page: Page, id: string) => page.locator(`[data-option="${id}"]`);

test('look at the names first, then without them; what was missed comes once more', async ({ page }) => {
  await onboard(page);
  await page.goto('/play');
  await page.locator('a[href="/play/parts"]').click();
  await page.getByRole('button', { name: PICTURE_NAMES.en.heart }).click();
  await expect(page.getByText(tx.note.heart!, { exact: false })).toBeVisible();
  await page.getByRole('button', { name: 'aorta' }).click();
  await expect(page.getByText(JOBS.en.aorta)).toBeVisible();
  expect(await lit(page)).toBe('aorta');
  await page.getByRole('button', { name: tx.start }).click();

  const first = await lit(page), wrong = await page.locator(`[data-option]:not([data-option="${first}"])`).first().getAttribute('data-option');
  await option(page, wrong!).click();
  await expect(page.getByText(JOBS.en[first]).last()).toBeVisible();
  await option(page, first).click({ force: true }); // too late
  await page.getByRole('button', { name: tx.next }).click();
  const n = PARTS.heart.length;
  for (let i = 1; i <= n; i++) {
    const id = await lit(page);
    if (i === n) { expect(id).toBe(first); await expect(page.getByText(tx.again, { exact: true })).toBeVisible(); }
    await option(page, id).click();
    await page.getByRole('button', { name: i === n ? tx.toResult : tx.next }).click();
  }
  await expect(page.getByRole('heading', { name: tx.done(n - 1, n) })).toBeFocused();
  await expect(page.getByText(JOBS.en[first])).toBeVisible();
  await page.getByRole('button', { name: tx.other }).click();
  await expect(page.getByRole('button', { name: PICTURE_NAMES.en.eye })).toBeVisible();
});

test('from the keyboard, and someone who can\'t see the picture is asked by the job', async ({ page }) => {
  await onboard(page);
  await page.goto('/play/parts?show=eye');
  await page.getByRole('button', { name: tx.start }).press('Enter');
  const id = await lit(page);
  await expect(page.getByRole('heading', { name: tx.byJob(JOBS.en[id]) })).toBeFocused();
  await option(page, id).press('Enter');
  await expect(page.getByRole('status').filter({ hasText: tx.right })).toBeVisible();
  await page.goBack();
  await expect(page).not.toHaveURL(/show=eye/);
});

test('an unknown picture shows the choice', async ({ page }) => {
  await onboard(page);
  await page.goto('/play/parts?show=toaster');
  await expect(page.getByRole('heading', { level: 1, name: en.game.parts.name })).toBeVisible();
  await expect(page.getByRole('button', { name: PICTURE_NAMES.en.plant })).toBeVisible();
});

for (const locale of ['en', 'he', 'ar', 'ru'] as const) test(`every picture fits a small phone (${locale})`, async ({ page }) => {
  const w = PARTS_TEXTS[locale], shot = async (n: string) => { if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/pa-${locale}-${n}.png` }); };
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 320, height: 640 });
  await onboard(page, { locale });
  if (locale === 'he') await page.evaluate(() => localStorage.setItem('bw.theme', 'dark'));
  await page.goto('/play/parts');
  await expect(page.getByRole('button', { name: PICTURE_NAMES[locale].plant })).toBeVisible();
  expect(await hasHorizontalOverflow(page)).toBe(false);
  expect(await violations(page)).toEqual([]);
  await shot('0');
  for (const p of PICTURES) {
    await page.goto(`/play/parts?show=${p}`);
    await page.getByRole('button', { name: PARTS[p][1].name[locale], exact: true }).click();
    expect(await hasHorizontalOverflow(page), p).toBe(false);
    if (p === 'heart' || p === 'animal') { await page.evaluate(() => scrollTo(0, 0)); expect(await violations(page)).toEqual([]); await shot(`${p}1`); }
    await page.getByRole('button', { name: w.start }).click();
    const id = await lit(page);
    await page.locator(`[data-option]:not([data-option="${id}"])`).first().click();
    expect(await hasHorizontalOverflow(page), p).toBe(false);
    // The picture is still there to look at beside the answer.
    await expect(page.getByTestId('parts')).toBeInViewport();
    await expect(page.getByRole('button', { name: w.next })).toBeInViewport();
    if (p === 'heart' || p === 'animal') await shot(`${p}2`);
  }
});
