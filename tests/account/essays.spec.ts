import { en } from '../../src/i18n/en';
import { expect, test, type Student } from './fixtures';

const id = 'e5500000-0000-4000-8000-000000000001';
const plan = (question: string, at: number) => ({ id, at, question, answer: '', points: [], other: '', reply: '', draft: {} });

test('an essay is written without a connection and reaches the account when it is back', async ({ page, student }) => {
  await student.signIn(page);
  await page.goto('/essays');
  await page.getByRole('button', { name: 'New essay' }).click();
  await page.getByLabel('The question').fill('Was it fair?');
  await expect.poll(async () => JSON.stringify((await student.saved()).tables.essays ?? [])).toContain('Was it fair?');
  await expect(page.getByText('Essays stay on this device.')).toHaveCount(0);

  await student.set({ down: true });
  await page.getByLabel('Your answer in one sentence').fill('No, because nobody asked them.');
  await page.waitForTimeout(400);
  await page.reload();
  await expect(page.getByLabel('Your answer in one sentence')).toHaveValue('No, because nobody asked them.');

  await student.set({ down: false });
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  await expect.poll(async () => JSON.stringify((await student.saved()).tables.essays)).toContain('nobody asked them');
});

/** The student's other rows stay as they are. */
const fromElsewhere = async (student: Student, question: string, at: number) =>
  student.set({ tables: { ...(await student.saved()).tables, essays: [{ id, data: plan(question, at), updated_at: new Date(at).toISOString() }] } });

test('an essay from another device is here, its newest version wins, and signing out takes it off this device', async ({ page, student }) => {
  await fromElsewhere(student, 'From my phone', 1000);
  await student.signIn(page);
  await page.goto('/essays');
  await page.getByRole('link', { name: /From my phone/ }).click();
  await expect(page.getByLabel('The question')).toHaveValue('From my phone');
  await fromElsewhere(student, 'Changed on my phone', 2000);
  await page.reload();
  await expect(page.getByLabel('The question')).toHaveValue('Changed on my phone');
  await page.goto('/settings');
  await page.getByRole('button', { name: en.nav.signOut }).first().click();
  await expect.poll(() => page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('bw.essays')))).toEqual([]);
  expect((await student.saved()).tables.essays).toHaveLength(1);
});

test('no connection does not look like "no essays"', async ({ page, student }) => {
  await student.signIn(page);
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
  await student.set({ down: true });
  await page.goto('/essays');
  await expect(page.getByRole('button', { name: en.common.tryAgain }).first()).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText('Start with the question you were given.')).toHaveCount(0);
});
