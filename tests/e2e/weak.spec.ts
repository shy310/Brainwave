import type { Page } from '@playwright/test';
import { test, expect, hasHorizontalOverflow, onboard } from './fixtures';
import { violations } from './axe';
import { en } from '../../src/i18n/en';
import { WEAK_TEXTS } from '../../src/features/weak/weakTexts';
import { RETRY_TEXTS } from '../../src/features/learn/retryTexts';
import { he } from '../../src/i18n/he';
import { cardKey } from '../../shared/srs';
import { LOCALES } from '../../shared/locales';

const q = (prompt: string, options: string[]) => ({ kind: 'choice', prompt, options, correctIndex: 0, answer: options[0], accepted: [], check: '', hint: '', explanation: 'Because.' });
const ANSWERS: Record<string, string> = { 'What is a derivative?': 'A rate of change', 'What is an integral?': 'An area', 'Capital of France?': 'Paris' };
const CARDS = [['Capital of France?', 'Paris'], ['Capital of Japan?', 'Tokyo'], ['Capital of Italy?', 'Rome'], ['Capital of Peru?', 'Lima']];
const lecture = { id: 'calc', title: 'Calculus', source: 'text', language: 'auto', status: 'ready', duration_sec: 0, folder_id: null,
  segments: [{ start: 0, text: 'x' }], slides_text: null, notes: null, created_at: '2026-11-03T10:00:00.000Z', updated_at: '',
  quiz: { questions: [q('What is a derivative?', ['A rate of change', 'A number', 'A graph']), q('What is an integral?', ['An area', 'A slope', 'A limit'])] },
  flashcards: { cards: CARDS.map(([front, back]) => ({ front, back })) } };

/** Answer the question on screen; right or wrong. */
const answer = async (page: Page, t: typeof en, right: boolean) => {
  const text = await page.locator('main').innerText();
  const prompt = Object.keys(ANSWERS).find((p) => text.includes(p))!;
  const options = page.getByRole('radiogroup', { name: t.quiz.yourAnswer }).getByRole('radio');
  if (right) await options.filter({ hasText: ANSWERS[prompt] }).click();
  else await options.filter({ hasNotText: ANSWERS[prompt] }).last().click();
  await page.getByRole('button', { name: t.quiz.check }).click();
  if (!right) await page.getByRole('button', { name: RETRY_TEXTS[t === he ? 'he' : 'en'].show }).click();
  await page.getByRole('button', { name: new RegExp(`^(${t.quiz.next}|${t.quiz.finish})`) }).click();
};

for (const lang of ['en', 'he'] as const) {
  const t = lang === 'he' ? he : en;
  const tw = t.weak, tx = WEAK_TEXTS[lang];

  test(`weak spots: missed questions and forgotten cards, practised until they stick (${lang})`, async ({ page }) => {
    await onboard(page, { hebrew: lang === 'he' });
    // One flashcard forgotten before (box 0, one lapse).
    const key = cardKey('calc', 'Capital of France?');
    await page.evaluate(([l, k]) => {
      localStorage.setItem('bw.lectures', JSON.stringify([l]));
      localStorage.setItem('bw.cardReviews', JSON.stringify({ [k as string]: { key: k, lectureId: 'calc', box: 0, due: 0, reviews: 2, lapses: 1, last: 0, first: 0 } }));
    }, [lecture, key] as const);

    // Miss one question in the lecture's quiz.
    await page.goto('/lectures/calc');
    await page.getByRole('radio', { name: t.lectures.tabsView.quiz }).click();
    const first = (await page.locator('main').innerText()).includes('What is a derivative?');
    await answer(page, t, !first); // wrong on the derivative question
    await answer(page, t, first);

    // Home and the page both show what to practise.
    await page.goto('/');
    await expect(page.getByRole('link', { name: new RegExp(tw.home) })).toContainText(tw.count(2));
    await page.getByRole('link', { name: new RegExp(tw.home) }).click();
    await expect(page.getByRole('heading', { level: 1, name: tw.title })).toBeVisible();
    await expect(page.getByText(tw.missed(1))).toBeVisible();
    await expect(page.getByText(tw.cards(1))).toBeVisible();

    // What went wrong can be looked up: what I said, what is right, and why.
    const row = page.getByTestId('got-away').filter({ hasText: 'What is a derivative?' });
    await row.locator('summary').click();
    await expect(row.getByText(/A number|A graph/)).toBeVisible();
    await expect(row.getByText('A rate of change')).toBeVisible();
    await expect(row.getByText('Because.')).toBeVisible();

    // Right once isn't enough: both rest now, and nobody is sent to practise them again today.
    const round = async () => {
      await page.getByRole('button', { name: tw.start }).click();
      await answer(page, t, true);
      await answer(page, t, true);
      await expect(page.getByText('100%')).toBeVisible();
      await page.getByRole('button', { name: tw.again }).click();
    };
    await round();
    await expect(page.getByText(tx.enough)).toBeVisible();
    await expect(page.getByRole('button', { name: tw.start })).toHaveCount(0);
    await expect(page.getByTestId('got-away')).toHaveCount(2);
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByRole('link', { name: new RegExp(tw.home) })).toHaveCount(0);

    // Two days later they are asked once more, and then they are off the list.
    await page.clock.setFixedTime(Date.now() + 2 * 86_400_000);
    await page.goto('/practice');
    await expect(page.getByText(tw.count(2))).toBeVisible();
    await round();
    await expect(page.getByText(tw.empty)).toBeVisible();
    await expect(page.getByText(tx.fixed(1))).toBeVisible();
  });
}

