import { expect, hasHorizontalOverflow, onboard, test } from './fixtures';
import { violations } from './axe';
import { MOTH_TEXTS } from '../../src/features/game/mothTexts';
import { LOCALES } from '../../shared/locales';
import { CAUGHT, MOTHS, SUMMERS } from '../../shared/mothGame';
import type { Page } from '@playwright/test';

const en = MOTH_TEXTS.en, SHOTS = process.env.SHOTS;
/** Catch seven: those that stand out most from the bark, or least. */
const hunt = async (page: Page, dark: boolean, wrongWay = false) => {
  await page.locator('[data-moth]').first().waitFor();
  const shades = await page.locator('[data-moth]').evaluateAll((all) => all.map((x) => [x.getAttribute('data-moth'), Number(x.getAttribute('data-shade'))] as [string, number]));
  expect(shades).toHaveLength(MOTHS);
  shades.sort((a, b) => ((dark ? a[1] - b[1] : Math.abs(b[1] - 1) - Math.abs(a[1] - 1))) * (wrongWay ? -1 : 1));
  for (const [id] of shades.slice(0, CAUGHT)) await page.locator(`[data-moth="${id}"]`).click();
  await expect(page.getByRole('heading', { name: en.born })).toBeVisible();
};

test('a whole game: the group gets dark, no moth does, and the wrong ideas get an answer', async ({ page }) => {
  await onboard(page);
  await page.goto('/play/moths');
  await expect(page.getByText(en.summer(1, SUMMERS))).toBeVisible();
  await hunt(page, false);
  await expect(page.locator('[data-young]')).toHaveCount(CAUGHT);
  await expect(page.getByRole('button', { name: en.on })).toBeFocused();
  await page.getByRole('button', { name: en.on }).click();
  await expect(page.getByRole('heading', { name: en.smoke })).toBeFocused();
  await page.getByRole('button', { name: en.guesses[0] }).click();
  await expect(page.getByRole('button', { name: en.guesses[0] })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: en.next }).click();
  for (let n = 1; n < SUMMERS; n++) {
    await expect(page.getByText(en.summer(n + 1, SUMMERS))).toBeVisible();
    await expect(page.locator('[data-bark=dark]')).toBeVisible();
    await hunt(page, true);
    await page.getByRole('button', { name: n + 1 === SUMMERS ? en.next : en.on, exact: true }).click();
  }
  await expect(page.getByText(en.changed.darker)).toBeVisible();
  await expect(page.getByTestId('moth-rows').getByRole('listitem')).toHaveCount(SUMMERS + 1);
  await page.locator('[data-option=need]').click();
  await expect(page.getByText(en.notWhy.need)).toBeVisible();
  await page.locator('[data-option=left]').click();
  await expect(page.getByText(en.whyYes)).toBeVisible();
  await page.getByRole('button', { name: en.next, exact: true }).click();
  await page.locator('[data-option=turn]').click();
  await expect(page.getByText(en.notAlike.turn)).toBeVisible();
  await page.locator('[data-option=stuck]').click();
  await page.getByRole('button', { name: en.result }).click();
  await expect(page.getByRole('heading', { name: en.done })).toBeFocused();
  await page.getByRole('button', { name: en.again }).click();
  await expect(page.getByText(en.summer(1, SUMMERS))).toBeVisible();
});

test('who catches the dark ones is told what that did', async ({ page }) => {
  await onboard(page);
  await page.goto('/play/moths');
  await hunt(page, false);
  await page.getByRole('button', { name: en.on }).click();
  await page.getByRole('button', { name: en.guesses[1] }).click();
  await page.getByRole('button', { name: en.next }).click();
  for (let n = 1; n < SUMMERS; n++) { await hunt(page, true, true); await page.getByRole('button', { name: n + 1 === SUMMERS ? en.next : en.on, exact: true }).click(); }
  await expect(page.getByText(en.changed.darker)).toHaveCount(0);
  await expect(page.getByText(new RegExp(`${en.changed.lighter}|${en.changed.same}`))).toBeVisible();
});

for (const locale of LOCALES) test(`it fits a small phone, and can be played with the keyboard (${locale})`, async ({ page }) => {
  const tx = MOTH_TEXTS[locale];
  await page.setViewportSize({ width: 320, height: 640 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await onboard(page, { locale } as never);
  await page.goto('/play/moths');
  const bird = page.getByRole('button', { name: tx.bird });
  await expect(bird).toBeInViewport({ ratio: 1 });
  expect(await violations(page)).toEqual([]);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${locale}-1.png` });
  await page.locator('[data-moth]').first().focus();
  await page.keyboard.press('Enter');
  await expect(page.getByText(tx.caught(1, CAUGHT))).toBeVisible();
  await expect(page.locator('[data-moth]:focus')).toHaveCount(1);
  await page.keyboard.press('Enter');
  await expect(page.getByText(tx.caught(2, CAUGHT))).toBeVisible();
  const on = page.getByRole('button', { name: tx.on });
  const shot = async (n: number) => { if (SHOTS) { await page.waitForTimeout(500); await page.screenshot({ path: `${SHOTS}/${locale}-${n}.png` }); } };
  await bird.click();
  await expect(on).toBeInViewport({ ratio: 1 });
  expect(await hasHorizontalOverflow(page)).toBe(false);
  await shot(2);
  await on.click();
  await page.getByRole('button', { name: tx.guesses[1] }).click();
  expect(await violations(page)).toEqual([]);
  await shot(3);
  await page.getByRole('button', { name: tx.next }).click();
  for (let n = 1; n < SUMMERS; n++) { if (n === 1) await shot(4); await bird.click(); await expect(page.locator('[data-young]')).toHaveCount(CAUGHT); if (n === 3) await shot(5); await page.getByRole('button', { name: n + 1 === SUMMERS ? tx.next : tx.on, exact: true }).click(); }
  await page.locator('[data-option=soot]').click();
  expect(await violations(page)).toEqual([]);
  await page.locator('[data-option=left]').click();
  await expect(page.getByRole('button', { name: tx.next, exact: true })).toBeInViewport({ ratio: 1 });
  await shot(6);
  expect(await hasHorizontalOverflow(page)).toBe(false);
  await page.getByRole('button', { name: tx.next, exact: true }).click();
  await page.locator('[data-option=stuck]').click();
  await shot(7);
  await page.getByRole('button', { name: tx.result }).click();
  await shot(8);
  expect(await violations(page)).toEqual([]);
});
