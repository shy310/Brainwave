import { expect, test } from './fixtures';

test('without an account, a lesson and a game open and nothing is asked of the database', async ({ page }) => {
  const asked: string[] = [];
  page.on('request', (r) => { if (/\/rest\/v1\/|\/api\/(?!health)/.test(r.url())) asked.push(`${r.method()} ${r.url()}`); });
  await page.goto('/videos/example-pill');
  await expect(page.getByTestId('stage')).toBeVisible();
  // A whole round, to its end: that is where a student's day would be counted.
  await page.goto('/play/ten?part=ten');
  await expect(page.locator('[data-answer]').first()).toBeVisible();
  while (await page.locator('[data-place]').count()) {
    // The empty places are the answer.
    await page.locator(`[data-answer="${await page.locator('[data-place]').count()}"]`).click();
    await page.getByRole('button', { name: 'Next' }).click();
    await page.waitForTimeout(100);
  }
  await page.goto('/play/fingers');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.goto('/play');
  await expect(page.locator('a[href="/play/clock"]')).toBeVisible();
  await page.waitForTimeout(500);
  expect(asked).toEqual([]);
});

test('a student who is signed in gets the whole app around the same lesson', async ({ page, student }) => {
  await student.signIn(page);
  await page.goto('/videos/example-pill');
  await expect(page.getByTestId('stage')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Report' }).first()).toBeVisible();
});
