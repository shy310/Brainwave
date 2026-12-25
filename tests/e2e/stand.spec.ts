import type { Page } from '@playwright/test';
import { SONGS_EPISODE } from '../../shared/examples/songs';
import { LOCALES, type Locale } from '../../shared/locales';
import { STAND_TEXTS } from '../../src/features/podcasts/standTexts';
import { ar } from '../../src/i18n/ar';
import { en } from '../../src/i18n/en';
import { he } from '../../src/i18n/he';
import { ru } from '../../src/i18n/ru';
import { violations } from './axe';
import { expect, hasHorizontalOverflow, onboard, test } from './fixtures';

const DICT = { en, he, ar, ru };
const SHOTS = process.env.SHOTS;
const player = (page: Page) => page.getByTestId('player');
const toTheEnd = async (page: Page, locale: Locale) => {
  const last = SONGS_EPISODE[locale].lines.at(-1)!.text;
  await page.getByRole('button', { name: `${DICT[locale].podcasts.playFrom}: ${last}` }).click();
  await expect(page.getByTestId('stand-now')).toBeVisible({ timeout: 20_000 });
};

for (const locale of LOCALES) test(`take a side, hear the debate, and change your mind (${locale})`, async ({ page }) => {
  const tx = STAND_TEXTS[locale], script = SONGS_EPISODE[locale], stand = script.stand!;
  await page.setViewportSize({ width: 320, height: 640 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await onboard(page, { locale } as never);
  await page.goto('/podcasts/example-songs');
  const ask = player(page).getByRole('group', { name: tx.before });
  await expect(player(page).getByText(stand.question)).toBeVisible();
  expect(await hasHorizontalOverflow(page)).toBe(false);
  expect(await violations(page)).toEqual([]);
  for (const s of stand.sides) await expect(ask.getByRole('button', { name: s })).toBeInViewport({ ratio: 1 });
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${locale}-a.png` });
  await ask.getByRole('button', { name: stand.sides[1] }).click();
  // Choosing starts it.
  await expect(player(page).getByRole('button', { name: DICT[locale].podcasts.pause })).toBeVisible();
  await expect(player(page).getByText(script.lines[0].text)).toBeVisible();
  await toTheEnd(page, locale);
  const now = page.getByTestId('stand-now');
  await expect(now).toContainText(stand.sides[1]);
  await now.scrollIntoViewIfNeeded();
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${locale}-b.png` });
  await now.getByRole('button', { name: stand.sides[0] }).click();
  await expect(now.getByText(tx.changed)).toBeFocused();
  await expect(now).toContainText(stand.best[0]);
  await expect(now).toContainText(stand.best[1]);
  expect(await hasHorizontalOverflow(page)).toBe(false);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${locale}-c.png` });
});

test('staying with it shows only what the other side has to say, and the side is kept on this device', async ({ page }) => {
  const stand = SONGS_EPISODE.en.stand!, tx = STAND_TEXTS.en;
  await onboard(page);
  await page.goto('/podcasts/example-songs');
  await player(page).getByRole('button', { name: stand.sides[0] }).click();
  await page.reload();
  await expect(player(page).getByRole('button', { name: en.podcasts.play })).toBeVisible();
  await expect(player(page).getByText(stand.question)).toHaveCount(0);
  await toTheEnd(page, 'en');
  const now = page.getByTestId('stand-now');
  await now.getByRole('button', { name: stand.sides[0] }).click();
  await expect(now).toContainText(tx.same);
  await expect(now).toContainText(stand.best[1]);
  await expect(now).not.toContainText(stand.best[0]);
});

test('nobody has to choose: Play starts it too, and at the end "not sure" shows both sides', async ({ page }) => {
  const stand = SONGS_EPISODE.en.stand!, tx = STAND_TEXTS.en;
  await onboard(page);
  await page.goto('/podcasts/example-songs');
  await player(page).getByRole('button', { name: en.podcasts.play }).click();
  await expect(player(page).getByText(SONGS_EPISODE.en.lines[0].text)).toBeVisible();
  await toTheEnd(page, 'en');
  const now = page.getByTestId('stand-now');
  await expect(now).not.toContainText(tx.began);
  await now.getByRole('button', { name: tx.unsure }).click();
  for (const b of stand.best) await expect(now).toContainText(b);
});

test('from "not sure" to a side is not called a change of mind', async ({ page }) => {
  const stand = SONGS_EPISODE.en.stand!, tx = STAND_TEXTS.en;
  await onboard(page);
  await page.goto('/podcasts/example-songs');
  await player(page).getByRole('button', { name: tx.unsure }).click();
  await toTheEnd(page, 'en');
  const now = page.getByTestId('stand-now');
  await now.getByRole('button', { name: stand.sides[1] }).click();
  await expect(now).toContainText(tx.decided);
  await expect(now).not.toContainText(tx.changed);
});

test('an episode without a disputed question asks nothing', async ({ page }) => {
  await onboard(page);
  await page.goto('/podcasts/example');
  await expect(player(page)).toBeVisible();
  await expect(player(page).getByText(STAND_TEXTS.en.before)).toHaveCount(0);
});
