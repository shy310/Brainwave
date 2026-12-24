import type { Page } from '@playwright/test';
import { test, expect, onboard, hasHorizontalOverflow } from './fixtures';
import { en } from '../../src/i18n/en';
import { he } from '../../src/i18n/he';
import { ar } from '../../src/i18n/ar';
import { ru } from '../../src/i18n/ru';
import { cardKey } from '../../shared/srs';
import { localDay } from '../../shared/activity';

const DICT = { en, he, ar, ru };
const DAY = 86_400_000;
const cards = [{ front: 'Capital of Peru?', back: 'Lima' }, { front: 'Solve $x^2 = 4$', back: '$x = \\pm 2$' }, { front: 'Longest river?', back: 'The Nile' }];

/** Cards first seen this many days ago and known again yesterday (`null`: forgotten yesterday). */
const store = (page: Page, seen: (number | null)[], fixed = 0) => page.evaluate(([cards, states, fixed, today]) => {
  localStorage.setItem('bw.lectures', JSON.stringify([{ id: 'geo', title: 'Rivers and capitals', source: 'text', language: 'auto', status: 'ready', duration_sec: 0, folder_id: null,
    segments: [{ start: 0, text: 'x' }], slides_text: null, notes: null, quiz: null, flashcards: { cards }, created_at: '2026-11-03T10:00:00.000Z', updated_at: '' }]));
  localStorage.setItem('bw.cardReviews', JSON.stringify(Object.fromEntries(states.map((s) => [s.key, s]))));
  localStorage.setItem('bw.studyDays', JSON.stringify([{ day: today, minutes: 12, cards: 3, quizzes: 0, lectures: 0 }]));
  localStorage.setItem('bw.mistakes', JSON.stringify(Object.fromEntries(Array.from({ length: fixed }, (_, i) => [`q${i}`, { key: `q${i}`, lectureId: 'geo', question: { kind: 'choice', prompt: `Q${i}`, options: ['a', 'b'], correctIndex: 0, answer: 'a', accepted: [], check: '', hint: '', explanation: '' }, wrong: 1, streak: 2, lastWrong: 1, resolved: true }]))));
}, [cards, seen.map((days, i) => ({ key: cardKey('geo', cards[i].front), lectureId: 'geo', box: days === null ? 0 : 3, due: Date.now() + DAY, reviews: 3, lapses: days === null ? 1 : 0, last: Date.now() - DAY, first: Date.now() - DAY * (1 + (days ?? 0)) })), fixed, localDay()] as const);

for (const locale of ['en', 'he', 'ar', 'ru'] as const) {
  test(`Home says what stuck this week, and shows the oldest card (${locale})`, async ({ page }) => {
    const t = DICT[locale], ts = t.week.stuck;
    await onboard(page, { locale });
    await store(page, [20, 35, null], 2);
    await page.goto('/');
    const stuck = page.getByRole('region', { name: ts.title });
    await expect(stuck.getByText(ts.kept(2))).toBeVisible();
    await expect(stuck.getByText(ts.fixed(2))).toBeVisible();
    await expect(stuck.getByText(ts.oldest(35))).toBeVisible();

    // The oldest card is a formula, and its answer comes when asked.
    const card = stuck.getByRole('button', { expanded: false });
    await expect(card.locator('.katex')).toHaveCount(1);
    await card.focus();
    await page.keyboard.press('Enter');
    await expect(stuck.getByRole('button', { expanded: true }).locator('.katex')).toHaveCount(2);
    expect(await hasHorizontalOverflow(page)).toBe(false);

    await stuck.getByRole('link', { name: ts.look('Rivers and capitals') }).click();
    await expect(page).toHaveURL(/\/lectures\/geo/);
  });
}

test('in the first days nothing is claimed: only what is new, and nothing at all without cards', async ({ page }) => {
  await onboard(page);
  await store(page, [0, 1]);
  await page.goto('/');
  const stuck = page.getByRole('region', { name: en.week.stuck.title });
  await expect(stuck.getByText(en.week.stuck.fresh(2))).toBeVisible();
  await expect(stuck.getByRole('button')).toHaveCount(0);
  await store(page, []);
  await page.reload();
  await expect(page.getByRole('heading', { name: en.week.title })).toBeVisible();
  await expect(stuck).toHaveCount(0);
});
