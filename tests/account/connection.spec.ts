import { test, expect, maya } from './fixtures';
import { en } from '../../src/i18n/en';

test('a student with an account sees their home', async ({ page, student }) => {
  await student.signIn(page);
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Maya');
});

test('a bad connection never sends a student back to the first-time questions', async ({ page, student }) => {
  await student.set({ down: true });
  await student.signIn(page);
  await page.goto('/lectures');
  await expect(page.getByRole('alert')).toContainText(en.errors.noConnection, { timeout: 20_000 });
  await expect(page).not.toHaveURL(/onboarding|signin/);

  await student.set({ down: false });
  await page.getByRole('button', { name: en.common.tryAgain }).click();
  await expect(page.getByRole('heading', { name: 'The living cell' }).or(page.getByRole('link', { name: /The living cell/ })).first()).toBeVisible();
  expect((await student.saved()).tables.profiles).toEqual([maya(student.id)]);
});

test('a sign-in that ran out while offline is kept, not treated as signed out', async ({ page, student }) => {
  await student.set({ down: true });
  await student.signIn(page, { expired: true });
  await page.goto('/');
  await expect(page.getByRole('alert')).toContainText(en.errors.noConnection, { timeout: 20_000 });
  await student.set({ down: false });
  await page.getByRole('button', { name: en.common.tryAgain }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Maya', { timeout: 15_000 });
});
