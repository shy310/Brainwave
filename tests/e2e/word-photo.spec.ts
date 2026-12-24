import type { Page } from '@playwright/test';
import { test, expect, onboard, hasHorizontalOverflow } from './fixtures';
import { violations } from './axe';
import { LOCALES } from '../../shared/locales';
import { WORD_TEXTS } from '../../src/features/words/wordTexts';

const LIST: [string, string][] = [['der Hund', 'dog'], ['die Katze', 'cat'], ['das Pferd', 'horse'], ['der Vogel', 'bird'], ['die Kuh', 'cow'], ['das Schwein', 'pig'], ['das Schaf', 'sheep'], ['die Ziege', 'goat']];

/** A page of a school book, as a phone would photograph it. */
const bookPage = async (page: Page, rows = LIST) => Buffer.from(await page.evaluate((list) => {
  const c = document.createElement('canvas'); c.width = 900; c.height = 1200;
  const g = c.getContext('2d')!; g.fillStyle = '#f4efe2'; g.fillRect(0, 0, 900, 1200); g.fillStyle = '#222'; g.font = 'bold 48px serif'; g.fillText('Unit 3  Animals', 70, 100); g.font = '42px serif';
  list.forEach(([a, b], i) => { g.fillText(a, 70, 210 + i * 110); g.fillText(b, 520, 210 + i * 110); });
  return c.toDataURL('image/jpeg').split(',')[1];
}, rows), 'base64');
const pick = async (page: Page, tx: { photo: string }, files = 1) => {
  const buffer = await bookPage(page);
  await page.getByLabel(tx.photo, { exact: true }).setInputFiles(Array.from({ length: files }, (_, i) => ({ name: `page${i}.jpg`, mimeType: 'image/jpeg', buffer })));
};
const answer = (rows: [string, string, boolean?][]) => ({ json: { data: { words: rows.map(([word, meaning, unsure = false]) => ({ word, meaning, unsure })) } } });

for (const locale of LOCALES) {
  test(`a photo of a page becomes a word list, compared with the photo first (${locale})`, async ({ page }) => {
    const tx = WORD_TEXTS[locale];
    await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: locale === 'he' || locale === 'ru' ? 'dark' : 'light' });
    await onboard(page, { locale });
    let sent = '';
    await page.route('**/api/ai/photoWords', (r) => { sent = r.request().postDataJSON().input.image; return r.fulfill(answer(LIST.map(([w, m], i) => [w === 'das Pferd' ? 'das Pfcrd' : w, m, i === 2 || i === 6]))); });
    await page.goto('/words');
    await pick(page, tx);
    await expect(page.getByRole('heading', { name: tx.check })).toBeFocused();
    expect(sent).toMatch(/^data:image\/jpeg;base64,/);
    await expect(page.getByLabel(`${tx.word} 1`, { exact: true })).toHaveValue('der Hund');
    await expect(page.getByLabel(tx.lang)).toHaveValue('de');
    await expect(page.getByText(tx.doubts(2))).toBeVisible();
    expect(await hasHorizontalOverflow(page)).toBe(false);
    expect(await violations(page)).toEqual([]);
    // The photo stays in sight at the last word, and can be made bigger.
    await page.getByLabel(`${tx.meaning} 8`, { exact: true }).scrollIntoViewIfNeeded();
    await expect(page.getByRole('group', { name: tx.photoOf })).toBeInViewport({ ratio: 0.6 });
    await page.getByRole('button', { name: tx.bigger }).click();
    await expect(page.getByRole('button', { name: tx.smaller })).toBeVisible();
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/wp-${locale}-${test.info().project.name}.png` });

    // Saving waits for the two doubtful words: one is corrected, one is right as it stands.
    await page.getByRole('button', { name: tx.save }).click();
    const doubtful = page.getByRole('button', { name: tx.rightOf('das Pfcrd') });
    await expect(doubtful).toBeFocused();
    // Neither the photo nor the top bar lies over the word it asks about.
    const [frame, field] = [await page.getByRole('group', { name: tx.photoOf }).boundingBox(), await page.getByLabel(`${tx.word} 3`, { exact: true }).boundingBox()];
    expect(field!.y >= frame!.y + frame!.height || field!.x >= frame!.x + frame!.width || field!.x + field!.width <= frame!.x).toBe(true);
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/wq-${locale}.png` });
    await page.getByLabel(`${tx.word} 3`, { exact: true }).fill('das Pferd');
    await expect(page.getByText(tx.doubts(1))).toBeVisible();
    await page.getByRole('button', { name: tx.rightOf('das Schaf') }).click();
    await expect(page.getByRole('button', { name: tx.save })).toBeFocused();
    await page.getByRole('button', { name: tx.save }).click();
    await page.waitForURL(/\/words\/.+/);
    await page.goto('/words');
    await expect(page.getByRole('link', { name: /der Hund/ })).toContainText(tx.count(8));
  });
}

test('a photo without words, a lost connection on the second photo, and going back', async ({ page }) => {
  const tx = WORD_TEXTS.en;
  await onboard(page, { locale: 'en' });
  let calls = 0, mode: 'none' | 'lost' | 'ok' = 'none';
  await page.route('**/api/ai/photoWords', (r) => {
    calls++;
    if (mode === 'none') return r.fulfill(answer([]));
    if (mode === 'lost' && calls % 2 === 0) return r.abort();
    return r.fulfill(answer([[`word${calls}`, `meaning${calls}`]]));
  });
  await page.goto('/words');
  await pick(page, tx);
  await expect(page.getByText(tx.noWords)).toBeVisible();

  calls = 0; mode = 'lost';
  await pick(page, tx, 2);
  const again = page.getByRole('button', { name: 'Try again' });
  await expect(again).toBeVisible();
  await expect(page.getByRole('group', { name: tx.photoOf })).toBeVisible();
  // The first photo isn't read (and paid for) a second time.
  mode = 'ok';
  await again.click();
  await expect(page.getByLabel(`${tx.word} 2`, { exact: true })).toHaveValue('word3');
  await expect(page.getByLabel(`${tx.word} 1`, { exact: true })).toHaveValue('word1');
  expect(calls).toBe(3);
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await expect(page.getByLabel(tx.photo, { exact: true })).toBeAttached();
  await expect(page.getByRole('group', { name: tx.photoOf })).toHaveCount(0);
});

test('a file that is no picture is said so', async ({ page }) => {
  const tx = WORD_TEXTS.en;
  await onboard(page, { locale: 'en' });
  await page.goto('/words');
  await page.getByLabel(tx.photo, { exact: true }).setInputFiles({ name: 'x.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('not a picture') });
  await expect(page.locator('main').getByRole('alert').or(page.locator('main').getByText(/photo/i)).first()).toBeVisible();
  await expect(page.getByRole('button', { name: tx.read, exact: true })).toBeVisible();
});
