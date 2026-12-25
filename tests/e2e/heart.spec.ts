import type { Page } from '@playwright/test';
import { expect, onboard, test } from './fixtures';

const lineOf = (page: Page, text: string) => page.locator('details p button').filter({ hasText: text }).first();
const stageOf = (page: Page) => page.getByTestId('stage');
const names = (page: Page) => stageOf(page).getByTestId('part-name').allTextContents();

test('biology: each part gets its name when it is said, the blood runs, and the game with the same heart comes next', async ({ page }) => {
  await onboard(page);
  await page.goto('/videos/example-heart');
  await stageOf(page).waitFor();
  await page.locator('summary').last().click();

  await lineOf(page, 'Below it is a strong one').click();
  await expect(stageOf(page).getByTestId('parts')).toHaveAttribute('data-lit', 'right-ventricle');
  expect(await names(page)).toEqual(['right atrium', 'right ventricle']);
  await expect(stageOf(page).getByTestId('route')).toHaveCount(0);

  await lineOf(page, 'There it picks up new oxygen').click();
  await expect(stageOf(page).getByTestId('route')).toHaveAttribute('data-route', 'lungs-loop');

  // The question keeps the heart in sight, and a wrong way gets its own answer.
  await lineOf(page, 'Which part comes next').click();
  await expect(stageOf(page).getByTestId('question-picture')).toBeVisible();
  await stageOf(page).getByRole('button', { name: 'The right ventricle' }).click();
  await expect(stageOf(page).getByText('Then it would have to go through the wall')).toBeVisible();
  await stageOf(page).getByRole('button', { name: 'The left ventricle' }).click();
  await expect(stageOf(page).getByText('the strongest room of all')).toBeVisible();
});

test('a lesson in Hebrew names the parts in Hebrew', async ({ page }) => {
  await onboard(page, { hebrew: true });
  await page.goto('/videos/example-heart');
  await stageOf(page).waitFor();
  await page.locator('summary').last().click();
  await lineOf(page, 'ובאמצע עומד קיר').click();
  await expect.poll(() => names(page)).toContain('מחיצת הלב');
  expect(await names(page)).toHaveLength(5);
});
