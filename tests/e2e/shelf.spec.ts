import { LOCALES } from '../../shared/locales';
import { SHELF_TEXTS } from '../../src/features/game/shelfTexts';
import { en } from '../../src/i18n/en';
import { violations } from './axe';
import { expect, hasHorizontalOverflow, onboard, test } from './fixtures';

const SHOTS = process.env.SHOTS;

test('the game played last stands in front the next time, beside new ones', async ({ page }) => {
  await onboard(page);
  await page.goto('/play');
  const front = page.getByRole('region', { name: en.game.quick });
  await expect(front.getByRole('link')).toHaveCount(4);
  await expect(page.locator('main a[href^="/play/"]:not([href*="folder"])')).toHaveCount(22);
  // From a row further down.
  await page.getByRole('region', { name: SHELF_TEXTS.en.nature }).getByRole('link', { name: new RegExp(en.game.moon.name.replace('?', '\\?')) }).click();
  await expect(page.getByRole('heading', { level: 1, name: en.game.moon.name })).toBeVisible();
  await page.locator('#main').getByRole('link', { name: en.game.title, exact: true }).click();
  const again = page.getByRole('region', { name: SHELF_TEXTS.en.again });
  await expect(again.getByRole('link').first()).toContainText(en.game.moon.name);
  await expect(again.getByRole('link').first()).toContainText(SHELF_TEXTS.en.last);
  await expect(again.getByRole('link')).toHaveCount(4);
  await expect(page.locator('main a[href="/play/moon"]')).toHaveCount(1);
});

for (const locale of LOCALES) for (const [w, h] of [[320, 640], [390, 844], [1280, 800]] as const) test(`the games page fits (${locale}, ${w}px)`, async ({ page }) => {
  await page.setViewportSize({ width: w, height: h });
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: locale === 'he' ? 'dark' : 'light' });
  await onboard(page, { locale } as never);
  await page.evaluate(() => localStorage.setItem('bw.played', '["trip"]'));
  await page.goto('/play');
  await expect(page.getByRole('heading', { name: SHELF_TEXTS[locale].numbers })).toBeVisible();
  expect(await hasHorizontalOverflow(page)).toBe(false);
  expect(await violations(page)).toEqual([]);
  if (SHOTS) { await page.waitForTimeout(700); await page.screenshot({ path: `${SHOTS}/${locale}-${w}.png`, fullPage: true }); }
});
