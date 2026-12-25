import type { Page } from '@playwright/test';
import { test, expect, hasHorizontalOverflow, onboard } from './fixtures';
import { violations } from './axe';
import { LINE_TEXTS } from '../../src/features/game/lineTexts';
import { ENDS, LINE_PARTS, type LinePart } from '../../shared/line';
import { en } from '../../src/i18n/en';

const tx = LINE_TEXTS.en;
const wanted = async (page: Page) => Number(await page.getByTestId('line-number').getAttribute('data-value'));
/** Tap the line where the value stands. */
const tap = async (page: Page, part: LinePart, v: number) => {
  const [lo, hi] = ENDS[part], line = page.getByRole('slider'), box = (await line.boundingBox())!;
  await line.click({ position: { x: box.width * (8 + ((v - lo) / (hi - lo)) * 84) / 100, y: box.height / 2 } });
};
const open = async (page: Page, part: LinePart, locale: 'en' | 'he' | 'ar' | 'ru' = 'en') => {
  await onboard(page, { locale });
  await page.goto('/play/line');
  await page.getByRole('radio', { name: LINE_TEXTS[locale].parts[part], exact: true }).click();
};
const last = (locale: 'en' | 'he' | 'ar' | 'ru' = 'en') => new RegExp(`^(${LINE_TEXTS[locale].next}|${LINE_TEXTS[locale].result})$`);

test('a round: find the game, place six numbers, and the one that was far off comes once more', async ({ page }) => {
  // Always the first number of each set, so the round is the same every time.
  await page.addInitScript(() => { Math.random = () => 0; });
  await onboard(page);
  await page.goto('/play');
  await page.getByRole('link', { name: new RegExp(en.game.line.name) }).click();
  await page.getByRole('radio', { name: tx.parts.fractions, exact: true }).click();
  await expect(page.getByRole('button', { name: tx.here })).toBeDisabled();
  // 1/2 is right on it; 1/4 is put as far from 1 as it should be from 0.
  await tap(page, 'fractions', 0.5);
  await page.getByRole('button', { name: tx.here }).click();
  const card = page.getByRole('status').filter({ hasText: tx.same });
  await expect(card).toContainText(tx.mark.right);
  await expect(card).toContainText('0.5');
  await expect(card).toContainText('50%');
  await expect(page.getByRole('button', { name: tx.next })).toBeFocused();
  await page.keyboard.press('Enter');
  expect(await wanted(page)).toBe(0.25);
  await tap(page, 'fractions', 0.45);
  await page.getByRole('button', { name: tx.here }).click();
  await expect(card).toContainText(tx.mark.far);
  await expect(card).toContainText(tx.miss.less({ n: 1, d: 4, as: 'fraction' }));
  await page.getByRole('button', { name: tx.next }).click();
  for (let i = 2; i < 6; i++) { await tap(page, 'fractions', await wanted(page)); await page.getByRole('button', { name: tx.here }).click(); await page.getByRole('button', { name: tx.next }).click(); }
  await expect(page.getByText(tx.again1)).toBeVisible();
  expect(await wanted(page)).toBe(0.25);
  await tap(page, 'fractions', 0.25);
  await page.getByRole('button', { name: tx.here }).click();
  await page.getByRole('button', { name: tx.result }).click();
  await expect(page.getByRole('heading', { name: tx.done(6, 6) })).toBeFocused();
  await page.getByRole('button', { name: tx.then.fractions }).click();
  await expect(page.getByRole('radio', { name: tx.parts.above, exact: true })).toBeChecked();
});

test('with the keyboard, and with nothing for a screen reader to trip over', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, 'below');
  const line = page.getByRole('slider'), v = await wanted(page);
  await line.focus();
  await page.keyboard.press('Home');
  await expect(line).toHaveAttribute('aria-valuetext', tx.at(0, '−1', '1'));
  for (let i = 0; i < Math.round(((v + 1) / 2) * 100); i++) await page.keyboard.press('ArrowRight');
  expect(await violations(page)).toEqual([]);
  await page.getByRole('button', { name: tx.cut }).click();
  await line.press('Enter');
  await expect(page.getByRole('status').filter({ hasText: tx.mark.right })).toBeVisible();
  expect(await violations(page)).toEqual([]);
});

for (const locale of ['en', 'he', 'ar', 'ru'] as const) {
  test(`the picture, the reason and the button fit a phone, and nothing sticks out (${locale})`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    for (const part of LINE_PARTS) {
      await open(page, part, locale);
      const v = await wanted(page), [lo, hi] = ENDS[part];
      await tap(page, part, v > (lo + hi) / 2 ? lo + 0.02 : hi - 0.02);
      await page.getByRole('button', { name: LINE_TEXTS[locale].here }).click();
      await expect(page.getByText(LINE_TEXTS[locale].mark.far)).toBeVisible();
      await expect(page.getByRole('button', { name: last(locale) })).toBeInViewport({ ratio: 1 });
      expect(await hasHorizontalOverflow(page)).toBe(false);
    }
    await page.setViewportSize({ width: 320, height: 568 });
    expect(await hasHorizontalOverflow(page)).toBe(false);
  });
}
