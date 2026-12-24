import { test, expect, type Student } from './fixtures';
import type { Page } from '@playwright/test';
import { LESSON_EXAMPLES, fullLesson } from '../../shared/examples/lessons';
import { en } from '../../src/i18n/en';

/** Open the app once, so the student is known on this device, then lose the server. (The library also keeps the timetable, so that page has something true to show.) */
const openThenLose = async (page: Page, student: Student) => {
  await student.signIn(page);
  await page.goto('/lectures');
  await expect(page.getByText('The living cell').first()).toBeVisible();
  await student.set({ down: true });
};

const EMPTY = { '/exams': en.exams.empty, '/groups': en.groups.empty, '/calendar': en.calendar.empty, '/search': en.search.empty } as const;
for (const [path, empty] of Object.entries(EMPTY)) {
  test(`${path}: a failed request says so, and never "you have nothing"`, async ({ page, student }) => {
    await openThenLose(page, student);
    await page.goto(path);
    await expect(page.getByRole('alert').filter({ hasText: en.errors.noConnection })).toBeVisible({ timeout: 20_000 });
    await expect(page.getByText(empty)).toBeHidden();
    await student.set({ down: false });
    await page.getByRole('button', { name: en.common.tryAgain }).click();
    await expect(page.getByRole('alert').filter({ hasText: en.errors.noConnection })).toBeHidden();
    if (path !== '/search') await expect(page.getByText(empty)).toBeVisible(); // now it is known to be empty
  });
}

test('exams opened before can be read without a connection', async ({ page, student }) => {
  await student.set({ tables: { ...(await student.saved()).tables, exams: [{ id: 'eeeeeeee-0000-4000-8000-000000000001', title: 'Biology final', exam_date: '2099-05-20', folder_id: null, lecture_ids: null, best_score: null, attempts: 0 }] } });
  await student.signIn(page);
  await page.goto('/exams');
  await expect(page.getByText('Biology final')).toBeVisible();
  await student.set({ down: true });
  await page.reload();
  await expect(page.getByText('Biology final')).toBeVisible({ timeout: 20_000 });
});

test('a table the database does not have yet is simply empty', async ({ page, student }) => {
  await page.route('**/rest/v1/exams*', (r) => r.fulfill({ status: 404, json: { code: 'PGRST205', message: 'Could not find the table' } }));
  await student.signIn(page);
  await page.goto('/exams');
  await expect(page.getByText(en.exams.empty)).toBeVisible();
});

test('a new student with an account adds the example lecture; it is saved but not counted as study', async ({ page, student }) => {
  const { tables } = await student.saved();
  await student.set({ tables: { ...tables, lectures: [] } });
  await student.signIn(page);
  await page.goto('/');
  await page.getByRole('button', { name: en.lectures.example.add }).click();
  await expect.poll(async () => (await student.saved()).tables.lectures.map((l) => [l.title, l.status, Boolean(l.quiz && l.notes && l.flashcards)]))
    .toEqual([['Why we forget, and what helps', 'ready', true]]);
  expect((await student.saved()).writes.filter((w) => w.path.startsWith('rpc/') && w.body.p_lectures)).toEqual([]);
});

const ID = '11111111-1111-4111-8111-111111111111';
for (const path of [`/videos/${ID}`, `/podcasts/${ID}`, `/groups/${ID}`, `/groups/${ID}/s/${ID}`, `/exams/${ID}`, `/lectures/${ID}/map`, `/lectures/${ID}/cheatsheet`, `/lectures/${ID}/recall`, `/lectures/${ID}/print`, '/join/abcdefgh', '/s/abcdefghijklmnopqrstuv']) {
  test(`${path}: what could not be loaded is not called "not found"`, async ({ page, student }) => {
    await openThenLose(page, student);
    await page.goto(path);
    await expect(page.getByRole('alert').filter({ hasText: en.errors.noConnection })).toBeVisible({ timeout: 20_000 });
    for (const text of [en.videos.notFound, en.podcasts.notFound, en.groups.notFound, en.groups.badInvite, en.exams.notFound, en.lectures.notFound, en.lectures.share.notFound]) await expect(page.getByText(text)).toBeHidden();
    await expect(page.getByRole('button', { name: en.common.tryAgain })).toBeVisible();
  });
}

test('a link that cannot be real is still "not found", not a connection problem', async ({ page, student }) => {
  await page.route('**/rest/v1/media*', (r) => r.fulfill({ status: 400, json: { code: '22P02', message: 'invalid input syntax for type uuid: "abc"' } }));
  await student.signIn(page);
  await page.goto('/videos/abc');
  await expect(page.getByText(en.videos.notFound)).toBeVisible();
});

