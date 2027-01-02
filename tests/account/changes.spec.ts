import type { BrowserContext, Page } from '@playwright/test';
import { test, expect, type Student } from './fixtures';
import { en } from '../../src/i18n/en';
import { SAVE_TEXTS } from '../../src/features/lectures/saveTexts';
import { localDay } from '../../shared/activity';

const EXAM = 'eeeeeeee-0000-4000-8000-000000000001';
const today = localDay();
const exam = { id: EXAM, title: 'Biology final', exam_date: '2099-05-20', folder_id: null, lecture_ids: [], best_score: null, attempts: 0 };
const essay = { id: 'dddddddd-0000-4000-8000-000000000001', title: 'Essay on cells', due_date: today, kind: 'assignment', course: null, done: false };
const lab = { ...essay, id: 'dddddddd-0000-4000-8000-000000000002', title: 'Lab report' };

const offline = async (context: BrowserContext, student: Student, on: boolean) => { await student.set({ down: on }); await context.setOffline(on); };
const waiting = (page: Page, id: string) => page.evaluate((user) => localStorage.getItem(`bw.outbox.${user}`), id);
const start = async (page: Page, student: Student, path: string) => {
  await student.set({ tables: { ...(await student.saved()).tables, exams: [exam], deadlines: [essay, lab] } });
  await student.signIn(page);
  await page.goto(path);
};

test('a deadline ticked off or deleted without internet stays that way, and is sent later', async ({ page, context, student }) => {
  await start(page, student, '/calendar');
  await expect(page.getByText('Essay on cells')).toBeVisible();
  await offline(context, student, true);
  await page.getByRole('checkbox', { name: /Essay on cells/ }).click();
  await page.getByRole('button', { name: en.calendar.remove('Lab report') }).click();
  await expect(page.getByText('Lab report')).toHaveCount(0);

  // Going away and coming back shows the change, not the old state.
  // (Class times was never opened on this device: it says so, and there's a way back.)
  await page.getByRole('link', { name: en.calendar.classTimes }).click();
  await expect(page.getByText(en.errors.pageNotHere)).toBeVisible();
  await page.getByRole('button', { name: en.common.back, exact: true }).click();
  await expect(page.getByRole('checkbox', { name: /Essay on cells/ })).toBeChecked();
  await expect(page.getByText('Lab report')).toHaveCount(0);

  await offline(context, student, false);
  await expect.poll(async () => (await student.saved()).tables.deadlines, { timeout: 15_000 }).toEqual([{ ...essay, done: true }]);
  await expect.poll(() => waiting(page, student.id)).toBeNull();
});

test('an exam added without internet opens, can be changed, and arrives once', async ({ page, context, student }) => {
  await start(page, student, '/exams');
  await expect(page.getByText('Biology final')).toBeVisible();
  await offline(context, student, true);
  await page.getByRole('button', { name: en.exams.add }).click();
  await page.getByLabel(en.exams.name).fill('Chemistry');
  await page.getByRole('button', { name: en.exams.save }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page.getByText('Chemistry')).toBeVisible();

  await offline(context, student, false);
  await expect.poll(async () => (await student.saved()).tables.exams.map((e) => e.title), { timeout: 15_000 }).toEqual(['Biology final', 'Chemistry']);
  await page.reload();
  await expect(page.getByText('Chemistry')).toHaveCount(1);
});

test('a setting changed without internet stays, and is sent later', async ({ page, context, student }) => {
  await start(page, student, '/settings');
  await page.getByRole('button', { name: en.lectures.notesStyle }).click();
  const short = page.getByRole('radio', { name: en.lectures.summaryModes.short, exact: true });
  await expect(short).toBeVisible();
  await offline(context, student, true);
  await short.click();
  await expect(short).toBeChecked();
  await offline(context, student, false);
  await expect.poll(async () => (await student.saved()).tables.profiles[0].summary_mode, { timeout: 15_000 }).toBe('short');
});

