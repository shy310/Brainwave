import type { Page } from '@playwright/test';
import { expect, onboard, test } from './fixtures';

const lineOf = (page: Page, text: string) => page.locator('details p button').filter({ hasText: text }).first();
const stageOf = (page: Page) => page.getByTestId('stage');

test('statistics: a die is really thrown, more and more often, and the columns move to their lines', async ({ page }) => {
  await onboard(page);
  await page.goto('/videos/example-six');
  await stageOf(page).waitFor();
  await page.locator('summary').last().click();

  // The story: ten throws, none of them a six.
  await lineOf(page, 'Two, five, one, four').click();
  const throws = stageOf(page).getByTestId('throws');
  await expect(throws).toHaveAttribute('data-counts', '2,2,2,2,2,0', { timeout: 10_000 });
  await expect(stageOf(page).getByTestId('thrown')).toHaveCount(10);

  // The question keeps the picture, and a wrong idea gets its own answer.
  await lineOf(page, 'Now you pick up the die').click();
  await expect(stageOf(page).getByTestId('question-picture').getByTestId('column')).toHaveCount(6);
  await stageOf(page).getByRole('button', { name: '10 in 11' }).click();
  await expect(stageOf(page).getByText('the die would have to know what came before')).toBeVisible();
  await page.keyboard.press('Escape');

  // The long run goes on from the same ten.
  await lineOf(page, 'Almost no difference left').click();
  await expect(throws).toHaveAttribute('data-throws', '10000', { timeout: 10_000 });
  const counts = (await throws.getAttribute('data-counts'))!.split(',').map(Number);
  expect(counts.reduce((a, b) => a + b, 0)).toBe(10_000);
  for (const n of counts) expect(Math.abs(n / 10_000 - 1 / 6)).toBeLessThan(0.01);
  await expect(stageOf(page).getByTestId('should')).toHaveCount(6);

  // Two dice: the sums that were named have their chance on the picture.
  await lineOf(page, 'For a twelve, both have to show a six').click();
  await expect(stageOf(page).getByTestId('column')).toHaveCount(11);
  await expect(stageOf(page).locator('[data-key="7"]')).toContainText('1/6');
  await expect(stageOf(page).locator('[data-key="12"]')).toContainText('1/36');
  await expect(stageOf(page).locator('[data-key="6"]')).not.toContainText('/');
});

test('with less motion the throws are there at once', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await onboard(page);
  await page.goto('/videos/example-six');
  await stageOf(page).waitFor();
  await page.locator('summary').last().click();
  await lineOf(page, 'Look where they pile up').click();
  await expect(stageOf(page).getByTestId('throws')).toHaveAttribute('data-throws', '3600');
});
