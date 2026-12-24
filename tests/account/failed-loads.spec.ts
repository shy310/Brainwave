import { test, expect, type Student } from './fixtures';
import type { Page } from '@playwright/test';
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

for (const path of ['/videos/11111111-1111-4111-8111-111111111111', '/podcasts/11111111-1111-4111-8111-111111111111', '/groups/11111111-1111-4111-8111-111111111111/s/22222222-2222-4222-8222-222222222222']) {
  test(`${path.split('/')[1]}: something that could not be loaded is not called "not found"`, async ({ page, student }) => {
    await openThenLose(page, student);
    await page.goto(path);
    await expect(page.getByRole('alert').filter({ hasText: en.errors.noConnection })).toBeVisible({ timeout: 20_000 });
    for (const text of [en.videos.notFound, en.podcasts.notFound, en.groups.notFound]) await expect(page.getByText(text)).toBeHidden();
  });
}
