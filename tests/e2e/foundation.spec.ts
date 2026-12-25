import { en } from '../../src/i18n/en';
import { test, expect, onboard, hasHorizontalOverflow, openTool } from './fixtures';

test('signed-out visitors are sent to sign-in', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.goto('/learn');
  await expect(page).toHaveURL(/\/signin/);
  await expect(page.getByRole('heading', { level: 1, name: 'From lecture to exam-ready.' })).toBeVisible();
});

test('onboarding → home with what to do next, and the four pillars in the menu', async ({ page, isMobile }) => {
  await onboard(page, { name: 'Maya' });
  await expect(page.getByRole('heading', { name: 'Hi, Maya' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Today’s plan' })).toBeVisible();
  const nav = page.getByRole('navigation', { name: 'Main menu' }).filter({ visible: true }).first();
  // A phone's bar has room for five: videos and podcasts are behind the last one there.
  for (const name of ['Learn', 'Lectures', ...(isMobile ? [] : ['Video lessons', 'Podcasts'])]) {
    await expect(nav.getByRole('link', { name, exact: true })).toBeVisible();
  }
  expect(await hasHorizontalOverflow(page)).toBe(false);
});

test('Hebrew switches the whole app to right-to-left', async ({ page }) => {
  await onboard(page, { name: 'נועה', hebrew: true });
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.locator('html')).toHaveAttribute('lang', 'he');
  await expect(page.getByRole('heading', { name: 'היי, נועה' })).toBeVisible();
  expect(await hasHorizontalOverflow(page)).toBe(false);
  // Persists across reloads.
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
});

test('navigation, deep links and the back button work', async ({ page, isMobile }) => {
  await onboard(page);
  if (isMobile) await openTool(page, en, '/videos');
  else await page.getByRole('link', { name: /Video lessons/ }).first().click();
  await expect(page).toHaveURL(/\/videos/);
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await page.goto('/podcasts');
  await expect(page.getByRole('heading', { level: 1, name: 'Podcasts' })).toBeVisible();
  await page.goto('/no-such-page');
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
});

test('settings: theme, language and profile', async ({ page }) => {
  await onboard(page, { name: 'Sam' });
  await page.goto('/settings');
  await page.getByRole('button', { name: 'Theme' }).click();
  await page.getByRole('radio', { name: 'Dark' }).click();
  await expect(page.locator('html')).toHaveClass(/dark/);
  await page.reload();
  await expect(page.locator('html')).toHaveClass(/dark/);

  // The profile is edited in a sheet: the one place with a Save button.
  await page.getByRole('button', { name: 'Edit profile' }).click();
  const sheet = page.getByRole('dialog', { name: 'Edit profile' });
  await sheet.getByLabel('What should we call you?').fill('Samuel');
  await sheet.getByRole('button', { name: 'Save' }).click();
  await expect(sheet).toBeHidden();
  await expect(page.getByText('Samuel', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: /^App language/ }).click();
  await page.getByRole('radiogroup', { name: 'App language' }).getByRole('radio', { name: 'עברית' }).click();
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
});

for (const locale of ['en', 'he', 'ar', 'ru'] as const) {
  test(`the tab bar gives every place the same room (${locale})`, async ({ page, isMobile }) => {
    test.skip(!isMobile, 'the tab bar is a side menu on wide screens');
    await onboard(page, { locale });
    const places = page.locator('.tab-bar li').filter({ visible: true });
    await expect(places).toHaveCount(5);
    const widths = await places.evaluateAll((a) => a.map((x) => Math.round(x.getBoundingClientRect().width)));
    expect(widths).toHaveLength(5);
    expect(Math.max(...widths) - Math.min(...widths)).toBeLessThanOrEqual(1);
    expect(Math.min(...widths)).toBeGreaterThanOrEqual(44);
  });
}

test('account menu works with the keyboard and signs out', async ({ page }) => {
  await onboard(page);
  const trigger = page.getByRole('button', { name: 'Account' });
  await trigger.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('menu')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('menu')).toBeHidden();
  await trigger.click();
  await page.getByRole('menuitem', { name: 'Sign out' }).click();
  await expect(page).toHaveURL(/\/signin/);
});

test('the study tools end with a study tip, and another one', async ({ page }) => {
  await onboard(page); await page.goto('/');
  await page.getByRole('button', { name: en.shell.studyTitle }).click();
  const tip = page.getByRole('dialog', { name: en.shell.studyTitle }).locator('section', { hasText: en.buddy.tipTitle }).locator('p');
  const first = await tip.textContent(); expect(en.buddy.tips).toContain(first);
  await page.getByRole('button', { name: en.buddy.nextTip }).click();
  await expect(tip).not.toHaveText(first!); expect(en.buddy.tips).toContain(await tip.textContent());
});