/** Ten missed questions, two of them resting. */
// Right at noon today: the rest is shorter than two whole days, so an answer in the small hours comes back tomorrow already.
const many = () => Array.from({ length: 10 }, (_, i) => {
  const question = { ...q(`Question number ${i + 1} about a rather long subject that needs more than one line?`, ['Right', 'Wrong', 'Other']) };
  return { key: `k${i}`, lectureId: i ? null : 'calc', question, wrong: 1 + (i % 3), streak: i > 7 ? 1 : 0, lastWrong: 1000 - i, resolved: false, picked: 'Wrong', ...(i > 7 && { rightAt: new Date().setHours(12, 0, 0, 0) }) };
});
test('the list: the first eight, a question can be taken off and put back', async ({ page }) => {
  await onboard(page);
  await page.evaluate(([l, m]) => { localStorage.setItem('bw.lectures', JSON.stringify([l])); localStorage.setItem('bw.mistakes', JSON.stringify(Object.fromEntries((m as { key: string }[]).map((x) => [x.key, x])))); }, [lecture, many()] as const);
  await page.goto('/practice');
  const tx = WEAK_TEXTS.en, rows = page.getByTestId('got-away');
  await expect(rows).toHaveCount(8);
  await page.getByRole('button', { name: tx.all(10) }).click();
  await expect(rows).toHaveCount(10);
  await expect(rows.last()).toContainText('Comes back in 2 days');
  const one = rows.filter({ hasText: 'Question number 1 about' });
  await one.locator('summary').click();
  await expect(one.getByRole('link', { name: /Calculus/ })).toHaveAttribute('href', '/lectures/calc');
  await one.getByRole('button', { name: tx.off }).click();
  await expect(rows).toHaveCount(9);
  await expect(page.getByText(en.weak.count(7))).toBeVisible();
  // The keyboard goes on where the row was.
  await expect(page.getByRole('button', { name: tx.undo })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(rows).toHaveCount(10);
  await expect(page.getByRole('heading', { name: tx.list })).toBeFocused();
});

for (const locale of ['en', 'he', 'ar', 'ru'] as const) test(`the list fits a small phone (${locale})`, async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 320, height: 640 });
  await onboard(page, { locale });
  await page.evaluate(([l, m]) => { localStorage.setItem('bw.lectures', JSON.stringify([l])); localStorage.setItem('bw.mistakes', JSON.stringify(Object.fromEntries((m as { key: string }[]).map((x) => [x.key, x])))); }, [lecture, many()] as const);
  await page.goto('/practice');
  const row = page.getByTestId('got-away').first();
  await row.locator('summary').click();
  await expect(row.getByRole('button', { name: WEAK_TEXTS[locale].off })).toBeVisible();
  expect(await hasHorizontalOverflow(page)).toBe(false);
  await page.evaluate(() => scrollTo(0, 0));
  expect(await violations(page)).toEqual([]);
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/wk-${locale}.png`, fullPage: true });
});

const solved = (n: number) => Array.from({ length: n }, (_, i) => ({
  key: `s${i}`, lectureId: 'calc', question: q(`Solved question ${i + 1}: what is the derivative of $x^2$?`, ['$2x$', '$x$', '$x^3$']), wrong: 2, streak: 2, resolved: true,
  lastWrong: new Date(new Date().getFullYear() - 1, 9, 3 + i, 12).getTime(), rightAt: Date.now() - i * 864e5, ...(i !== 1 && { picked: '$x^3$' }),
}));
for (const locale of LOCALES) for (const width of [320, 1280]) test(`then and now: what was said once, and what is known today (${locale}, ${width}px)`, async ({ page }) => {
  await page.setViewportSize({ width, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: width === 320 ? 'light' : 'dark' });
  if (width > 320) await page.addInitScript(() => localStorage.setItem('bw.theme', 'dark'));
  await onboard(page, { locale } as never);
  await page.evaluate(([l, m]) => { localStorage.setItem('bw.lectures', JSON.stringify([l])); localStorage.setItem('bw.mistakes', JSON.stringify(Object.fromEntries((m as { key: string }[]).map((x) => [x.key, x])))); }, [lecture, solved(5)] as const);
  await page.goto('/practice');
  const tx = WEAK_TEXTS[locale], rows = page.getByTestId('then-now');
  await expect(rows).toHaveCount(3);
  await expect(page.getByText(tx.fixed(5))).toBeVisible();
  await expect(rows.first()).toContainText('Solved question 1');
  await expect(rows.first()).toContainText(String(new Date().getFullYear() - 1));
  await expect(rows.first()).toContainText(tx.now);
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/t-${locale}-${width}.png`, fullPage: true });
  expect(await violations(page)).toEqual([]);
  expect(await hasHorizontalOverflow(page)).toBe(false);
  await page.getByRole('button', { name: tx.all(5) }).click();
  await expect(rows).toHaveCount(5);
  await expect(page.getByRole('heading', { name: tx.then })).toBeFocused();
});
