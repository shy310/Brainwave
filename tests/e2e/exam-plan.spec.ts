import type { Page } from '@playwright/test';
import { test, expect, onboard, hasHorizontalOverflow } from './fixtures';
import { en } from '../../src/i18n/en';
import { he } from '../../src/i18n/he';
import { ar } from '../../src/i18n/ar';
import { ru } from '../../src/i18n/ru';
import { cardKey } from '../../shared/srs';
import { addDays } from '../../shared/exam';
import { localDay } from '../../shared/activity';

const DICT = { en, he, ar, ru };
const TITLES = ['Forces', 'Energy', 'Waves', 'Light', 'Heat'];
const today = localDay();
const store = (page: Page, days: number, learned?: Record<string, string>) => page.evaluate(([titles, date, done, key, yesterday]) => {
  localStorage.setItem('bw.lectures', JSON.stringify(titles.map((title, i) => ({ id: `l${i}`, title, source: 'text', language: 'auto', status: 'ready', duration_sec: 0, folder_id: null,
    segments: [{ start: 0, text: 'x' }], slides_text: null, notes: null, quiz: null, flashcards: { cards: [{ front: `Q ${title}`, back: `A ${title}` }] }, created_at: `2026-11-0${9 - i}T10:00:00.000Z`, updated_at: '' }))));
  localStorage.setItem('bw.exams', JSON.stringify([{ id: 'e1', title: 'Physics final', date, folderId: null, lectureIds: [], bestScore: null, attempts: 0, learned: done }]));
  // The last lecture's only card was reviewed yesterday, without any tick.
  localStorage.setItem('bw.cardReviews', JSON.stringify({ [key]: { key, lectureId: 'l4', box: 1, due: 0, reviews: 1, lapses: 0, last: yesterday, first: yesterday } }));
}, [TITLES, addDays(today, days), learned, cardKey('l4', 'Q Heat'), Date.now() - 86_400_000] as const);

for (const locale of ['en', 'he', 'ar', 'ru'] as const) {
  test(`the plan goes on where the student stopped (${locale})`, async ({ page }) => {
    const t = DICT[locale].exams;
    await onboard(page, { locale });
    await store(page, 4);
    await page.goto('/exams/e1');
    const plan = page.getByRole('region', { name: t.plan });
    const days = plan.getByRole('listitem');

    // Heat was reviewed yesterday, so four lectures are left for two days.
    await expect(plan.getByText(t.progress(1, 5))).toBeVisible();
    await expect(days.first().getByRole('checkbox')).toHaveCount(2);
    await expect(plan.getByText(t.learn('Heat'), { exact: true })).toHaveCount(0);

    // Home names the first one.
    await page.goto('/');
    await expect(page.getByRole('region', { name: DICT[locale].home.plan }).getByRole('link', { name: /Physics final/ })).toContainText(t.learn('Forces'));
    await page.goBack();

    // Ticking with the keyboard: the rest of today stays as it was, and the focus too.
    const forces = days.first().getByRole('checkbox', { name: t.tick('Forces') });
    await forces.focus();
    await page.keyboard.press('Space');
    await expect(forces).toBeChecked();
    await expect(forces).toBeFocused();
    await expect(days.first().getByRole('checkbox')).toHaveCount(2);
    await expect(plan.getByText(t.todayDone)).toHaveCount(0);
    await days.first().getByRole('checkbox', { name: t.tick('Energy') }).click();
    await expect(plan.getByText(t.todayDone)).toBeVisible();
    expect(await hasHorizontalOverflow(page)).toBe(false);

    // It's still there after a reload, and the calendar doesn't ask for it again.
    await page.reload();
    await expect(plan.getByText(t.progress(3, 5))).toBeVisible();
    await expect(forces).toBeChecked();
    await page.goto('/calendar');
    await expect(page.getByText(DICT[locale].calendar.review).first()).toBeHidden();
    await expect(page.getByText(/Forces/)).toHaveCount(0);

    // Home names what's next once there is something: today is done, so it points to the plan.
    await page.goto('/');
    await expect(page.getByRole('region', { name: DICT[locale].home.plan }).getByRole('link', { name: /Physics final/ })).toContainText(t.plan);

    // "Heat" counted by itself; the student can say no.
    await page.goto('/exams/e1');
    await plan.getByRole('button', { name: t.progress(3, 5) }).click();
    await plan.getByRole('checkbox', { name: t.tick('Heat') }).click();
    await expect(plan.getByText(t.progress(2, 5))).toBeVisible();
  });
}

test('too much for the days left is said, and when everything is done it is time to practise', async ({ page }) => {
  await onboard(page);
  await store(page, 1);
  await page.goto('/exams/e1');
  await expect(page.getByText(en.exams.tight)).toBeVisible();
  await store(page, 6, Object.fromEntries(TITLES.map((_, i) => [`l${i}`, addDays(today, -1)])));
  await page.reload();
  const first = page.getByRole('region', { name: en.exams.plan }).getByRole('listitem').first();
  await expect(first.getByText(en.exams.practice)).toBeVisible();
  await expect(first.getByRole('checkbox')).toHaveCount(0);
});
