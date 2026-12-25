import { COIN_LESSON } from '../../shared/examples/coin';
import { expect, onboard, test } from './fixtures';

test('the lesson about money: nobody can swap, one coin goes around, and the shop comes next', async ({ page }) => {
  await onboard(page);
  await page.goto('/videos/example-coin');
  const stage = page.getByTestId('stage'), trade = stage.getByTestId('trade');
  await stage.waitFor();
  await page.locator('summary').last().click();
  const line = (text: string) => page.locator('details p button').filter({ hasText: text }).first();
  await line('This is Mia').click();
  await expect(trade).toHaveAttribute('data-hands', 'A:fish B:bread C:shoe');
  await line('Mia asks Zoe').click();
  await expect(trade.locator('[data-ok]').first()).toHaveAttribute('data-ok', 'true');
  await expect(trade.locator('[data-ok="false"]')).toHaveCount(1);
  await line('Who would like to have Mia').click();
  await expect(stage.getByTestId('question-picture').getByTestId('trade')).toBeVisible();
  await stage.getByRole('button', { name: 'Zoe', exact: true }).click();
  await expect(stage.getByText('Zoe is thinking of something else')).toBeVisible();
  await line('Mia gives Zoe the coin').click();
  await expect(trade).toHaveAttribute('data-hands', 'A:shoe+fish B:bread C:-+1');
  await line('And Ben goes to Mia').click();
  await expect(trade).toHaveAttribute('data-hands', 'A:shoe+1 B:fish C:bread');
  await expect(trade.locator('[data-happy]')).toHaveCount(3);
});
test('everybody and their name fit on the stage of a small phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await onboard(page, { locale: 'ru' } as never);
  await page.goto('/videos/example-coin');
  const stage = page.getByTestId('stage');
  await stage.waitFor();
  await page.locator('summary').last().click();
  await page.locator('details p button').filter({ hasText: COIN_LESSON.ru.scenes[7].say.split('} ')[1].split('.')[0] }).first().click();
  await expect(stage.getByTestId('trade')).toBeVisible();
  const out = await stage.evaluate((el) => { const s = el.getBoundingClientRect(); return [...el.querySelectorAll('[data-testid="trade"] p, [data-testid="trade"] circle')].filter((x) => { const b = x.getBoundingClientRect(); return b.bottom > s.bottom + 1 || b.left < s.left - 1 || b.right > s.right + 1 || b.top < s.top; }).length; });
  expect(out).toBe(0);
  if (process.env.SHOTS) { await page.waitForTimeout(1500); await stage.screenshot({ path: `${process.env.SHOTS}/ru320.png` }); }
});
