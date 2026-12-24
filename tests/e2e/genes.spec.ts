import type { Page } from '@playwright/test';
import { expect, onboard, test } from './fixtures';

const lineOf = (page: Page, text: string) => page.locator('details p button').filter({ hasText: text }).first();
const stageOf = (page: Page) => page.getByTestId('stage');

test('biology: two parents, their square, and families that chance made', async ({ page }) => {
  await onboard(page);
  await page.goto('/videos/example-peas');
  await page.locator('summary').last().click();

  // The question comes before the square that answers it, and a wrong idea gets its own answer.
  await lineOf(page, 'How often will one be wrinkled').click();
  await stageOf(page).getByRole('button', { name: '0 in 4' }).click();
  await expect(stageOf(page).getByText('Can a child get a small letter from both sides?')).toBeVisible();
  await page.keyboard.press('Escape');

  await lineOf(page, 'But one field gets the small letter twice').click();
  await expect(stageOf(page).getByTestId('field')).toHaveCount(4);
  expect(await stageOf(page).getByTestId('field').evaluateAll((all) => all.map((f) => f.getAttribute('data-genes')))).toEqual(['RR', 'Rr', 'Rr', 'rr']);
  await expect(stageOf(page).getByTestId('look').nth(0)).toContainText('3/4');
  await expect(stageOf(page).getByTestId('look').nth(1)).toContainText('1/4');

  // The same parents, three pods: the square stays, the children differ.
  for (const [line, children] of [['Four times the big R was there', '4,0'], ['In the second there are two', '2,2'], ['All of them have the same parents', '3,1']] as const) {
    await lineOf(page, line).click();
    await expect(stageOf(page).getByTestId('family')).toHaveAttribute('data-children', children);
    await expect(stageOf(page).getByTestId('field')).toHaveCount(4);
  }
});
