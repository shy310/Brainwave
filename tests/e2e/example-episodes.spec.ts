import { expect, hasHorizontalOverflow, onboard, test } from './fixtures';
import { violations } from './axe';
import { PUMP_EPISODE } from '../../shared/examples/pump';
import { PODCAST_EXAMPLES } from '../../shared/examples/podcasts';
import { LOCALES } from '../../shared/locales';
import { en } from '../../src/i18n/en';

for (const locale of LOCALES) {
  test(`the second example episode is one tap from the first, and back (${locale})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await onboard(page, { locale });
    const pump = PUMP_EPISODE[locale];
    await page.goto('/podcasts/example');
    await expect(page.getByRole('heading', { level: 1, name: PODCAST_EXAMPLES[locale].title })).toBeVisible();
    await page.getByRole('link', { name: pump.title, exact: true }).click();
    await expect(page.getByRole('heading', { level: 1, name: pump.title })).toBeVisible();
    await expect(page.getByTestId('player').getByText(pump.lines[0].text)).toBeVisible();
    // The way back to the first one, and never a link to the page you are on.
    await expect(page.getByRole('link', { name: PODCAST_EXAMPLES[locale].title, exact: true })).toHaveCount(1);
    await expect(page.getByRole('link', { name: pump.title, exact: true })).toHaveCount(0);
    expect(await hasHorizontalOverflow(page)).toBe(false);
    if (locale === 'en') {
      await page.evaluate(() => scrollTo(0, 0));
      expect(await violations(page)).toEqual([]);
    }
  });
}

test('each example keeps its own place, and Wave can be interviewed about the second one', async ({ page }) => {
  await onboard(page);
  await page.goto('/podcasts/example-pump');
  await page.getByRole('navigation', { name: en.podcasts.chapters }).getByRole('button', { name: /The bottle/ }).click();
  const at = PUMP_EPISODE.en.lines.findIndex((l) => l.chapter === 'The bottle');
  await expect(page.getByRole('slider')).toHaveValue(String(at));
  await page.goto('/podcasts/example');
  await expect(page.getByRole('slider')).toHaveValue('0');
  await page.goto('/podcasts/guest?episode=example-pump');
  await expect(page.getByText(PUMP_EPISODE.en.title).first()).toBeVisible();
});
