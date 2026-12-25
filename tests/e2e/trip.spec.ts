import type { Page } from '@playwright/test';
import { test, expect, hasHorizontalOverflow, onboard } from './fixtures';
import { stillBox } from './still';
import { violations } from './axe';
import { TRIP_TEXTS } from '../../src/features/game/tripTexts';
import { TRIPS, speedsOf, storyOf, type Trip } from '../../shared/tripGame';
import { en } from '../../src/i18n/en';

const tx = TRIP_TEXTS.en;
/** Chance always takes the first walk of each round. */
const firstWalks = (page: Page) => page.addInitScript(() => { Math.random = () => 0; });
/** Six seconds of walking pass at once. */
const hurry = async (page: Page) => { await page.clock.runFor(6500); };
const draw = async (page: Page, trip: Trip) => {
  for (const [s, m] of trip.entries()) {
    const point = page.getByRole('slider').nth(s);
    for (let at = Number(await point.getAttribute('aria-valuenow')); at !== m; at += Math.sign(m - at)) await point.press(at < m ? 'ArrowUp' : 'ArrowDown');
  }
};
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

test('watch the walk, draw it, and see your own graph walked beside it', async ({ page }) => {
  await firstWalks(page);
  await page.clock.install();
  await onboard(page);
  await page.goto('/play');
  await page.getByRole('link', { name: new RegExp(en.game.trip.name) }).click();
  await expect(button(page, tx.walk)).toHaveCount(0);
  await button(page, tx.watch).click();
  await hurry(page);
  await expect(page.getByRole('status').filter({ hasText: tx.walked(TRIPS[0][0]) })).toHaveCount(1);

  // On and on, past the moment where Wave stopped: that is said, and the drawing stays.
  await draw(page, [0, 1, 2, 3, 4, 5, 6]);
  await button(page, tx.walk).click();
  await hurry(page);
  await expect(page.getByRole('status').filter({ hasText: tx.miss({ kind: 'stand', from: 3, to: 6 }) })).toBeVisible();
  await expect(button(page, tx.walk)).toBeFocused();
  await expect(button(page, tx.show)).toHaveCount(0);
  await draw(page, TRIPS[0][0]);
  await button(page, tx.walk).click();
  await hurry(page);
  await expect(page.getByRole('status').filter({ hasText: tx.fits })).toBeVisible();
  await expect(button(page, tx.next)).toBeFocused();
  await button(page, tx.next).click();

  // Two misses, and it can be shown.
  await button(page, tx.watch).click();
  await hurry(page);
  for (let i = 0; i < 2; i++) { await button(page, tx.walk).click(); await hurry(page); }
  await button(page, tx.show).click();
  await expect(page.locator('[data-line=wave]')).toBeVisible();
  await button(page, tx.next).click();

  for (const i of [2, 3]) {
    await button(page, tx.watch).click();
    await hurry(page);
    await draw(page, TRIPS[i][0]);
    await button(page, tx.walk).click();
    await hurry(page);
    await button(page, i === 3 ? tx.result : tx.next).click();
  }
  await expect(page.getByRole('heading', { name: tx.done(2, 4) })).toBeFocused();
  await button(page, tx.toRead).click();
  await expect(page.getByRole('heading', { name: tx.read })).toBeVisible();
});

