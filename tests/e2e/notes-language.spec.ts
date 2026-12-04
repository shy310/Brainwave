import { test, expect, onboard } from './fixtures';
import { en } from '../../src/i18n/en';

test('notes can be written in another language than the app', async ({ page }) => {
  const locales: string[] = [];
  await page.route('**/api/ai/*', async (route) => {
    locales.push((route.request().postDataJSON() as { locale: string }).locale);
    return route.fulfill({ json: { data: {
      title: 'נגזרות', summary: 'סיכום בעברית.', sections: [{ heading: 'רעיון מרכזי', points: ['שיפוע המשיק.'] }],
      keyTerms: [], reminders: [], mode: 'detailed',
    } } });
  });
  await onboard(page);
  const group = page.getByRole('radiogroup', { name: en.settings.notesLanguage });

  await page.goto('/settings');
  await page.getByRole('button', { name: en.settings.notesLanguage }).click();
  await expect(group.getByRole('radio', { name: en.settings.sameAsApp })).toBeChecked();
  await group.getByRole('radio', { name: 'עברית' }).click();
  await expect(group.getByRole('radio', { name: 'עברית' })).toBeChecked();
  // The app itself stays in English.
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');

  await page.goto('/lectures/new');
  await page.getByRole('radio', { name: en.lectures.modes.document }).click();
  await page.getByRole('button', { name: en.lectures.doc.paste }).click();
  await page.getByPlaceholder(en.lectures.textPlaceholder).fill('Today we start derivatives. The derivative of a function at a point tells us how fast it is changing. '
    + 'Geometrically it is the slope of the tangent line. Problem set three is due on Sunday.');
  await page.getByRole('button', { name: en.lectures.create }).click();
  await expect(page.getByText('סיכום בעברית.')).toBeVisible();
  expect(locales).toEqual(['he']);

  // Back to "Same as app": the AI writes in English again.
  await page.goto('/settings');
  await page.getByRole('button', { name: en.settings.notesLanguage }).click();
  await group.getByRole('radio', { name: en.settings.sameAsApp }).click();
  await expect(group.getByRole('radio', { name: en.settings.sameAsApp })).toBeChecked();
  await page.goto('/lectures');
  await page.getByText('נגזרות').first().click();
  await page.getByRole('toolbar').getByRole('button', { name: en.lectures.options.title }).click();
  await page.getByRole('dialog', { name: en.lectures.options.title }).getByRole('button', { name: en.lectures.regenerate }).click();
  await expect.poll(() => locales).toEqual(['he', 'en']);
});
