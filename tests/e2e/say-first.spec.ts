import { test, expect, onboard, hasHorizontalOverflow } from './fixtures';
import { violations } from './axe';
import { SAY_FIRST_TEXTS } from '../../src/features/videos/sayFirstTexts';
import { SIX_LESSON } from '../../shared/examples/six';

for (const [locale, width, height] of [['en', 320, 640], ['he', 390, 844], ['ar', 1280, 640], ['ru', 360, 640]] as const) {
  test(`before the summary the student says the main ideas, then the lesson shows them (${locale}, ${width}px)`, async ({ page }) => {
    const tx = SAY_FIRST_TEXTS[locale];
    const recap = SIX_LESSON[locale].scenes.at(-1)!;
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await onboard(page, { locale });
    await page.goto('/videos/example-six');
    await expect(page.getByTestId('stage')).toBeVisible();
    await page.locator('summary').last().click();
    await page.getByRole('button', { name: tx.ask, exact: true }).click();
    const wait = page.getByTestId('say-first');
    await expect(wait).toContainText(tx.ask);
    await expect(wait.locator('li')).toHaveCount(recap.items?.length ?? 0);
    await page.locator('summary').last().click();
    expect(await hasHorizontalOverflow(page)).toBe(false);
    // Everything fits the picture: nothing is cut off.
    const stage = (await page.getByTestId('stage').boundingBox())!, show = (await wait.getByRole('button').boundingBox())!;
    expect(show.y + show.height).toBeLessThanOrEqual(stage.y + stage.height);
    expect(await violations(page)).toEqual([]);
    if (process.env.SHOTS) await page.getByTestId('stage').screenshot({ path: `${process.env.SHOTS}/say-${locale}.png` });
    await wait.getByRole('button', { name: tx.show }).click();
    await expect(wait).toHaveCount(0);
    await expect(page.getByTestId('stage').locator('li.stage-on').first()).toBeVisible({ timeout: 15_000 });
  });
}

test('the lesson waits there when it is played, also with the keyboard', async ({ page }) => {
  await page.addInitScript(() => { localStorage.setItem('bw.videoRate', '2'); });
  await onboard(page);
  await page.goto('/videos/example-six');
  await expect(page.getByTestId('stage')).toBeVisible();
  await page.locator('summary').last().click();
  await page.getByRole('button', { name: SAY_FIRST_TEXTS.en.ask, exact: true }).click();
  await page.locator('summary').last().click();
  await page.locator('body').press('k'); // play: it asks, and waits
  await page.waitForTimeout(5000);
  await expect(page.getByTestId('say-first')).toBeVisible();
  await page.locator('body').press('k');
  await expect(page.getByTestId('say-first')).toHaveCount(0);
});
