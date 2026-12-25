import { expect, hasHorizontalOverflow, onboard, test } from './fixtures';
import { stillBox } from './still';
import { violations } from './axe';
import { DAY, digital } from '../../shared/clock';
import { LOCALES } from '../../shared/locales';
import { CLOCK_TEXTS } from '../../src/features/game/clockTexts';
import type { Page } from '@playwright/test';

const SHOTS = process.env.SHOTS;
const en = CLOCK_TEXTS.en;
const clock = (page: Page) => page.getByTestId('clock');
/** The time asked for stands beside the words. */
const wanted = async (page: Page) => { const [h, m] = (await page.locator('h2 bdi').innerText()).split(':').map(Number); return (h % 12) * 60 + m; };
/** Turns the hands with the keyboard. */
const setTo = async (page: Page, t: number) => {
  await clock(page).focus();
  for (let n = 0; n < 30 && Number(await clock(page).getAttribute('data-time')) !== t; n++) {
    const left = (t - Number(await clock(page).getAttribute('data-time')) + 720) % 720;
    await page.keyboard.press(left >= 60 ? 'PageUp' : 'ArrowRight');
  }
  await expect(clock(page)).toHaveAttribute('data-time', String(t));
};

test('a whole day: set, read, and good night', async ({ page }) => {
  await onboard(page);
  await page.goto('/play/clock?part=half');
  for (let i = 0; i < DAY.length; i++) {
    await expect(page.getByText(en.doing[DAY[i]], { exact: true })).toBeVisible();
    if (i % 2 === 0) { await setTo(page, await wanted(page)); await page.getByRole('button', { name: en.ready }).click(); }
    else await page.locator('[data-answer=right]').click();
    await expect(page.getByText(/^Yes!/)).toBeVisible();
    await expect(page.getByRole('button', { name: en.next })).toBeFocused();
    await page.keyboard.press('Enter');
  }
  await expect(page.getByRole('heading', { name: en.done })).toBeFocused();
  await expect(page.getByTestId('day').getByTestId('clock')).toHaveCount(6);
  await page.getByRole('button', { name: en.then.half }).click();
  await expect(page.getByRole('radio', { name: en.parts.five })).toBeChecked();
});

test('dragging the long hand past twelve takes the short one to the next number', async ({ page }) => {
  await onboard(page);
  await page.goto('/play/clock?part=five');
  const box = await stillBox(clock(page)), c = { x: box.x + box.width / 2, y: box.y + box.height / 2 }, r = box.width * 0.35;
  const to = (deg: number) => page.mouse.move(c.x + Math.sin((deg * Math.PI) / 180) * r, c.y - Math.cos((deg * Math.PI) / 180) * r);
  await to(0);
  await page.mouse.down();
  for (let d = 10; d <= 390; d += 10) await to(d);
  await page.mouse.up();
  await expect(clock(page)).toHaveAttribute('data-time', '65');
  await page.getByRole('button', { name: en.back }).click();
  await expect(clock(page)).toHaveAttribute('data-time', '60');
  // The short hand can be taken too.
  await page.mouse.move(c.x + box.width * 0.1, c.y - box.width * 0.17);
  await page.mouse.down();
  await page.mouse.move(c.x + box.width * 0.2, c.y);
  await page.mouse.up();
  await expect(clock(page)).toHaveAttribute('data-time', '180');
});

test('a wrong answer says why, and the second one shows how it goes', async ({ page }) => {
  await onboard(page);
  await page.goto('/play/clock?part=half');
  const t = await wanted(page);
  await setTo(page, (t + 60) % 720);
  await page.getByRole('button', { name: en.ready }).click();
  await expect(page.getByText(en.setSlips.hour)).toBeVisible();
  await setTo(page, (t + 120) % 720);
  await page.getByRole('button', { name: en.ready }).click();
  await expect(page.getByText(en.told)).toBeVisible();
  await expect(clock(page)).toHaveAttribute('data-time', String(t));
  await page.getByRole('button', { name: en.next }).click();
  await page.locator('[data-answer=long]').click();
  await expect(page.getByText(en.readSlips.long(1, 2))).toBeVisible();
  await expect(page.locator('[data-answer=long]')).toHaveAttribute('aria-disabled', 'true');
  await page.locator('[data-answer=right]').click();
  await expect(page.getByText(/^Yes!/)).toBeVisible();
});

for (const locale of LOCALES) for (const part of ['hour', 'half', 'five'] as const) test(`it fits a small phone (${locale}, ${part})`, async ({ page }) => {
  const tx = CLOCK_TEXTS[locale];
  await page.setViewportSize({ width: 320, height: 640 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await onboard(page, { locale } as never);
  await page.goto(`/play/clock?part=${part}`);
  const shot = async (n: number) => { if (SHOTS) { await page.waitForTimeout(700); await page.screenshot({ path: `${SHOTS}/${locale}-${part}-${n}.png` }); } };
  await expect(page.getByRole('button', { name: tx.ready })).toBeInViewport({ ratio: 1 });
  expect(await violations(page)).toEqual([]);
  await shot(1);
  const t = await wanted(page);
  await setTo(page, (t + 120) % 720);
  await page.getByRole('button', { name: tx.ready }).click();
  await shot(2);
  await setTo(page, t);
  await page.getByRole('button', { name: tx.ready }).click();
  await expect(page.getByRole('button', { name: tx.next, exact: true })).toBeInViewport({ ratio: 1 });
  expect(await violations(page)).toEqual([]);
  await shot(3);
  await page.getByRole('button', { name: tx.next, exact: true }).click();
  await expect(page.locator('[data-answer]').last()).toBeInViewport({ ratio: 1 });
  await page.locator('[data-answer]:not([data-answer=right])').first().click();
  await shot(4);
  await page.locator('[data-answer=right]').click();
  await expect(page.getByRole('button', { name: tx.next, exact: true })).toBeInViewport({ ratio: 1 });
  await shot(5);
  expect(await hasHorizontalOverflow(page)).toBe(false);
  expect(digital(t)).toMatch(/^\d+:\d\d$/);
});
