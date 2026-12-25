import type { Page } from '@playwright/test';
import { test, expect, onboard, hasHorizontalOverflow } from './fixtures';
import { LESSON_EXAMPLES, fullLesson } from '../../shared/examples/lessons';
import { en } from '../../src/i18n/en';
import { he } from '../../src/i18n/he';
import { ar } from '../../src/i18n/ar';
import { ru } from '../../src/i18n/ru';

const lectures = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('bw.lectures') ?? '[]') as { id: string; title: string; flashcards?: { cards: { front: string }[] } }[]);
const cards = (page: Page) => page.locator('#keep-cards');

test('the cards of a lesson are tried from memory, kept once, and come back in Review', async ({ page }) => {
  await onboard(page);
  await page.goto('/videos/example');
  const box = cards(page), q = 'On a distance–time graph, what is the difference between height and steepness?';
  // The question is there; the answer waits.
  await expect(box.getByText('Steepness is how fast it is going.')).toBeHidden();
  await box.getByRole('button', { name: q }).click();
  await expect(box.getByText('Steepness is how fast it is going.')).toBeVisible();
  await expect(box.getByRole('button', { name: q })).toHaveAttribute('aria-expanded', 'true');

  await box.getByRole('button', { name: en.keep.save }).click();
  await expect(box.getByRole('status')).toContainText(en.keep.savedNew);
  // Again, after a refresh: the first one is found, not a second one made.
  await page.reload();
  await cards(page).getByRole('button', { name: en.keep.save }).click();
  await expect(cards(page).getByRole('status')).toBeVisible();
  expect((await lectures(page)).map((l) => l.title)).toEqual(['What does a speedometer measure?']);

  await cards(page).getByRole('link', { name: en.keep.openNotes }).click();
  await expect(page.getByRole('heading', { name: 'What does a speedometer measure?' }).first()).toBeVisible();
  await expect(page.getByText('That number is the steepness of the curve at that point.').first()).toBeVisible();
  await expect(page.getByText('At 3 s: 6 m/s').first()).toBeVisible();
  await page.goto('/lectures/review');
  await expect(page.getByText('What does a speedometer measure?').first()).toBeVisible();
});

test('made from a lecture, the cards join that lecture', async ({ page }) => {
  await onboard(page);
  await page.goto('/lectures');
  await page.getByRole('button', { name: en.lectures.example.add }).first().click();
  await expect(page).toHaveURL(/lectures\/[0-9a-f-]{20,}/);
  const [before] = await lectures(page);
  await page.evaluate(([id, script]) => localStorage.setItem('bw.media', JSON.stringify([{ id: 'm1', kind: 'video', title: 'V', origin: { type: 'lecture', ref: id, label: 'L' }, locale: 'en', script, created_at: new Date().toISOString() }])),
    [before.id, fullLesson(LESSON_EXAMPLES.en)] as const);
  await page.goto('/videos/m1');
  await cards(page).getByRole('button', { name: en.keep.save }).click();
  await expect(cards(page).getByRole('status')).toContainText(before.title);
  const after = await lectures(page);
  expect(after).toHaveLength(1);
  expect(after[0].flashcards!.cards).toHaveLength(before.flashcards!.cards.length + LESSON_EXAMPLES.en.cards!.length);
});

test('at the end of an episode one button leads to the cards', async ({ page }) => {
  await onboard(page);
  await page.goto('/podcasts/example');
  await page.getByLabel('Speed').selectOption('2');
  await page.getByRole('button', { name: 'Play from here: I closed the page first.' }).click();
  await page.getByRole('button', { name: en.keep.atEnd }).click({ timeout: 10_000 });
  await expect(cards(page).getByRole('button').first()).toBeFocused();
  await expect(cards(page).getByRole('heading', { name: en.keep.title })).toBeInViewport();
});

test('a lesson from before there were cards has none, and no empty box', async ({ page }) => {
  await onboard(page);
  const { cards: _none, ...old } = fullLesson(LESSON_EXAMPLES.en);
  await page.evaluate((script) => localStorage.setItem('bw.media', JSON.stringify([{ id: 'm1', kind: 'video', title: 'Old one', origin: { type: 'prompt', label: 'L' }, locale: 'en', script, created_at: new Date().toISOString() }])), old);
  await page.goto('/videos/m1');
  await expect(page.getByRole('heading', { level: 1, name: 'Old one' })).toBeVisible();
  await expect(cards(page)).toHaveCount(0);
});

for (const [locale, t] of Object.entries({ en, he, ar, ru })) {
  for (const path of ['/videos/example', '/podcasts/example']) {
    test(`${path}: the cards fit a small phone and can be kept (${locale})`, async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 640 });
      await onboard(page, { locale: locale as 'en' });
      await page.goto(path);
      const box = cards(page);
      for (const b of await box.locator('li button').all()) await b.click();
      expect(await hasHorizontalOverflow(page)).toBe(false);
      await box.getByRole('button', { name: t.keep.save }).click();
      await expect(box.getByRole('status')).toContainText(t.keep.savedNew);
    });
  }
}
