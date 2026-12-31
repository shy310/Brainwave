import type { Page } from '@playwright/test';
import { cardKey } from '../../shared/srs';
import { en } from '../../src/i18n/en';
import { cellLecture, expect, test, type Student } from './fixtures';

const known = async (page: Page, student: Student) => {
  await student.signIn(page);
  await page.goto('/lectures');
  await expect(page.getByText('The living cell').first()).toBeVisible();
};
/** The page is left for this long and opened again, as when looking at another app. */
const away = async (page: Page, ms: number) => {
  const show = (state: string) => page.evaluate((s) => { Object.defineProperty(document, 'visibilityState', { value: s, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }, state);
  await show('hidden');
  await page.evaluate((n) => { const now = Date.now.bind(Date), at = now() + n; Date.now = () => Math.max(now() + n, at); }, ms);
  await show('visible');
};

test('a server that never answers: the page says so after a while and can try again', async ({ page, student }) => {
  await known(page, student);
  await student.set({ silent: true });
  await page.goto('/exams');
  const trouble = page.getByRole('alert').filter({ hasText: en.errors.noConnection });
  await expect(trouble).toBeVisible({ timeout: 32_000 });
  await student.set({ silent: false });
  await page.getByRole('button', { name: en.common.tryAgain }).click();
  await expect(page.getByText(en.exams.empty)).toBeVisible();
});

test('text saved without internet: the message is about the internet, not about the AI, and the text stays', async ({ page, context, student }) => {
  await known(page, student);
  await page.goto('/lectures/new?tab=document');
  await page.getByRole('button', { name: en.lectures.pasteText }).click();
  const box = page.getByRole('textbox').last();
  await box.fill('Ribosomes build proteins from amino acids. '.repeat(5));
  await context.setOffline(true);
  await student.set({ down: true });
  await page.getByRole('button', { name: en.lectures.create, exact: true }).click();
  await expect(page.getByText(en.errors.offline)).toBeVisible();
  await expect(page.getByText(en.errors.ai)).toHaveCount(0);
  await expect(box).toHaveValue(/Ribosomes/);
});

test('two taps on "create" make one group', async ({ page, student }) => {
  await known(page, student);
  let made = 0;
  await page.route('**/rpc/create_study_group', async (r) => { made++; await new Promise((ok) => { setTimeout(ok, 600); }); await r.fulfill({ json: 'aaaaaaaa-0000-4000-8000-00000000000a' }); });
  await page.goto('/groups');
  await page.getByRole('button', { name: en.groups.create }).click();
  await page.getByLabel(en.groups.name).fill('Biology together');
  // As fast as it gets: both in the same moment.
  await page.getByRole('button', { name: en.groups.make, exact: true }).evaluate((b: HTMLButtonElement) => { b.click(); b.click(); b.form?.requestSubmit(); });
  await expect(page).toHaveURL(/groups\/aaaaaaaa/);
  expect(made).toBe(1);
});

test('somebody with 1,500 learned cards is not asked to learn 500 of them again', async ({ page, student }) => {
  const cards = Array.from({ length: 1_500 }, (_, i) => ({ front: `Word ${i}`, back: `Meaning ${i}` }));
  const later = new Date(Date.now() + 9 * 86_400_000).toISOString(), then = '2026-05-04T10:00:00.000Z';
  await student.set({ tables: { ...(await student.saved()).tables, lectures: [{ ...cellLecture, flashcards: { cards } }],
    card_reviews: cards.map((c) => ({ card_key: cardKey(cellLecture.id, c.front), lecture_id: cellLecture.id, box: 4, due_at: later, reviews: 5, lapses: 0, last_at: then, first_at: then })) } });
  await student.signIn(page);
  await page.goto('/lectures/review');
  await expect(page.getByText(en.lectures.review.none)).toBeVisible();
});

test('coming back to a list shows what was added on another device; a short look away does not ask again', async ({ page, student }) => {
  await known(page, student);
  await student.set({ tables: { ...(await student.saved()).tables, lectures: [cellLecture, { ...cellLecture, id: 'aaaaaaaa-0000-4000-8000-000000000002', title: 'From my phone' }] } });
  await away(page, 5_000);
  await page.waitForTimeout(500);
  await expect(page.getByText('From my phone')).toHaveCount(0);
  await away(page, 60_000);
  await expect(page.getByText('From my phone').first()).toBeVisible();
  // A bad connection when coming back takes nothing away.
  await student.set({ down: true });
  await away(page, 200_000);
  await page.waitForTimeout(1_000);
  await expect(page.getByText('From my phone').first()).toBeVisible();
});

test.describe('after a journey', () => {
  test.use({ timezoneId: 'Asia/Tokyo' });
  test('the reminders follow the time zone, and nothing else about them changes', async ({ page, student }) => {
    await student.set({ tables: { ...(await student.saved()).tables, reminder_settings: [{ user_id: student.id, timezone: 'Europe/Berlin', study_enabled: true, study_time: '18:30' }] } });
    await student.signIn(page);
    await page.addInitScript(() => { if (!localStorage.getItem('bw.pushZone')) { localStorage.setItem('bw.pushActive', '1'); localStorage.setItem('bw.pushZone', 'Europe/Berlin'); } });
    await page.goto('/');
    await expect.poll(async () => (await student.saved()).tables.reminder_settings[0]).toMatchObject({ timezone: 'Asia/Tokyo', study_enabled: true, study_time: '18:30' });
    const writes = async () => (await student.saved()).writes.filter((w) => w.path === 'reminder_settings').length;
    expect(await writes()).toBe(1);
    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(await writes()).toBe(1);
  });
});
