import { FIFTEEN_EPISODE } from '../../shared/examples/fifteen';
import { LOCALES } from '../../shared/locales';
import { violations } from './axe';
import { expect, hasHorizontalOverflow, onboard, test } from './fixtures';

for (const locale of LOCALES) test(`the episode about paying in parts opens, from its topic too (${locale})`, async ({ page }) => {
  const script = FIFTEEN_EPISODE[locale];
  await page.setViewportSize({ width: 360, height: 740 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await onboard(page, { locale } as never);
  await page.goto('/learn/topic/econ-mid-t4');
  await page.locator('main a[href="/podcasts/example-fifteen"]').first().click();
  await expect(page.getByRole('heading', { name: script.title })).toBeVisible();
  await expect(page.getByText(script.hosts[0].name, { exact: false }).first()).toBeVisible();
  expect(await hasHorizontalOverflow(page)).toBe(false);
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/f-${locale}.png` });
  expect(await violations(page)).toEqual([]);
});
