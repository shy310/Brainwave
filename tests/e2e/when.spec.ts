import type { Page } from '@playwright/test';
import { WHEN_LEVELS, placeOf, type EventId } from '../../shared/timeline';
import { WHEN_TEXTS } from '../../src/features/game/whenTexts';
import { en } from '../../src/i18n/en';
import { he } from '../../src/i18n/he';
import { ar } from '../../src/i18n/ar';
import { ru } from '../../src/i18n/ru';
import { violations } from './axe';
import { expect, hasHorizontalOverflow, onboard, test } from './fixtures';

const DICTS = { en, he, ar, ru };
const card = async (page: Page) => (await page.getByTestId('card').getAttribute('data-event')) as EventId;
/** The place the card belongs in, given what has been laid down. */
const placeNow = async (page: Page, line: EventId[]) => { const id = await card(page), at = placeOf(line, id); return { id, at }; };
const lineFrom = async (page: Page, locale: 'en' | 'he' | 'ar' | 'ru'): Promise<EventId[]> => {
  const all = Object.entries(WHEN_TEXTS[locale].events) as [EventId, readonly [string, string]][];
  const rows = await page.getByRole('list', { name: WHEN_TEXTS[locale].line }).getByRole('listitem').locator('p').allInnerTexts();
  return rows.flatMap((r) => all.filter(([, [n]]) => r.includes(n)).map(([id]) => id));
};

test('Which came first: place events, a wrong one moves to its place and comes back', async ({ page }) => {
  const tx = WHEN_TEXTS.en;
  await onboard(page);
  await page.goto('/play');
  await page.getByRole('link', { name: new RegExp(en.game.when.name.replace('?', '\\?')) }).click();
  let missed = '' as EventId;
  for (let i = 0; i < 8; i++) {
    await expect(page.getByText(tx.step(i + 1, 8))).toBeVisible();
    const line = await lineFrom(page, 'en');
    expect(line).toHaveLength(i + 1);
    const { id, at } = await placeNow(page, line), slots = page.locator('[data-slot]');
    await expect(slots).toHaveCount(i + 2);
    // The answer isn't told before.
    await expect(page.getByText(tx.events[id][1])).toHaveCount(0);
    if (!i) missed = id;
    await slots.nth(i ? at : at ? 0 : 1).click();
    await expect(page.getByTestId('card').getByRole('status')).toContainText(i ? tx.right : at ? tx.later : tx.earlier);
    await expect(page.getByTestId('card').getByRole('status')).toContainText(tx.events[id][1]);
    // It lies in its place now, and is in sight.
    expect(await lineFrom(page, 'en')).toEqual([...line.slice(0, at), id, ...line.slice(at)]);
    await expect(page.locator('[data-new]')).toBeInViewport();
    const on = page.getByRole('button', { name: i < 7 ? tx.next : tx.finish });
    await expect(on).toBeFocused();
    await expect(on).toBeInViewport();
    await on.click();
  }
  await expect(page.getByRole('heading', { name: tx.over(7, 8) })).toBeFocused();
  await expect(page.getByRole('list', { name: tx.line }).getByRole('listitem')).toHaveCount(9);
  await expect(page.getByText(tx.events[missed][1])).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('bw.when')!).missed)).toEqual([missed]);

  await page.getByRole('button', { name: tx.more }).click();
  await expect(page.getByText(tx.step(1, 8))).toBeVisible();
  const again = [...await lineFrom(page, 'en')];
  for (let i = 0; i < 8; i++) {
    const { id, at } = await placeNow(page, await lineFrom(page, 'en'));
    again.push(id);
    await page.locator('[data-slot]').nth(at).click();
    await page.keyboard.press('Enter'); // the button to go on has the focus
  }
  expect(again).toContain(missed);
  await expect(page.getByText(tx.allRight)).toBeVisible();
});

test('the level stays, and a screen reader hears between what a place lies', async ({ page }) => {
  await onboard(page);
  await page.goto('/play/when');
  await page.getByRole('radio', { name: en.game.numbers.levels.hard }).click();
  const [first] = await lineFrom(page, 'en'), name = WHEN_TEXTS.en.events[first][0];
  await expect(page.getByRole('button', { name: `Before “${name}”` })).toBeVisible();
  await expect(page.getByRole('button', { name: `After “${name}”` })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('radio', { name: en.game.numbers.levels.hard })).toBeChecked();
  expect(WHEN_LEVELS).toHaveLength(3);
});

for (const locale of ['en', 'he', 'ar', 'ru'] as const) {
  test(`the timeline fits a narrow phone and reads well (${locale})`, async ({ page }) => {
    const tx = WHEN_TEXTS[locale];
    await page.setViewportSize({ width: 320, height: 640 });
    await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: locale === 'he' || locale === 'ru' ? 'dark' : 'light' });
    await onboard(page, { locale });
    await page.goto('/play/when');
    await expect(page.getByRole('heading', { level: 1, name: DICTS[locale].game.when.name })).toBeVisible();
    for (let i = 0; i < 8; i++) {
      const { at } = await placeNow(page, await lineFrom(page, locale));
      await page.locator('[data-slot]').nth(i % 3 === 1 ? (at ? 0 : 1) : at).click();
      await expect(page.locator('[data-new]')).toBeInViewport();
      expect(await hasHorizontalOverflow(page)).toBe(false);
      if (i === 1) expect(await violations(page)).toEqual([]);
      await page.getByRole('button', { name: i < 7 ? tx.next : tx.finish }).click();
    }
    await expect(page.getByRole('heading', { name: tx.over(5, 8) })).toBeVisible();
    expect(await hasHorizontalOverflow(page)).toBe(false);
    expect(await violations(page)).toEqual([]);
  });
}
