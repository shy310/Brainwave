import { DEBT_LESSON } from '../../shared/examples/debt';
import { expect, onboard, test } from './fixtures';

test('a debt that doubles: the student finds the moment on the curve, and paying only the interest changes nothing', async ({ page }) => {
  await onboard(page);
  await page.goto('/videos/example-debt');
  const stage = page.getByTestId('stage');
  await stage.waitFor();
  await page.locator('summary').last().click();
  const line = (text: string) => page.locator('details p button').filter({ hasText: text }).last();
  await line('When has the debt doubled?').click();
  await stage.getByRole('button', { name: 'After 5 years' }).click();
  await expect(stage.getByText('Something is missing there')).toBeVisible();
  await line('Slide the point along the curve').click();
  await expect(stage.getByTestId('axes').locator('text')).toHaveText(['years', 'Debt']);
  const slider = stage.getByRole('slider');
  await slider.focus();
  await slider.press('End');
  await stage.getByRole('button', { name: 'Check' }).click();
  await expect(stage.getByText('more than two hundred already')).toBeVisible();
  // Three doublings, equally far apart, and none of the names under each other.
  await line('It always takes equally long').click();
  await expect(stage.getByText('(3.8, 200)')).toBeVisible();
  await expect(stage.getByText('(7.6, 400)')).toBeVisible();
  await expect(stage.getByText('(11.4, 800)')).toBeVisible();
  await line('What do you owe after ten years?').click();
  await stage.getByRole('button', { name: '100', exact: true }).click();
  await expect(stage.getByText('What you pay is what was added')).toBeVisible();
});

test('the axes’ names stay inside the picture, also in Arabic on a small phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await onboard(page, { locale: 'ar' } as never);
  await page.goto('/videos/example-debt');
  const stage = page.getByTestId('stage');
  await stage.waitFor();
  await page.locator('summary').last().click();
  const say = DEBT_LESSON.ar.scenes.filter((s) => s.kind === 'graph').at(-1)!.say.split('} ').at(-1)!.split('.')[0];
  await page.locator('details p button').filter({ hasText: say }).last().click();
  await expect(stage.getByTestId('axes').locator('text')).toHaveCount(2);
  const [box, names] = [await stage.boundingBox(), await stage.getByTestId('axes').locator('text').evaluateAll((all) => all.map((x) => { const r = x.getBoundingClientRect(); return [r.left, r.right, r.top]; }))];
  for (const [left, right, top] of names) { expect(left).toBeGreaterThan(box!.x); expect(right).toBeLessThan(box!.x + box!.width); expect(top).toBeGreaterThan(box!.y); }
});
