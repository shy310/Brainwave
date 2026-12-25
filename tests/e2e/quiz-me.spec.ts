import type { Page } from '@playwright/test';
import { expect, hasHorizontalOverflow, test } from './fixtures';
import { violations } from './axe';
import { QUIZ_ME_TEXTS } from '../../src/features/lectures/quizMeTexts';
import { student } from '../../scripts/walk/students';
import { cardKey } from '../../shared/srs';

type L = keyof typeof QUIZ_ME_TEXTS;
const cards = [
  { front: 'Why do cells divide instead of only growing bigger?', back: 'Their surface grows more slowly than their inside, so a big cell can’t take in enough food.' },
  { front: 'What is $7 \\cdot 8$?', back: '$56$' },
  { front: 'What is the largest planet?', back: 'Jupiter' },
];
const open = async (page: Page, locale: L, path: string) => {
  await page.addInitScript(([data, cards]) => {
    for (const [k, v] of Object.entries(data)) if (localStorage.getItem(k) === null) localStorage.setItem(k, v);
    localStorage.setItem('bw.lectures', JSON.stringify([{ id: 'deck', title: 'Mixed', source: 'text', language: 'auto', status: 'ready', duration_sec: 0, folder_id: null, segments: [{ start: 0, text: 'x' }],
      slides_text: null, notes: null, quiz: null, flashcards: { cards }, created_at: '2026-11-03T10:00:00.000Z', updated_at: '' }]));
  }, [{ ...student(locale, locale === 'ru' ? 'dark' : 'light'), 'bw.cardReviews': '{}' }, cards] as const);
  await page.goto(path);
};
/** The answer keys ignore a double tap for half a second. */
const press = async (page: Page, name: string) => { await page.waitForTimeout(550); await page.getByRole('dialog').getByRole('button', { name, exact: true }).click(); };
const boxes = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('bw.cardReviews') ?? '{}') as Record<string, { box: number; lapses: number }>);

const SIZES: Record<L, [number, number]> = { en: [390, 844], he: [320, 640], ar: [390, 664], ru: [1280, 720] };
for (const locale of ['en', 'he', 'ar', 'ru'] as const) {
  test(`somebody else asks, and the answers count (${locale})`, async ({ page }) => {
    const tx = QUIZ_ME_TEXTS[locale], [width, height] = SIZES[locale];
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width, height });
    await open(page, locale, '/lectures/review');
    await page.getByRole('button', { name: tx.title }).click();
    const d = page.getByRole('dialog', { name: tx.title });
    // First it is handed over: nobody sees a question yet.
    await expect(d.getByText(tx.hand)).toBeVisible();
    await expect(d.getByText(/divide|planet|\d+ ?\?/)).toHaveCount(0);
    expect(await violations(page)).toEqual([]);
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/quiz-${locale}-1.png` });
    await d.getByRole('button', { name: tx.start }).click();

    const right = () => press(page, tx.right);
    let long = false, asked = 0;
    for (; asked < 3; asked++) {
      // The asker sees question and answer together.
      const text = await d.innerText();
      const card = cards.find((c) => text.includes(c.front.slice(0, 7) === 'What is' ? c.back.replace(/\$/g, '') : c.front))!;
      if (card !== cards[0]) { await expect(d.getByRole('button', { name: tx.hint })).toHaveCount(card === cards[1] ? 0 : 1); await right(); await expect(d.getByRole('button', { name: tx.start })).toHaveCount(0); continue; }
      long = true;
      await d.getByRole('button', { name: tx.hint }).click();
      await expect(d.getByText(`${tx.hintIs} Their surface grows…`)).toBeVisible();
      if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/quiz-${locale}-2.png` });
      await press(page, tx.notYet);
      await expect(d.getByText(tx.tell)).toBeVisible();
      expect(await violations(page)).toEqual([]);
      if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/quiz-${locale}-3.png` });
      await press(page, tx.next);
    }
    expect(long).toBe(true);
    // The missed one comes round again, then it is over.
    await expect(d.getByText(cards[0].front)).toBeVisible();
    await right();
    await expect(d.getByText(tx.result(2, 3))).toBeVisible();
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/quiz-${locale}-4.png` });
    const saved = await boxes(page);
    expect(saved[cardKey('deck', cards[2].front)].box).toBeGreaterThan(0);
    expect(Object.keys(saved)).toHaveLength(3);
    await d.getByRole('button', { name: tx.back }).click();
    await expect(d).toHaveCount(0);
    expect(await hasHorizontalOverflow(page)).toBe(false);
  });
}

test('in a lecture’s own deck, with the keyboard, and closed half way', async ({ page }) => {
  const tx = QUIZ_ME_TEXTS.en;
  await open(page, 'en', '/lectures/deck');
  await page.getByRole('radio', { name: 'Cards', exact: true }).click();
  await page.getByRole('button', { name: tx.title }).click();
  const d = page.getByRole('dialog', { name: tx.title });
  await expect(d.getByRole('button', { name: tx.start })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(d.getByRole('region')).toBeFocused();
  await expect(d.getByText(cards[0].front)).toBeVisible();
  // A double tap doesn't answer two questions.
  await page.waitForTimeout(550);
  await d.getByRole('button', { name: tx.right }).dblclick();
  await expect(d.getByText('What is', { exact: false }).first()).toBeVisible();
  await expect(d.getByText('56').first()).toBeAttached();
  await page.keyboard.press('Escape');
  await expect(d).toHaveCount(0);
  await expect(page.getByText('2 of 3', { exact: false }).or(page.getByText('2 / 3'))).toBeVisible();
});

test('the search opens it', async ({ page }) => {
  await open(page, 'en', '/lectures/review?ask');
  await expect(page.getByRole('dialog', { name: QUIZ_ME_TEXTS.en.title })).toBeVisible();
});
