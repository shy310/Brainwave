import type { Page } from '@playwright/test';
import { test, expect, hasHorizontalOverflow, onboard } from './fixtures';
import { violations } from './axe';
import { PEA_TEXTS } from '../../src/features/game/peaTexts';
import { PAIRS, isRound, square, type Pea } from '../../shared/peaGame';
import { en } from '../../src/i18n/en';

type L = 'en' | 'he' | 'ar' | 'ru';
const tx = PEA_TEXTS.en;
const name = (p: Pea, l: L = 'en') => `${PEA_TEXTS[l].spell[p]}, ${isRound(p) ? PEA_TEXTS[l].round : PEA_TEXTS[l].wrinkled}`;
const choose = (page: Page, p: Pea, l: L = 'en') => page.getByRole('button', { name: name(p, l), exact: true }).click();
/** Chance always gives the second letter: Rr with rr has only wrinkled children, and the hidden peas are Rr, Rr, Rr, RR. */
const lastLetter = (page: Page) => page.addInitScript(() => { Math.random = () => 0.9; });

test('fill the four squares, with a slip on the way, and grow what they promise', async ({ page }) => {
  await onboard(page);
  await page.goto('/play');
  await page.getByRole('link', { name: new RegExp(en.game.peas.name) }).click();
  await choose(page, 'RR');
  await expect(page.getByRole('status').filter({ hasText: tx.no })).toBeVisible();
  for (const [i, [a, b]] of PAIRS.entries()) {
    for (const p of square(a, b)) await choose(page, p);
    const wrinkled = square(a, b).filter((p) => !isRound(p)).length;
    await expect(page.getByText(tx.count(wrinkled, 4))).toBeVisible();
    await expect(page.getByRole('button', { name: tx.growMany })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('children').locator('svg')).toHaveCount(12);
    // Only what the parents can give.
    if (!wrinkled) await expect(page.getByTestId('children').locator('[data-pea=wrinkled]')).toHaveCount(0);
    const on = page.getByRole('button', { name: i === 3 ? tx.result : tx.next });
    await expect(on).toBeFocused();
    await on.click();
  }
  await expect(page.getByRole('heading', { name: tx.squares })).toBeFocused();
  await page.getByRole('button', { name: tx.toFind }).click();
  await expect(page.getByRole('heading', { name: tx.find })).toBeVisible();
});

test('a wrinkled child proves the hidden letter, and a guess is called a guess', async ({ page }) => {
  await lastLetter(page);
  await onboard(page);
  await page.goto('/play/peas?what=find');
  await expect(page.getByRole('button', { name: tx.grow })).toBeDisabled();
  // A partner that always gives R can't tell anything.
  await page.getByRole('radio', { name: name('RR'), exact: true }).check();
  await page.getByRole('button', { name: tx.grow }).click();
  await expect(page.getByText(tx.got(0, 4)).last()).toBeVisible();
  await page.getByRole('radio', { name: name('rr'), exact: true }).check();
  await page.getByRole('button', { name: tx.more }).click();
  await expect(page.getByText(tx.got(4, 4)).last()).toBeVisible();
  await choose(page, 'Rr');
  await expect(page.getByRole('status').filter({ hasText: tx.shown })).toContainText(tx.yes);
  await expect(page.getByRole('img', { name: name('Rr') })).toBeVisible();
  await page.getByRole('button', { name: tx.next }).click();
  await choose(page, 'Rr');
  await expect(page.getByRole('status').filter({ hasText: tx.guess })).toContainText(tx.yes);
  await page.getByRole('button', { name: tx.next }).click();
  await choose(page, 'RR');
  await expect(page.getByRole('status').filter({ hasText: tx.not })).toContainText(tx.it('Rr'));
  await page.getByRole('button', { name: tx.next }).click();
  // The last one is RR: eight round children with a wrinkled partner are enough to say so.
  await page.getByRole('radio', { name: name('rr'), exact: true }).check();
  await page.getByRole('button', { name: tx.grow }).click();
  await page.getByRole('button', { name: tx.more }).click();
  await choose(page, 'RR');
  await expect(page.getByRole('status').filter({ hasText: tx.likely(256) })).toContainText(tx.science);
  await page.getByRole('button', { name: tx.result }).click();
  await expect(page.getByRole('heading', { name: tx.done(3, 4) })).toBeFocused();
});

test('nothing for a screen reader to trip over', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await onboard(page);
  await page.goto('/play/peas');
  expect(await violations(page)).toEqual([]);
  await page.goto('/play/peas?what=find');
  await page.getByRole('radio', { name: name('rr'), exact: true }).check();
  await page.getByRole('button', { name: tx.grow }).click();
  expect(await violations(page)).toEqual([]);
  await choose(page, 'RR');
  expect(await violations(page)).toEqual([]);
});

for (const locale of ['en', 'he', 'ar', 'ru'] as const) {
  test(`everything fits a phone (${locale})`, async ({ page }) => {
    const t = PEA_TEXTS[locale];
    await page.setViewportSize({ width: 390, height: 844 });
    await onboard(page, { locale });
    await page.goto('/play/peas?what=find');
    await page.getByRole('radio', { name: name('rr', locale), exact: true }).check();
    await page.getByRole('button', { name: t.grow }).click();
    // The conclusion can be drawn without scrolling.
    await expect(page.getByRole('button', { name: name('Rr', locale), exact: true })).toBeInViewport({ ratio: 1 });
    await choose(page, 'Rr', locale);
    await expect(page.getByRole('button', { name: t.next })).toBeInViewport({ ratio: 1 });
    for (const path of ['/play/peas', '/play/peas?what=find']) for (const width of [360, 320]) {
      await page.setViewportSize({ width, height: 640 });
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 2 })).toBeVisible();
      expect(await hasHorizontalOverflow(page)).toBe(false);
      // The square runs from left to right in every language, so in Hebrew the page itself wouldn't notice.
      const wide = page.getByTestId('square');
      if (await wide.count()) { const box = (await wide.boundingBox())!; expect(box.x).toBeGreaterThanOrEqual(24); expect(box.x + box.width).toBeLessThanOrEqual(width - 24); }
    }
  });
}

test('the games from your own lectures are one tap away, below the quick ones', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await onboard(page);
  await page.goto('/play');
  await expect(page.getByText(en.game.needNothing)).toHaveCount(1);
  await expect(page.getByRole('button', { name: en.game.fromLectures })).toHaveCount(0);
  await page.getByRole('alert').or(page.locator('main')).getByRole('button').last().click();
  await page.getByRole('button', { name: en.game.fromLectures }).click();
  await expect(page.getByRole('heading', { name: en.game.fromLectures })).toBeInViewport();
});
