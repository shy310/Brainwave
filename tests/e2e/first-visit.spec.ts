import { test, expect, onboard, hasHorizontalOverflow } from './fixtures';
import { EXAMPLE_LECTURES } from '../../shared/examples/lecture';
import { en } from '../../src/i18n/en';
import { he } from '../../src/i18n/he';
import { ar } from '../../src/i18n/ar';
import { ru } from '../../src/i18n/ru';

const DICT = { en, he, ar, ru };

test('onboarding says what is missing instead of a button that does nothing', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.goto('/signin');
  await page.getByRole('button', { name: /Try BrainWave/ }).click();
  await page.getByRole('button', { name: en.onboarding.finish }).click();
  const name = page.getByRole('textbox');
  await expect(page.getByText(en.onboarding.nameMissing)).toBeVisible();
  await expect(name).toBeFocused();
  await name.fill('Maya');
  await expect(page.getByText(en.onboarding.nameMissing)).toBeHidden();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/$/);
});

for (const locale of ['en', 'he', 'ar', 'ru'] as const) {
  test(`a new student opens the example lecture from Home, without any AI (${locale})`, async ({ page }) => {
    const t = DICT[locale];
    const example = EXAMPLE_LECTURES[locale];
    const ai: string[] = [];
    await page.route('**/api/ai/**', (r) => { ai.push(r.request().url()); return r.abort(); });
    await page.setViewportSize({ width: 360, height: 740 });
    await onboard(page, { locale });
    const start = page.getByRole('region', { name: t.lectures.example.title });
    await start.getByRole('button', { name: t.lectures.example.add }).click();
    await expect(page).toHaveURL(/\/lectures\/[0-9a-f-]+$/);
    await expect(page.getByText(example.notes.summary)).toBeVisible();
    expect(await hasHorizontalOverflow(page)).toBe(false);
    expect(ai).toEqual([]);

    // It isn't something they studied, and Home goes back to normal.
    await page.goto('/');
    await expect(page.getByRole('region', { name: t.home.recent }).getByRole('link', { name: new RegExp(example.title) })).toBeVisible();
    await expect(start).toBeHidden();
    await expect(page.getByText(t.week.noStreak).first()).toBeVisible();
  });
}

test('Review, Games and Search each work with the example lecture, and it is added only once', async ({ page }) => {
  await onboard(page);
  const add = page.getByRole('button', { name: en.lectures.example.add });
  const cards = EXAMPLE_LECTURES.en.flashcards.cards;

  await page.goto('/lectures/review');
  await add.click();
  await expect(page.getByText(cards[0].front)).toBeVisible();

  // Another tab that still shows the empty page: no second copy.
  const lectures = await page.evaluate(() => localStorage.getItem('bw.lectures')!);
  await page.evaluate(() => localStorage.removeItem('bw.lectures'));
  await page.goto('/play');
  await expect(add).toBeVisible();
  await page.evaluate((l) => localStorage.setItem('bw.lectures', l), lectures);
  await add.click();
  await expect(page.getByRole('radio', { name: new RegExp(en.game.allLectures) })).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('bw.lectures')!).length)).toBe(1);

  await page.evaluate(() => localStorage.removeItem('bw.lectures'));
  await page.goto('/search');
  await add.click();
  await expect(add).toBeHidden();
  await page.getByRole('searchbox').or(page.getByRole('textbox')).first().fill('Ebbinghaus');
  await expect(page.locator('mark').first()).toBeVisible();
});

test('the example lecture that could not be saved says so', async ({ page }) => {
  await onboard(page);
  await page.route(/assets\/lecture-.*\.js/, (r) => r.abort());
  await page.goto('/lectures');
  await page.getByRole('button', { name: en.lectures.example.add }).click();
  await expect(page.getByRole('alert')).toBeVisible();
  await expect(page.getByRole('button', { name: en.lectures.example.add })).toBeEnabled();
});
