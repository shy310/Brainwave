import type { Page } from '@playwright/test';
import { test, expect, onboard, hasHorizontalOverflow } from './fixtures';
import { violations } from './axe';
import { RETRY_TEXTS } from '../../src/features/learn/retryTexts';
import { STUCK_TEXTS } from '../../src/features/learn/stuckTexts';
import { en } from '../../src/i18n/en';
import { he } from '../../src/i18n/he';
import { ar } from '../../src/i18n/ar';
import { ru } from '../../src/i18n/ru';

// After a quiz: what went wrong, and another try at just those questions.
const DICTS = { en, he, ar, ru };
const q = (prompt: string, options: string[], explanation: string) => ({ kind: 'choice', prompt, options, correctIndex: 0, answer: options[0], accepted: [], check: '', hint: '', explanation });
const QUESTIONS = [
  q('Which planet is the largest?', ['Jupiter', 'Mars', 'Venus'], 'Jupiter is more than ten times as wide as Earth.'),
  q('What is $3 \\cdot 4$?', ['$12$', '$7$', '$34$'], 'Three groups of four.'),
  q('Who wrote Hamlet?', ['Shakespeare', 'Dickens', 'Austen'], 'Around the year 1600.'),
];
const SHOW = new RegExp(`^(${Object.values(RETRY_TEXTS).map((x) => x.show).join('|')})$`);
const RIGHT = ['Jupiter', '12', 'Shakespeare'];
const lecture = { id: 'mix', title: 'Mixed', source: 'text', language: 'auto', status: 'ready', duration_sec: 0, folder_id: null, segments: [{ start: 0, text: 'x' }],
  slides_text: null, notes: null, flashcards: null, created_at: '2026-11-03T10:00:00.000Z', updated_at: '', quiz: { questions: QUESTIONS } };

const open = async (page: Page, t: typeof en) => {
  await page.evaluate((l) => localStorage.setItem('bw.lectures', JSON.stringify([l])), lecture);
  await page.goto('/lectures/mix');
  await page.getByRole('radio', { name: t.lectures.tabsView.quiz }).click();
};
/** Answer the question on screen; right or wrong. */
const answer = async (page: Page, t: typeof en, right: boolean, again = false) => {
  const options = page.getByRole('radiogroup', { name: t.quiz.yourAnswer }).getByRole('radio');
  const good = options.filter({ hasText: new RegExp(RIGHT.join('|')) });
  if (right) await good.click(); else await options.filter({ hasNotText: new RegExp(RIGHT.join('|')) }).first().click();
  await page.getByRole('button', { name: t.quiz.check, exact: true }).click();
  // The first time round a wrong answer gets a second look before the right one is told.
  if (!right && !again) await page.getByRole('button', { name: SHOW }).click();
  await page.getByRole('button', { name: new RegExp(`^(${t.quiz.next}|${t.quiz.finish})`) }).click();
};

