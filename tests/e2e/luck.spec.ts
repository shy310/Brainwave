import type { Page } from '@playwright/test';
import { test, expect, hasHorizontalOverflow, onboard } from './fixtures';
import { violations } from './axe';
import { LUCK_TEXTS } from '../../src/features/game/luckTexts';
import { en } from '../../src/i18n/en';

const tx = LUCK_TEXTS.en;
/** Every throw is the same: the first die shows `a`, the second `b`. */
const dice = (page: Page, a: number, b: number) => page.addInitScript(([x, y]) => { let n = 0; Math.random = () => ((n++ % 2 ? y : x) - 0.5) / 6; }, [a, b]);
const lane = (page: Page, n: number) => page.locator(`[data-runner="${n}"]`);

test('the race: nothing moves without a guess, the guess stays, and losing is explained', async ({ page }) => {
  await dice(page, 3, 4);
  await onboard(page);
  await page.goto('/play');
  await page.getByRole('link', { name: new RegExp(en.game.luck.name.replace('?', '\\?')) }).click();
  await expect(page.getByRole('button', { name: tx.throw, exact: true })).toBeDisabled();
  await lane(page, 9).click();
  await page.getByRole('button', { name: tx.throw, exact: true }).click();
  await expect(page.getByRole('status').filter({ hasText: 'make 7' })).toHaveCount(1);
  await expect(lane(page, 7)).toHaveAttribute('data-steps', '1');
  await lane(page, 7).click({ force: true }); // too late to change
  await expect(lane(page, 9)).toHaveAttribute('aria-checked', 'true');
  for (let i = 0; i < 5; i++) await page.getByRole('button', { name: tx.throw, exact: true }).click();
  const said = page.getByRole('heading', { name: tx.lost(7, 9, 0, 6) });
  await expect(said).toBeFocused();
  await expect(page.getByText(tx.why(9, 4))).toBeVisible();
  await page.getByRole('button', { name: tx.again }).click();
  await expect(lane(page, 7)).toHaveAttribute('data-steps', '0');
  await expect(page.getByRole('button', { name: tx.throw, exact: true })).toBeDisabled();
});

test('it throws by itself until somebody wins, and a thousand races show who usually does', async ({ page }) => {
  await onboard(page);
  await page.goto('/play/luck');
  await lane(page, 7).click();
  await page.getByRole('button', { name: tx.go }).click();
  await expect(page.getByRole('button', { name: tx.stop })).toBeVisible();
  await page.getByRole('button', { name: tx.many }).click({ timeout: 60_000 });
  const tally = page.getByTestId('tally');
  const counts = await tally.locator('li .sr-only').allInnerTexts();
  const won = counts.map((x) => Number.parseInt(x));
  expect(won.reduce((a, b) => a + b, 0)).toBe(1000);
  expect(won[5]).toBe(Math.max(...won));
  await expect(tally.getByText(tx.manySays(7, won[5]))).toBeVisible();
});

test('a made-up row that changes sides all the time is found out; the coin can be flipped again', async ({ page }) => {
  await onboard(page);
  await page.goto('/play/luck');
  await page.getByRole('radio', { name: tx.coin }).click();
  const h = page.getByRole('button', { name: tx.heads, exact: true }), t = page.getByRole('button', { name: tx.tails, exact: true });
  await h.click(); await h.click();
  await page.getByRole('button', { name: tx.undo }).click();
  await expect(page.getByText(tx.left(19))).toBeVisible();
  for (let i = 1; i < 20; i++) await (i % 2 ? t : h).click();
  await expect(page.getByRole('heading', { name: tx.jumpy('<1') })).toBeFocused();
  await expect(page.getByText(`${tx.stretch(1)}. ${tx.switched(19, 19)}.`)).toBeVisible();
  const real = page.getByRole('img').last(), before = await real.getAttribute('aria-label');
  await page.getByRole('button', { name: tx.otherCoin }).click();
  await expect.poll(() => real.getAttribute('aria-label')).not.toBe(before);
  await page.getByRole('button', { name: tx.otherRow }).click();
  await expect(page.getByText(tx.left(20))).toBeVisible();
});

for (const locale of ['en', 'he', 'ar', 'ru'] as const) test(`it fits a small phone (${locale})`, async ({ page }) => {
  const w = LUCK_TEXTS[locale], shot = async (n: string) => { if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/lu-${locale}-${n}.png`, fullPage: true }); };
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: locale === 'he' ? 'dark' : 'light' });
  await page.setViewportSize({ width: 320, height: 640 });
  await onboard(page, { locale });
  if (locale === 'he') await page.evaluate(() => localStorage.setItem('bw.theme', 'dark'));
  await page.goto('/play/luck');
  await lane(page, 3).click();
  await page.getByRole('button', { name: w.throw, exact: true }).click();
  expect(await hasHorizontalOverflow(page)).toBe(false);
  expect(await violations(page)).toEqual([]);
  await shot('1');
  const go = page.getByRole('button', { name: w.throw, exact: true });
  while (await go.isVisible()) await go.click({ timeout: 1000 }).catch(() => {});
  await page.getByRole('button', { name: w.many }).click();
  expect(await hasHorizontalOverflow(page)).toBe(false);
  await shot('2');
  await page.getByRole('radio', { name: w.coin }).click();
  for (let i = 0; i < 20; i++) await page.getByRole('button', { name: i % 3 ? w.heads : w.tails, exact: true }).click();
  expect(await hasHorizontalOverflow(page)).toBe(false);
  await page.evaluate(() => scrollTo(0, 0));
  expect(await violations(page)).toEqual([]);
  await shot('3');
});