test('a video opened before is listed and plays without a connection; an unknown list says so', async ({ page, student }) => {
  const script = fullLesson(LESSON_EXAMPLES.en);
  await student.set({ tables: { ...(await student.saved()).tables, media: [{ id: ID, kind: 'video', title: script.title, origin: { type: 'prompt', label: 'Speed' }, locale: 'en', script, created_at: '2026-12-01T10:00:00Z' }] } });
  await student.signIn(page);
  await page.goto('/videos');
  await page.getByRole('link', { name: script.title }).click();
  await expect(page.getByRole('heading', { level: 1, name: script.title })).toBeVisible();
  await student.set({ down: true });
  await page.goto('/podcasts');
  await expect(page.getByRole('alert').filter({ hasText: en.errors.noConnection })).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText(en.podcasts.none)).toBeHidden();
  await page.goto('/videos');
  await page.getByRole('link', { name: script.title }).click({ timeout: 20_000 });
  await page.getByRole('button', { name: en.videos.startLesson }).click({ timeout: 20_000 });
});

test('weak spots and the essay helper: one failed list is said, not shown as nothing', async ({ page, student }) => {
  await page.route('**/rest/v1/mistakes*', (r) => r.abort());
  await student.signIn(page);
  await page.goto('/practice');
  await expect(page.getByRole('alert').filter({ hasText: en.errors.noConnection })).toBeVisible({ timeout: 20_000 });
  await page.unroute('**/rest/v1/mistakes*');
  await page.getByRole('button', { name: en.common.tryAgain }).click();
  await expect(page.getByRole('alert').filter({ hasText: en.errors.noConnection })).toBeHidden();

  await page.route('**/rest/v1/lectures*', (r) => r.abort());
  await page.evaluate(() => new Promise((done) => { const r = indexedDB.deleteDatabase('bw-copies'); r.onsuccess = r.onerror = r.onblocked = done; }));
  await page.goto('/grader');
  const failed = page.getByRole('alert').filter({ hasText: en.errors.noConnection });
  await expect(failed).toBeVisible({ timeout: 20_000 });
  await page.unroute('**/rest/v1/lectures*');
  await failed.getByRole('button', { name: en.common.tryAgain }).click();
  await expect(page.getByLabel(en.grader.lecture)).toBeVisible();
});

test.describe('refused by the server', () => {
  // The app's own worker sends requests past page.route, and then the setting really is saved.
  test.use({ serviceWorkers: 'block' });
  test('a setting the server refuses jumps back, and says so', async ({ page, student }) => {
    await student.signIn(page);
    await page.goto('/settings');
    await page.route('**/rest/v1/profiles*', (r) => (r.request().method() === 'GET' ? r.fallback() : r.fulfill({ status: 403, json: { code: '42501', message: 'permission denied' } })));
    await page.getByRole('button', { name: new RegExp(`^${en.lectures.notesStyle}`) }).click();
    await page.getByRole('radio', { name: en.lectures.summaryModes.short }).click();
    await expect(page.getByRole('alert').filter({ hasText: en.auth.errors.generic })).toBeInViewport({ ratio: 1 });
    // Not only there, but seen: it once waited invisibly for its turn to fade in.
    await page.waitForTimeout(350);
    expect(await page.getByRole('alert').filter({ hasText: en.auth.errors.generic }).evaluate((el) => { let o = 1; for (let e: Element | null = el; e; e = e.parentElement) o *= Number(getComputedStyle(e).opacity); return o; })).toBeGreaterThan(0.95);
    if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
    await expect(page.getByRole('radio', { name: en.lectures.summaryModes.short })).not.toBeChecked();
  });
});

test.describe('the plan of the day', () => {
  test.use({ serviceWorkers: 'block' });
  test('cards that could not be counted are not called "all caught up"', async ({ page, student }) => {
    const { tables } = await student.saved();
    const day = new Date().toLocaleDateString('en-CA');
    await student.set({ tables: { ...tables, study_days: [{ day, minutes: 3, cards: 4, quizzes: 0, lectures: 0 }] } });
    await student.signIn(page);
    let refuse = true;
    await page.route('**/rest/v1/card_reviews*', (r) => (refuse ? r.abort() : r.fallback()));
    await page.goto('/');
    const plan = page.getByRole('region', { name: en.home.plan });
    await expect(plan.getByText('The living cell')).toBeVisible({ timeout: 20_000 });
    await page.waitForTimeout(1500); // long enough for the count to have failed
    await expect(plan.getByText(en.home.daily.caughtUp)).toHaveCount(0);
    await expect(plan.getByRole('link', { name: en.home.daily.review })).toHaveCount(0);
    refuse = false;
    await page.reload();
    await expect(plan.getByRole('link', { name: en.home.hero.review(3) })).toBeVisible({ timeout: 20_000 });
  });
});