test('missed questions can be tried again until they are right, and the first score stays', async ({ page }) => {
  await onboard(page);
  await open(page, en);
  await answer(page, en, false);
  await answer(page, en, true);
  await answer(page, en, false);

  await expect(page.getByText('33%')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Quiz complete' })).toBeFocused();
  const missed = page.getByRole('region', { name: 'What went wrong' });
  await expect(missed.getByRole('listitem')).toHaveCount(2);
  // Closed at first, so the answers don't spoil the second try.
  await expect(missed.getByText('Around the year 1600.')).toBeHidden();
  await missed.getByText('Who wrote Hamlet?').click();
  await expect(missed.getByText(/Your answer: (Dickens|Austen)/)).toBeVisible();
  await expect(missed.getByText('The answer is: Shakespeare')).toBeVisible();

  // One of the two is right the second time.
  await page.getByRole('button', { name: 'Try the 2 you missed' }).click();
  await expect(page.getByText('Second try')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Question 1 of 2' })).toBeFocused();
  await expect(page.getByText('Which planet is the largest?')).toBeVisible();
  await answer(page, en, true);
  await answer(page, en, false, true);
  await expect(page.getByText('This time you got 1 of 2.')).toBeVisible();
  await expect(page.getByText('33%')).toBeVisible();
  await expect(missed.getByText('Right on the second try')).toHaveCount(1);

  await page.getByRole('button', { name: 'Try the one you missed' }).click();
  await expect(page.getByText('Question 1 of 1')).toBeVisible();
  await answer(page, en, true);
  await expect(page.getByText('You got every one of them right this time.')).toBeVisible();
  await expect(page.getByRole('button', { name: /you missed/ })).toHaveCount(0);

  // Right a minute later proves little: both stay weak spots, missed once each.
  const kept = await page.evaluate(() => Object.values(JSON.parse(localStorage.getItem('bw.mistakes') ?? '{}') as Record<string, { wrong: number; streak: number }>).map((m) => [m.wrong, m.streak]));
  expect(kept).toEqual([[1, 0], [1, 0]]);
});

test('a perfect quiz has nothing to try again', async ({ page }) => {
  await onboard(page);
  await open(page, en);
  for (let i = 0; i < 3; i++) await answer(page, en, true);
  await expect(page.getByText('100%')).toBeVisible();
  await expect(page.getByRole('button', { name: /you missed/ })).toHaveCount(0);
  await expect(page.getByRole('region', { name: 'What went wrong' })).toHaveCount(0);
});

for (const locale of ['en', 'he', 'ar', 'ru'] as const) {
  test(`the result with missed questions fits a narrow phone and reads well (${locale})`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: locale === 'he' ? 'dark' : 'light' });
    await onboard(page, { locale });
    const t = DICTS[locale] as typeof en, tr = RETRY_TEXTS[locale];
    await open(page, t);
    for (let i = 0; i < 3; i++) await answer(page, t, i === 1);
    await expect(page.getByRole('button', { name: tr.again(2) })).toBeVisible();
    await page.getByText('Who wrote Hamlet?').click();
    expect(await hasHorizontalOverflow(page)).toBe(false);
    expect(await violations(page)).toEqual([]);
  });
}

for (const locale of ['en', 'he', 'ar', 'ru'] as const) {
  test(`stuck: the hints first, then Wave helps at the question itself (${locale})`, async ({ page }) => {
    const t = DICTS[locale] as typeof en, ts = STUCK_TEXTS[locale];
    const sent: { mode: string; exercise: { question: string; hints: string[]; answer: string } }[] = [];
    await page.route('**/api/ai/tutor', (route) => {
      sent.push(route.request().postDataJSON().input);
      return route.fulfill({ headers: { 'Content-Type': 'text/event-stream' }, body: `data: ${JSON.stringify({ text: 'Think about gas giants.' })}\n\ndata: [DONE]\n\n` });
    });
    await page.setViewportSize({ width: 320, height: 640 });
    await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: locale === 'ar' ? 'dark' : 'light' });
    await onboard(page, { locale });
    const hinted = { ...lecture, quiz: { questions: [{ ...QUESTIONS[0], hint: 'It is not made of rock.' }] } };
    await page.evaluate((l) => localStorage.setItem('bw.lectures', JSON.stringify([l])), hinted);
    await page.goto('/lectures/mix');
    await page.getByRole('radio', { name: t.lectures.tabsView.quiz }).click();

    await expect(page.getByRole('button', { name: ts.ask, exact: true })).toHaveCount(0);
    await page.getByRole('button', { name: t.quiz.hint, exact: true }).click();
    await page.getByRole('button', { name: ts.ask, exact: true }).click();
    const box = page.getByRole('region', { name: ts.title });
    await box.getByRole('button', { name: ts.starters[2] }).click();
    await expect(box.getByText('Think about gas giants.')).toBeVisible();
    expect(sent[0]).toMatchObject({ mode: 'tutor', exercise: { question: 'Which planet is the largest?', hints: ['It is not made of rock.'], answer: 'Jupiter' } });
    expect(await hasHorizontalOverflow(page)).toBe(false);
    // Not half under the bar at the top, where the scrolling chat may have left it.
    await box.getByRole('button', { name: t.common.close }).evaluate((e) => e.scrollIntoView({ block: 'center' }));
    expect(await violations(page)).toEqual([]);

    // The question is still there to answer, and the chat makes room for the explanation.
    await page.getByRole('radio', { name: 'Jupiter' }).click();
    await page.getByRole('button', { name: t.quiz.check, exact: true }).click();
    await expect(page.getByText('Jupiter is more than ten times as wide as Earth.')).toBeVisible();
    await expect(box).toHaveCount(0);
  });
}
