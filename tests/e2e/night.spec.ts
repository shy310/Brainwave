import { expect, onboard, test } from './fixtures';
import { violations } from './axe';

test('a first grader is shown a lesson for their age, and the Earth turns with its land', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await onboard(page);
  const grade = (g: string) => page.evaluate((x) => { for (const k of Object.keys(localStorage)) localStorage.setItem(k, localStorage.getItem(k)!.replace(/"grade":"\w+"/, `"grade":"${x}"`)); }, g);
  await grade('9');
  await page.goto('/videos');
  await expect(page.locator('main a[href="/videos/example"]')).toBeVisible();
  await grade('1');
  await page.reload();
  await page.locator('main a[href="/videos/example-night"]').click();
  const stage = page.getByTestId('stage');
  await stage.waitFor();
  await page.locator('summary').last().click();
  const line = (text: string) => page.locator('details p button').filter({ hasText: text }).first();
  const turned = () => stage.getByTestId('land').evaluate((el) => { const m = (el as SVGGraphicsElement).getScreenCTM()!; return Math.round((Math.atan2(m.b, m.a) * 180) / Math.PI); });

  await line('The little yellow person is you').click();
  await expect(stage.getByTestId('sky-name')).toHaveAttribute('data-stop', 'noon');
  const noon = await turned();
  await line('Now you’re on the dark side').click();
  await expect(stage.getByTestId('sky-name')).toHaveAttribute('data-stop', 'midnight');
  // Half a turn, and the land went along.
  await expect.poll(async () => Math.abs((await turned()) - noon)).toBe(180);

  await line('What comes next?').click();
  await stage.getByRole('button', { name: 'Sunset' }).click();
  await expect(stage.getByText('That was before the night')).toBeVisible();
  await stage.getByRole('button', { name: 'Sunrise' }).click();
  await expect(stage.getByText('a new day begins')).toBeVisible();
  await line('When does your sticker have day?').click();
  await expect(stage.getByText('Turn the ball slowly')).toBeVisible();
  await page.locator('summary').last().click();
  await page.evaluate(() => window.scrollTo(0, 0));
  expect(await violations(page)).toEqual([]);
});
