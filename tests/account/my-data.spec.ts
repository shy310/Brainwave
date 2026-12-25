import { readFile } from 'node:fs/promises';
import { test, expect, cellLecture, maya } from './fixtures';
import { MY_DATA_TEXTS } from '../../src/features/settings/myDataTexts';

const tx = MY_DATA_TEXTS.en;

test('the file holds what the account has, and nobody else’s', async ({ page, student }) => {
  const lectures = Array.from({ length: 23 }, (_, i) => ({ ...cellLecture, id: `aaaaaaaa-0000-4000-8000-0000000000${10 + i}`, title: `Cell ${i}`, user_id: student.id }));
  await student.set({ tables: { profiles: [maya(student.id)], lectures: [...lectures, { ...cellLecture, id: 'aaaaaaaa-0000-4000-8000-000000000099', title: 'Not mine', user_id: 'someone' }],
    exams: [{ id: 'e1', title: 'Biology final', user_id: student.id }] } });
  await student.signIn(page);
  await page.goto('/settings');
  await page.getByRole('button', { name: tx.row }).click();
  const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: tx.button }).click()]);
  const text = (await readFile(await file.path())).toString();
  for (const part of ['Lectures/Cell 0.html', 'Lectures/Cell 22.html', 'Biology final', 'student@example.com']) expect(text).toContain(part);
  expect(text).not.toContain('Not mine');
  expect(text).not.toContain('access_token');
});

test('no connection: no half file, and it can be tried again', async ({ page, student }) => {
  await student.signIn(page);
  await page.goto('/settings');
  await page.getByRole('button', { name: tx.row }).click();
  let files = 0;
  page.on('download', () => { files++; });
  await student.set({ down: true });
  await page.getByRole('button', { name: tx.button }).click();
  await expect(page.getByText(tx.failed)).toBeVisible({ timeout: 20_000 });
  expect(files).toBe(0);
  await student.set({ down: false });
  await page.getByRole('button', { name: tx.button }).click();
  await expect(page.getByText(tx.done)).toBeVisible();
  expect(files).toBe(1);
});
