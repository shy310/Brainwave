import type { Page } from '@playwright/test';
import { expect, onboard, test } from './fixtures';

const stageOf = (page: Page) => page.getByTestId('stage');
const open = async (page: Page, locale?: 'he') => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await onboard(page, locale && { hebrew: true });
  await page.goto('/videos/example-seasons');
  await stageOf(page).waitFor();
  await page.locator('summary').last().click();
};
const line = (page: Page, text: string) => page.locator('details p button').filter({ hasText: text }).first();

test('the seasons: the Earth goes on, and the picture beside the question keeps the answer to itself', async ({ page }) => {
  await open(page);
  await line(page, 'the north leans towards the Sun').click();
  await expect(stageOf(page).getByTestId('sky-name')).toHaveText('Summer in the north, winter in the south');
  await line(page, 'And in December').click();
  await expect(stageOf(page).getByTestId('sky-name')).toHaveAttribute('data-stop', 'december');
  await line(page, 'what’s the season in Australia').click();
  await expect(stageOf(page).getByTestId('question-picture')).toBeVisible();
  await expect(stageOf(page).getByText('summer in the south')).toHaveCount(0);
  await stageOf(page).getByRole('button', { name: 'Winter too' }).click();
  await expect(stageOf(page).getByText('where does the south lean?')).toBeVisible();
  await stageOf(page).getByRole('button', { name: 'Summer', exact: true }).click();
  await expect(stageOf(page).getByText('Christmas on the beach')).toBeVisible();
});

for (const [width, locale] of [[320, undefined], [390, 'he'], [1280, undefined]] as const) test(`bars are as long as their numbers say, however long the unit is (${width}px)`, async ({ page }) => {
  await page.setViewportSize({ width, height: 844 });
  await open(page, locale);
  const [text, ratio] = locale ? ['ביום הקצר ביותר', 10 / 14] as const : ['The shortest one in December', 9 / 15] as const;
  await line(page, text).click();
  const bars = stageOf(page).getByTestId('bar');
  await expect(bars).toHaveCount(2);
  const widths = async () => Promise.all([0, 1].map(async (i) => (await bars.nth(i).boundingBox())!.width));
  await expect.poll(async () => { const [a, b] = await widths(); return Math.round((b / a) * 100); }).toBe(Math.round(ratio * 100));
  expect((await widths())[0]).toBeGreaterThan(80);
});
