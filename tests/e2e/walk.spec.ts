import { expect, onboard, test } from './fixtures';
import { violations } from './axe';

test('the lesson about a walk: the graph grows with the walker, questions keep it in sight, and the game comes next', async ({ page }) => {
  await onboard(page);
  await page.goto('/videos/example-walk');
  const stage = page.getByTestId('stage'), walk = stage.getByTestId('walk');
  await stage.waitFor();
  await page.locator('summary').last().click();
  const line = (text: string) => page.locator('details p button').filter({ hasText: text }).first();
  await line('Off we go').click();
  await expect(walk).toHaveAttribute('data-second', '3');
  await line('And now Wave stops').click();
  await expect(walk).toHaveAttribute('data-second', '5');

  // The picture beside the question stops before the answer.
  await line('What will the line do').click();
  await expect(stage.getByTestId('question-picture').getByTestId('walk')).toHaveAttribute('data-second', '5');
  // By hand back to second 1, but not on to what comes next.
  const hand = stage.getByTestId('look-back'), beside = stage.getByTestId('question-picture').getByTestId('walk');
  await hand.fill('1');
  await expect(beside).toHaveAttribute('data-second', '1');
  await hand.fill('6');
  await expect(beside).toHaveAttribute('data-second', '5');
  await stage.getByRole('button', { name: 'It goes back to the left' }).click();
  await expect(stage.getByText('the clock can’t')).toBeVisible();
  await stage.getByRole('button', { name: 'It drops down to zero' }).click();
  await expect(stage.getByText('the line has to come down to the bottom')).toBeVisible();

  // Two walkers: a name at each path, both lines there.
  await line('They both walk for one second').click();
  await expect(walk).toHaveAttribute('data-second', '1');
  await expect(walk.getByText('Mia', { exact: true })).toBeVisible();
  await expect(walk.locator('[data-line]')).toHaveCount(2);
});

test('with less motion the walker is simply there, and nothing trips a screen reader', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await onboard(page, { locale: 'ar' });
  await page.goto('/videos/example-walk');
  const stage = page.getByTestId('stage');
  await stage.waitFor();
  await page.locator('summary').last().click();
  await page.locator('details p button').filter({ hasText: 'هيا بنا' }).first().click();
  await expect(stage.getByTestId('walk')).toHaveAttribute('data-second', '3', { timeout: 700 });
  await page.locator('summary').last().click();
  await page.evaluate(() => scrollTo(0, 0));
  expect(await violations(page)).toEqual([]);
});
