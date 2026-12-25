import { expect, hasHorizontalOverflow, onboard, test } from './fixtures';
import { violations } from './axe';
import { COINS, COIN_ROUNDS, PURSE, fewest } from '../../shared/coins';
import { LOCALES, type Locale } from '../../shared/locales';
import { COIN_TEXTS } from '../../src/features/game/coinTexts';
import type { Page } from '@playwright/test';

const SHOTS = process.env.SHOTS;
const en = COIN_TEXTS.en;
/** The amounts in the question: the price, and what was paid. */
const amounts = async (page: Page) => ((await page.locator('h2').innerText()).replace(/^.*?\d+\D+\d+\D/, '').match(/\d+/g) ?? []).map(Number);
const lay = async (page: Page, coins: number[]) => { for (const v of coins) await page.locator(`[data-coin="${v}"]:not([aria-disabled])`).first().click(); };
const values = (l: Locale) => COINS[l].map((c) => c.value);
/** What is owed in this round. */
const owed = async (page: Page, part: string) => { const [price, paid] = await amounts(page); return part === 'pay' ? price : paid - price; };
const worth = (page: Page, side: string) => page.locator(`[data-side=${side}] text`).allTextContents().then((xs) => xs.reduce((a, x) => a + Number(x), 0));

test('comparing: a bigger coin is not worth more, and the second miss shows how it goes', async ({ page }) => {
  await onboard(page);
  await page.goto('/play/coins?part=more');
  await expect(page.locator('[data-side=left]')).toBeVisible();
  const right = (await worth(page, 'left')) > (await worth(page, 'right')) ? 'left' : 'right', other = right === 'left' ? 'right' : 'left';
  await page.locator(`[data-side=${other}]`).click();
  await expect(page.getByText(en.slips.size)).toBeVisible();
  await page.locator('[data-side=same]').click();
  await expect(page.getByText(en.told)).toBeVisible();
  await expect(page.getByText('10¢ is more than 5¢.')).toBeVisible();
  await expect(page.getByRole('button', { name: en.next })).toBeFocused();
  await page.keyboard.press('Enter');
  for (let i = 1; i < COIN_ROUNDS; i++) {
    const a = await worth(page, 'left'), b = await worth(page, 'right');
    await page.locator(`[data-side=${a > b ? 'left' : a < b ? 'right' : 'same'}]`).click();
    await expect(page.getByText(en.yes, { exact: true })).toBeVisible();
    await page.getByRole('button', { name: en.next }).click();
  }
  await expect(page.getByRole('heading', { name: en.done })).toBeFocused();
  await page.getByRole('button', { name: en.then.more }).click();
  await expect(page.getByRole('radio', { name: en.parts.pay })).toBeChecked();
});

test('paying: too much, too little, coins taken back, and fewer coins as a tip', async ({ page }) => {
  await page.addInitScript(() => { Math.random = () => 0.99; });
  await onboard(page);
  await page.goto('/play/coins?part=pay');
  const price = await owed(page, 'pay'); // 4 cents
  await lay(page, [5]);
  await page.getByRole('button', { name: en.ready }).click();
  await expect(page.getByText(en.over('5¢', `${5 - price}¢`))).toBeVisible();
  await page.getByTestId('counter').getByRole('button').click();
  await expect(page.getByRole('button', { name: en.ready })).toBeDisabled();
  await lay(page, [1, 1, 1, 1]);
  await page.getByRole('button', { name: en.ready }).click();
  await expect(page.getByText(en.yes, { exact: true })).toBeVisible();
  await page.getByRole('button', { name: en.next }).click();
  await lay(page, [5, 1, 1, 1, 1]); // 9
  await page.getByRole('button', { name: en.ready }).click();
  await page.getByRole('button', { name: en.next }).click();
  await lay(page, fewest(await owed(page, 'pay'), [], PURSE.en)!);
  await page.getByRole('button', { name: en.ready }).click();
  await page.getByRole('button', { name: en.next }).click();
  // 24 cents with six coins would do; ten and ten and four ones is the only way, so there is no tip.
  await lay(page, [1]);
  await page.getByRole('button', { name: en.ready }).click();
  await expect(page.getByText(/still missing/)).toBeVisible();
  await page.getByRole('button', { name: en.ready }).click();
  await expect(page.getByText(en.told)).toBeVisible();
  await expect(page.getByTestId('counter')).toHaveAttribute('data-total', '24');
});

for (const locale of LOCALES) for (const part of ['more', 'pay', 'change'] as const) test(`the shop fits a small phone (${locale}, ${part})`, async ({ page }) => {
  const tx = COIN_TEXTS[locale];
  await page.setViewportSize({ width: 320, height: 640 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await onboard(page, { locale } as never);
  await page.goto(`/play/coins?part=${part}`);
  const shot = async (n: number) => { if (SHOTS) { await page.waitForTimeout(500); await page.screenshot({ path: `${SHOTS}/${locale}-${part}-${n}.png` }); } };
  await expect(page.getByRole('heading', { level: 2 })).toBeVisible();
  if (part === 'more') await expect(page.locator('[data-side=same]')).toBeInViewport({ ratio: 1 }); else await expect(page.getByRole('button', { name: tx.ready })).toBeInViewport({ ratio: 1 });
  expect(await violations(page)).toEqual([]);
  for (let i = 0; i < COIN_ROUNDS; i++) {
    expect(await hasHorizontalOverflow(page)).toBe(false);
    if (part === 'more') {
      const a = await worth(page, 'left'), b = await worth(page, 'right');
      if (i === 1) await shot(1);
      await page.locator(`[data-side=${a > b ? 'left' : a < b ? 'right' : 'same'}]`).click();
    } else {
      const need = await owed(page, part), coins = fewest(need, values(locale), part === 'pay' ? PURSE[locale] : undefined)!;
      if (i === 3) { await lay(page, [coins[0], 1]); await page.getByRole('button', { name: tx.ready }).click(); await shot(1); while (await page.getByTestId('counter').getByRole('button').count()) await page.getByTestId('counter').getByRole('button').first().click(); }
      if (await page.getByRole('button', { name: tx.next, exact: true }).count() === 0) { await lay(page, coins); await page.getByRole('button', { name: tx.ready }).click(); }
    }
    await expect(page.getByRole('button', { name: tx.next, exact: true })).toBeInViewport({ ratio: 1 });
    if (i === 3) { await shot(2); expect(await violations(page)).toEqual([]); }
    await page.getByRole('button', { name: tx.next, exact: true }).click();
  }
  await expect(page.getByRole('heading', { name: tx.done })).toBeVisible();
  await shot(3);
});