test('the points follow a finger, also in one stroke, and in Hebrew the graph still runs to the right', async ({ page }) => {
  const he = TRIP_TEXTS.he;
  await onboard(page, { locale: 'he' });
  await page.goto('/play/trip');
  await expect(button(page, he.watch)).toBeVisible();
  const points = page.getByRole('slider');
  const at = async (i: number) => { const b = (await points.nth(i).locator('circle').last().boundingBox())!; return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
  const [a, b] = [await at(0), await at(6)];
  expect(b.x).toBeGreaterThan(a.x);
  const step = (b.x - a.x) / 6, up = (await page.getByTestId('graph').boundingBox())!.height / 9;
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  for (let i = 0; i <= 6; i++) await page.mouse.move(a.x + i * step, a.y - 3 * up, { steps: 4 });
  await page.mouse.up();
  const values = await points.evaluateAll((all) => all.map((p) => Number(p.getAttribute('aria-valuenow'))));
  expect(new Set(values).size, String(values)).toBe(1);
  expect(values[0]).toBeGreaterThan(1);
  await page.mouse.move(a.x + 3 * step, a.y - up);
  await expect(points.nth(3)).toHaveAttribute('aria-valuenow', String(values[3]));
});

test('set the speeds: a copy of the distance line is caught, and the right ones make the walk', async ({ page }) => {
  await firstWalks(page);
  await page.clock.install();
  await onboard(page);
  await page.goto('/play/trip?what=speed');
  await expect(button(page, tx.walkSpeeds)).toBeDisabled(); // nothing set yet
  await draw(page, [1, 2, 3, 3, 3, 3]);
  await button(page, tx.walkSpeeds).click();
  await hurry(page);
  await expect(page.getByRole('status').filter({ hasText: tx.speedMiss({ kind: 'copy' }) })).toBeVisible();
  await expect(page.locator('[data-line=mine]')).toBeVisible();
  for (const i of [0, 1, 2, 3]) {
    await draw(page, speedsOf(TRIPS[i][0]));
    await button(page, tx.walkSpeeds).click();
    await hurry(page);
    await expect(page.getByRole('status').filter({ hasText: tx.speedFits })).toBeVisible();
    await button(page, i === 3 ? tx.result : tx.next).click();
  }
  await expect(page.getByRole('heading', { name: tx.done(3, 4) })).toBeFocused();
  await expect(page.getByText(tx.doneBody.speed)).toBeVisible();
  await button(page, tx.toDraw).click();
  await expect(page.getByRole('heading', { name: tx.draw })).toBeVisible();
});

test('one finger sets several speeds in a row, above and below zero', async ({ page }) => {
  await onboard(page, { locale: 'ar' });
  await page.goto('/play/trip?what=speed');
  const bars = page.getByRole('slider');
  const at = async (i: number) => { const b = await stillBox(bars.nth(i).locator('rect').first()); return { x: b.x + b.width / 2, y: b.y + b.height / 2, h: b.height }; };
  const [a, b] = [await at(0), await at(2)], d = await at(5);
  expect(d.x).toBeGreaterThan(a.x);
  await page.mouse.move(a.x, a.y - a.h / 3);
  await page.mouse.down();
  await page.mouse.move(b.x, a.y - a.h / 3, { steps: 8 });
  await page.mouse.up();
  await page.mouse.click(d.x, d.y + d.h / 3);
  const values = await bars.evaluateAll((all) => all.map((p) => Number(p.getAttribute('aria-valuenow'))));
  expect(values).toEqual([2, 2, 2, 0, 0, -2]);
});

test('read a graph: the wrong stories are the usual misreadings, and each gets its own answer', async ({ page }) => {
  await firstWalks(page);
  await onboard(page);
  await page.goto('/play/trip?what=read');
  for (const [i, wrong] of (['hill', 'swap', 'speed', 'turn'] as const).entries()) {
    await expect(page.locator('[data-reading]')).toHaveCount(3);
    await page.getByRole('button', { name: tx.tell(storyOf(TRIPS[i][0], i === 3 ? 'right' : wrong)) }).click();
    await expect(page.getByRole('status').filter({ hasText: tx.why[i === 3 ? 'right' : wrong] })).toBeVisible();
    // The true story stays beside a wrong one.
    await expect(page.locator('[data-reading=right]')).toBeVisible();
    await expect(page.getByTestId('path')).toBeVisible();
    await button(page, i === 3 ? tx.result : tx.next).click();
  }
  await expect(page.getByRole('heading', { name: tx.done(1, 4) })).toBeFocused();
});

for (const locale of ['en', 'he', 'ar', 'ru'] as const) test(`everything fits a short phone, and nothing trips a screen reader (${locale})`, async ({ page }) => {
  const w = TRIP_TEXTS[locale];
  await firstWalks(page);
  await page.clock.install();
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: locale === 'ar' ? 'dark' : 'light' });
  await page.setViewportSize({ width: 390, height: 664 });
  await onboard(page, { locale });
  await page.goto('/play/trip');
  await expect(button(page, w.watch)).toBeInViewport({ ratio: 1 });
  expect(await violations(page)).toEqual([]);
  await button(page, w.watch).click();
  await hurry(page);
  await button(page, w.walk).click();
  await hurry(page);
  // What went wrong stands in sight together with the graph it is about.
  await expect(page.getByRole('status').filter({ hasText: w.miss({ kind: 'away', from: 0, to: 3 }) })).toBeInViewport({ ratio: 1 });
  expect(await violations(page)).toEqual([]);
  await page.goto('/play/trip?what=speed');
  await expect(button(page, w.walkSpeeds)).toBeInViewport({ ratio: 1 });
  await draw(page, [1, 2, 3, 3, 3, 3]);
  await button(page, w.walkSpeeds).click();
  await hurry(page);
  await expect(page.getByRole('status').filter({ hasText: w.speedMiss({ kind: 'copy' }) })).toBeInViewport({ ratio: 1 });
  await expect(page.getByTestId('graph')).toBeInViewport({ ratio: 0.9 });
  expect(await violations(page)).toEqual([]);
  await page.goto('/play/trip?what=read');
  await page.locator('[data-reading=hill]').click();
  expect(await violations(page)).toEqual([]);
  for (const path of ['/play/trip', '/play/trip?what=read', '/play/trip?what=speed']) {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(path);
    await expect(page.getByTestId('graph')).toBeVisible();
    expect(await hasHorizontalOverflow(page)).toBe(false);
    const box = (await page.getByTestId('graph').boundingBox())!;
    expect(box.x).toBeGreaterThan(16);
    expect(box.x + box.width).toBeLessThan(304);
  }
});
