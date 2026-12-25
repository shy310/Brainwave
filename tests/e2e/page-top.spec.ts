import { expect, onboard, test } from './fixtures';

const y = (page: import('@playwright/test').Page) => page.evaluate(() => Math.round(window.scrollY));

test('a new page starts at its top, going back returns to the place, and so does a reload', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 500 });
  await onboard(page);
  await page.goto('/learn');
  const link = page.locator('main a[href^="/learn/course/"]').last();
  await link.scrollIntoViewIfNeeded();
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const was = await y(page);
  expect(was).toBeGreaterThan(300);
  await link.click();
  await expect(page).toHaveURL(/\/learn\/course\//);
  await expect.poll(() => y(page)).toBe(0);
  await page.waitForTimeout(400);
  expect(await y(page)).toBe(0);

  await page.goBack();
  await expect(page).toHaveURL(/\/learn$/);
  await expect.poll(async () => Math.abs(await y(page) - was)).toBeLessThan(3);
  await page.goForward();
  await expect(page).toHaveURL(/\/learn\/course\//);
  await expect.poll(() => y(page)).toBe(0);
  await page.goBack();
  await expect.poll(async () => Math.abs(await y(page) - was)).toBeLessThan(3);
  await page.reload();
  await expect.poll(async () => Math.abs(await y(page) - was)).toBeLessThan(3);

  // Opening an address is not coming back.
  await page.goto('/play');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  expect(await y(page)).toBe(0);
});

test('choosing something within a page does not move it', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 500 });
  await onboard(page);
  await page.goto('/search');
  const box = page.getByRole('searchbox');
  await box.fill('a');
  // Until the results are there, the page may be too short to scroll this far.
  await expect.poll(async () => { await page.evaluate(() => window.scrollTo(0, 60)); return y(page); }).toBe(60);
  await box.evaluate((el: HTMLInputElement) => el.focus({ preventScroll: true }));
  await page.keyboard.type('l');
  await expect(page).toHaveURL(/q=al/);
  expect(await y(page)).toBeGreaterThan(30);
});
