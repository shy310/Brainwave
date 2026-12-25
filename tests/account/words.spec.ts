import { test, expect } from './fixtures';
import { WORD_TEXTS } from '../../src/features/words/wordTexts';

const tx = WORD_TEXTS.en;

test('a word list that can’t be saved stays on the screen, and answers given without internet arrive later', async ({ page, student }) => {
  await student.signIn(page);
  await page.goto('/words');
  await page.getByLabel(tx.paste).fill('le chien\tdog\nle chat\tcat');
  await page.getByRole('button', { name: tx.read, exact: true }).click();

  await student.set({ down: true });
  await page.getByRole('button', { name: tx.save }).click();
  await expect(page.getByText(tx.saveFailed)).toBeVisible({ timeout: 30_000 });
  await expect(page.getByLabel(`${tx.word} 2`, { exact: true })).toHaveValue('le chat');
  await student.set({ down: false });
  await page.getByRole('button', { name: tx.save }).click();
  await expect(page.locator('main bdi', { hasText: 'le chien' })).toBeVisible();
  const list = (await student.saved()).tables.lectures.find((l) => l.source === 'text' && l.title !== 'The living cell')!;
  expect(list.flashcards).toMatchObject({ cards: [{ front: 'le chien', back: 'dog' }, { front: 'le chat', back: 'cat' }], words: { lang: 'fr' } });

  // The internet goes away in the middle of the round.
  await student.set({ down: true });
  await page.getByRole('button', { name: tx.gotIt, exact: true }).click();
  await page.getByRole('button', { name: tx.gotIt, exact: true }).click();
  for (const w of ['le chien', 'le chat']) {
    await page.getByRole('textbox', { name: tx.answer }).fill(w);
    await page.keyboard.press('Enter');
    await page.getByRole('button', { name: tx.next, exact: true }).click();
  }
  await expect(page.getByText(tx.first(2, 2))).toBeVisible();
  await student.set({ down: false });
  await page.reload();
  await expect.poll(async () => (await student.saved()).tables.card_reviews?.length ?? 0, { timeout: 30_000 }).toBe(2);
  await page.goto(`/words/${String(list.id)}`);
  await expect(page.getByText(tx.allKnown)).toBeVisible();
});