test('a language picked without internet waits for the connection, and the app still starts', async ({ page, context, student }) => {
  await start(page, student, '/settings');
  await expect.poll(() => page.evaluate(async () => Boolean(await (await caches.open('bw-app-1')).match('/index.html'))), { timeout: 20_000 }).toBe(true);
  await page.reload();
  await page.getByRole('button', { name: en.onboarding.language }).last().click();
  const russian = page.getByRole('radiogroup', { name: en.onboarding.language }).getByRole('radio', { name: 'Русский' });
  await expect(russian).toBeVisible();
  await offline(context, student, true);
  await russian.click();
  await expect(page.getByText(en.errors.languageLater('Русский'))).toBeVisible();

  // Opening the app again without internet: in English, not a dead start screen.
  await page.reload();
  await expect(page.getByRole('heading', { name: en.settings.title })).toBeVisible();
  await expect(page.getByText(en.errors.languageLater('Русский'))).toBeVisible();

  await offline(context, student, false);
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru', { timeout: 15_000 });
  await expect.poll(async () => (await student.saved()).tables.profiles[0].locale, { timeout: 15_000 }).toBe('ru');
});

test('an exam change the server refuses stays on the page, says so, and is saved with one tap', async ({ page, student }) => {
  await start(page, student, `/exams/${EXAM}`);
  await expect(page.getByRole('heading', { level: 1, name: 'Biology final' })).toBeVisible();
  const { tables } = await student.saved();
  const lecture: { id?: string; title: string } = { ...tables.lectures[0], title: 'Cells' };
  const LECTURE = lecture.id!;
  await student.set({ tables: { ...tables, exams: [{ ...exam, lecture_ids: [LECTURE] }], lectures: [lecture] } });
  await page.reload();
  await student.set({ refuse: true });
  const box = page.getByRole('checkbox', { name: en.exams.tick('Cells') });
  await box.click();
  const note = page.getByRole('alert').filter({ hasText: SAVE_TEXTS.en.failed });
  await expect(note).toBeVisible();
  await expect(box).toBeChecked();

  await student.set({ refuse: false });
  await note.getByRole('button', { name: SAVE_TEXTS.en.again }).click();
  await expect(note).toHaveCount(0);
  await expect.poll(async () => (await student.saved()).tables.exams[0].learned).toEqual({ [LECTURE]: today });
});

// The service worker takes the page over a moment after it opens, and then the answers made up here would not reach it.
test.describe('with an answer made up by the test', () => {
  test.use({ serviceWorkers: 'block' });

  test('a database without the newest column still gets the rest', async ({ page, student }) => {
    await start(page, student, `/exams/${EXAM}`);
    await expect(page.getByRole('heading', { level: 1, name: 'Biology final' })).toBeVisible();
    await page.route('**/rest/v1/exams*', async (route) => {
      const body = route.request().method() === 'PATCH' ? route.request().postDataJSON() as object : {};
      if ('prediction' in body) await route.fulfill({ status: 400, json: { code: 'PGRST204', message: "Could not find the 'prediction' column of 'exams' in the schema cache" } });
      else await route.continue();
    });
    await page.evaluate(([user, id]) => localStorage.setItem(`bw.outbox.${user}`, JSON.stringify({ changes: { [`exams|${id}`]: { table: 'exams', id, at: 1, row: { prediction: {}, best_score: 80 }, shown: { bestScore: 80 } } } })), [student.id, EXAM] as const);
    await page.reload();
    await expect.poll(async () => (await student.saved()).tables.exams[0].best_score, { timeout: 15_000 }).toBe(80);
    await expect.poll(() => waiting(page, student.id)).toBeNull();
  });

  test('when the server refuses, the student is told and keeps what they typed', async ({ page, student }) => {
    await start(page, student, '/exams');
    await page.route('**/rest/v1/exams*', (route) => (route.request().method() === 'POST' ? route.fulfill({ status: 400, json: { code: '23514', message: 'violates check constraint' } }) : route.continue()));
    await page.getByRole('button', { name: en.exams.add }).click();
    await page.getByLabel(en.exams.name).fill('Chemistry');
    await page.getByRole('button', { name: en.exams.save }).click();
    await expect(page.getByRole('dialog').getByRole('alert')).toBeVisible();
    await expect(page.getByLabel(en.exams.name)).toHaveValue('Chemistry');
  });
});
