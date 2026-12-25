import { expect, hasHorizontalOverflow, onboard, test } from './fixtures';
import { violations } from './axe';
import { LOCALES } from '../../shared/locales';
import { GO_ON_TEXTS } from '../../src/features/media/goOnTexts';
import { student } from '../../scripts/walk/students';
import { en } from '../../src/i18n/en';

const lecture = (id: string, title: string, days: number, cards = 0) => ({ id, title, source: 'text', language: 'auto', status: 'ready', duration_sec: 0, segments: [{ start: 0, text: 'x' }], slides_text: null, notes: null, quiz: null, folder_id: null,
  flashcards: cards ? { cards: Array.from({ length: cards }, (_, i) => ({ front: `${title} ${i}?`, back: 'Yes.' })) } : null, created_at: new Date(Date.now() - days * 864e5).toISOString(), updated_at: '' });
const day = (n: number) => { const d = new Date(Date.now() + n * 864e5); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

test('a new student has nothing to go on with; one who comes back finds the lecture opened last, not the newest', async ({ page }) => {
  await onboard(page);
  const row = page.getByRole('navigation', { name: GO_ON_TEXTS.en.title });
  await expect(page.getByRole('navigation', { name: en.home.quick.title })).toBeVisible();
  await expect(row).toHaveCount(0);
  await page.evaluate((l) => localStorage.setItem('bw.lectures', JSON.stringify(l)), [lecture('a', 'Newest', 0), lecture('b', 'Older', 4, 6)]);
  await page.goto('/');
  await expect(row.getByRole('link', { name: /Newest/ })).toHaveAttribute('href', '/lectures/a');
  await expect(row.getByRole('link', { name: new RegExp(en.home.hero.review(6)) })).toHaveAttribute('href', '/lectures/review');
  await page.goto('/lectures/b');
  await expect(page.getByRole('heading', { level: 1, name: 'Older' })).toBeVisible();
  await page.goto('/');
  await row.getByRole('link', { name: /Older/ }).click();
  await expect(page).toHaveURL(/\/lectures\/b$/);
  // The lecture is deleted: the newest one again, no dead link.
  await page.evaluate((l) => localStorage.setItem('bw.lectures', JSON.stringify(l)), [lecture('a', 'Newest', 0)]);
  await page.goto('/');
  await expect(row.getByRole('link')).toHaveCount(1);
  await expect(row.getByRole('link', { name: /Newest/ })).toBeVisible();
});

test('after the cards comes the next exam, with the days that are left; one that is months away is not there', async ({ page }) => {
  await onboard(page);
  const row = page.getByRole('navigation', { name: GO_ON_TEXTS.en.title });
  const exam = (n: number) => [{ id: 'e1', title: 'Biology final', date: day(n), folderId: null, lectureIds: [], bestScore: null, attempts: 0 }];
  await page.evaluate(([l, e]) => { localStorage.setItem('bw.lectures', JSON.stringify(l)); localStorage.setItem('bw.exams', JSON.stringify(e)); }, [[lecture('a', 'Cells', 0, 4)], exam(3)] as const);
  await page.goto('/');
  await expect(row.getByRole('link', { name: /Biology final/ })).toContainText(en.exams.inDays(3));
  await expect(row.getByRole('link')).toHaveCount(3);
  await expect(row.getByRole('link').first()).toHaveAttribute('href', '/lectures/review');
  await page.evaluate((e) => localStorage.setItem('bw.exams', JSON.stringify(e)), exam(75));
  await page.goto('/');
  await expect(row.getByRole('link', { name: new RegExp(en.home.hero.review(4)) })).toBeVisible();
  await expect(row.getByText('Biology final')).toHaveCount(0);
});

for (const locale of LOCALES) {
  test(`the row fits a narrow phone (${locale})`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.addInitScript((d) => { for (const [k, v] of Object.entries(d)) localStorage.setItem(k, v); }, student(locale, 'dark'));
    await page.goto('/');
    const row = page.getByRole('navigation', { name: GO_ON_TEXTS[locale].title });
    await expect(row.getByRole('link')).toHaveCount(3);
    // The first thing to do is on the first screen, even of a phone this small.
    await expect(row.getByRole('link').first()).toBeInViewport({ ratio: 1 });
    expect(await hasHorizontalOverflow(page)).toBe(false);
    expect(await violations(page)).toEqual([]);
    if (process.env.SHOTS) { await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(600); await page.screenshot({ path: `${process.env.SHOTS}/g-${locale}.png` }); await page.setViewportSize({ width: 1280, height: 720 }); await page.waitForTimeout(600); await page.screenshot({ path: `${process.env.SHOTS}/w-${locale}.png` }); }
  });
}
