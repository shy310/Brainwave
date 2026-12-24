import { test, expect, onboard } from './fixtures';
import { en } from '../../src/i18n/en';

// A two-hour lecture: 480 paragraphs. Drawing them all at once froze weak phones for a second.
const N = 480;
const lecture = {
  id: 'long', title: 'Two hours of history', source: 'record', language: 'en', status: 'ready', duration_sec: N * 15,
  segments: Array.from({ length: N }, (_, i) => ({ start: i * 15, text: `Paragraph ${i}. ${'The empire grew, and its roads grew with it. '.repeat(1 + (i % 5))}${i === 400 ? 'Here the word aqueduct is said once.' : ''}` })),
  slides_text: null, notes: null, quiz: null, flashcards: null, folder_id: null, favorite: false, marks: [], created_at: '2026-01-05T10:00:00Z', updated_at: '2026-01-05T10:00:00Z',
};

test.beforeEach(async ({ page }) => {
  await onboard(page);
  await page.evaluate((l) => localStorage.setItem('bw.lectures', JSON.stringify([l])), lecture);
});

test('a jump deep into a long lecture lands on its paragraph', async ({ page }) => {
  await page.goto(`/lectures/long?t=${450 * 15 + 4}`);
  await expect(page.locator(`#seg-${450 * 15}`)).toBeInViewport({ ratio: 0.9 });
  // Still there once everything around it has settled.
  await page.waitForTimeout(700);
  await expect(page.locator(`#seg-${450 * 15}`)).toBeInViewport({ ratio: 0.9 });
});

test('the whole transcript arrives, and search and editing reach its end', async ({ page }) => {
  const tt = en.lectures.transcriptTools;
  await page.goto('/lectures/long');
  await page.getByRole('radio', { name: en.lectures.tabsView.transcript }).click();
  await expect(page.locator('[id^="seg-"]')).toHaveCount(N);
  await page.getByRole('searchbox', { name: tt.search }).fill('aqueduct');
  await expect(page.getByText(tt.matches(1))).toBeVisible();
  await expect(page.locator('[id^="seg-"]')).toHaveCount(1);
  await expect(page.locator('mark')).toHaveText('aqueduct');
  await page.getByRole('button', { name: tt.clear }).click();
  await expect(page.locator('[id^="seg-"]')).toHaveCount(N);

  await page.getByRole('button', { name: tt.edit, exact: true }).click();
  await expect(page.locator('main textarea')).toHaveCount(N);
  await page.locator('main textarea').last().fill('The very last words.');
  await page.locator('main textarea').first().fill('The first words.');
  await page.getByRole('button', { name: tt.saveEdits }).click();
  await expect(page.locator('#seg-0')).toHaveText(/The first words\.$/);
  await expect(page.locator(`#seg-${(N - 1) * 15}`)).toHaveText(/The very last words\.$/);
  const saved = await page.evaluate(() => (JSON.parse(localStorage.getItem('bw.lectures')!) as { segments: { text: string }[] }[])[0].segments);
  expect(saved).toHaveLength(N);
  expect(saved[400].text).toContain('aqueduct');
});
