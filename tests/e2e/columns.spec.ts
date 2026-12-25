import type { Page } from '@playwright/test';
import { COLUMN_PARTS, COLUMN_ROUNDS, expected, firstWrong, needsTen, nextPlace, openTen, resultOf, startBoard, write, type Board, type ColumnPart, type Sum } from '../../shared/columns';
import { LOCALES } from '../../shared/locales';
import { COLUMN_TEXTS } from '../../src/features/game/columnTexts';
import { violations } from './axe';
import { expect, hasHorizontalOverflow, onboard, test } from './fixtures';

const SHOTS = process.env.SHOTS;
const en = COLUMN_TEXTS.en;
const key = (page: Page, n: number) => page.getByRole('button', { name: String(n), exact: true });
/** The sum on the paper, and what is written under it when it is somebody else's. */
const sumOf = async (page: Page, part: ColumnPart): Promise<{ sum: Sum; said?: number }> => {
  const [a, b, said] = ((await page.getByTestId('columns').getAttribute('aria-label')) ?? '').match(/\d+/g)!.map(Number);
  return { sum: { part, a, b }, said };
};
const step = async (page: Page, b: Board, tx = en): Promise<Board> => {
  if (needsTen(b)) { await page.getByRole('button', { name: tx.open }).click(); return openTen(b)!; }
  await key(page, expected(b)!).click();
  return write(b, expected(b)!);
};
const finish = async (page: Page, part: ColumnPart, tx = en) => {
  const { sum, said } = await sumOf(page, part);
  if (said !== undefined) await page.locator(`[data-col="${firstWrong(said, resultOf(sum))}"]`).click();
  else for (let b = startBoard(sum); nextPlace(b);) b = await step(page, b, tx);
  await expect(page.getByRole('button', { name: tx.next, exact: true })).toBeVisible();
  return { sum, said };
};

for (const part of COLUMN_PARTS) test(`a whole game of ${part}, tapped digit by digit`, async ({ page }) => {
  await onboard(page);
  await page.goto(`/play/columns?part=${part}`);
  await page.getByTestId('columns').waitFor();
  for (let i = 0; i < COLUMN_ROUNDS; i++) {
    const { said } = await finish(page, part);
    await expect(page.getByText(said === undefined ? en.yes : en.caught, { exact: true })).toBeVisible();
    await page.getByRole('button', { name: en.next, exact: true }).click();
  }
  await expect(page.getByRole('heading', { name: en.done })).toBeFocused();
  await page.getByRole('button', { name: en.then[part] }).click();
  await expect(page.getByTestId('columns')).toBeVisible();
});

test('taking away: the smaller digit from the bigger one gets its reason, and then the ten is opened', async ({ page }) => {
  await onboard(page);
  await page.goto('/play/columns?part=take');
  await page.getByTestId('columns').waitFor();
  const { sum } = await sumOf(page, 'take'), x = sum.a % 10, y = sum.b % 10;
  await expect(page.getByTestId('ask')).toHaveText(`How much is ${x} − ${y}?`);
  await key(page, y - x).click();
  await expect(page.getByText(`That would be ${y} − ${x}`)).toBeVisible();
  await page.getByRole('button', { name: en.open }).click();
  await expect(page.getByTestId('ask')).toHaveText(`How much is ${x + 10} − ${y}?`);
  // Not a second time.
  await page.getByRole('button', { name: en.open }).click();
  await expect(page.getByText('No need')).toBeVisible();
  // With the keyboard too.
  await page.keyboard.press(String(x + 10 - y));
  await expect(page.getByTestId('ask')).toHaveText(`How much is ${Math.floor(sum.a / 10) - 1} − ${Math.floor(sum.b / 10)}?`);
});

test('a second miss says the digit, and it still has to be written', async ({ page }) => {
  await onboard(page);
  await page.goto('/play/columns?part=add');
  await page.getByTestId('columns').waitFor();
  const { sum } = await sumOf(page, 'add'), right = resultOf(sum) % 10, wrong = [2, 3, 4, 5].filter((n) => n !== right);
  await key(page, wrong[0]).click();
  await expect(page.getByText(en.told(right))).toHaveCount(0);
  await key(page, wrong[1]).click();
  await expect(page.getByText(en.told(right))).toBeVisible();
  await expect(page.locator('[data-now]')).toHaveCount(1);
  await key(page, right).click();
  await expect(page.getByTestId('ask')).toContainText('What goes over');
});

test('somebody else’s sum: a right column is called right, and the second miss shows the place', async ({ page }) => {
  await onboard(page);
  // Always the same six sums: a second miss needs a sum with three columns, and most rounds are random.
  await page.addInitScript(`{ const random = Math.random; Math.random = () => (8 + random()) / 1e6; }`);
  await page.goto('/play/columns?part=add');
  await page.getByTestId('columns').waitFor();
  for (let i = 0; i < 2; i++) { await finish(page, 'add'); await page.getByRole('button', { name: en.next, exact: true }).click(); }
  await expect(page.getByRole('heading', { name: en.look })).toBeFocused();
  await page.locator('[data-col="0"]').click();
  await expect(page.getByText(en.colFine)).toBeVisible();
  // That column is done with; the second miss is on another one.
  await expect(page.locator('[data-col="0"]')).toHaveAttribute('aria-disabled', 'true');
  await page.locator('[data-col="2"]').click();
  await expect(page.getByText(en.shown)).toBeVisible();
  await expect(page.getByText(en.bugs.forgotOver)).toBeVisible();
});

for (const locale of LOCALES) for (const part of ['take', 'divide'] as const) test(`it fits a small phone (${locale}, ${part})`, async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await onboard(page, { locale } as never);
  await page.goto(`/play/columns?part=${part}`);
  await page.getByTestId('columns').waitFor();
  const tx = COLUMN_TEXTS[locale], shot = async (n: string) => { if (SHOTS) { await page.waitForTimeout(700); await page.screenshot({ path: `${SHOTS}/${locale}-${part}-${n}.png` }); } };
  let b = startBoard((await sumOf(page, part)).sum);
  b = await step(page, b, tx);
  await shot('a');
  expect(await hasHorizontalOverflow(page)).toBe(false);
  expect(await violations(page)).toEqual([]);
  // Every number can be reached without scrolling.
  await expect(key(page, 0)).toBeInViewport({ ratio: 1 });
  while (nextPlace(b)) b = await step(page, b, tx);
  await shot('b');
  await expect(page.getByRole('button', { name: tx.next, exact: true })).toBeInViewport({ ratio: 1 });
  await page.getByRole('button', { name: tx.next, exact: true }).click();
  await finish(page, part, tx);
  await page.getByRole('button', { name: tx.next, exact: true }).click();
  await shot('c');
  expect(await hasHorizontalOverflow(page)).toBe(false);
});
