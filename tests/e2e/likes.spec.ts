import { expect, hasHorizontalOverflow, onboard, test } from './fixtures';
import { LIKES_TEXTS } from '../../src/features/media/likesTexts';
import { en } from '../../src/i18n/en';
import { he } from '../../src/i18n/he';
import { ar } from '../../src/i18n/ar';
import { ru } from '../../src/i18n/ru';

const DICT = { en, he, ar, ru };

for (const locale of ['en', 'he', 'ar', 'ru'] as const) {
  test(`examples from your world: said once, sent along, gone after signing out (${locale})`, async ({ page }) => {
    const sent: { likes?: string[] }[] = [];
    await page.route('**/api/ai/podcastScript', (r) => { sent.push((r.request().postDataJSON() as { input?: { likes?: string[] } }).input ?? r.request().postDataJSON() as { likes?: string[] }); return r.fulfill({ status: 503, json: { error: 'no' } }); });
    await page.setViewportSize({ width: 320, height: 720 });
    await onboard(page, { locale });
    const t = DICT[locale], tl = LIKES_TEXTS[locale];
    await page.goto('/podcasts');
    await page.locator('summary').filter({ hasText: tl.title }).click();
    const box = page.getByRole('textbox', { name: tl.title });
    await box.fill('Football, chess');
    await box.press('Enter');
    await expect(page.getByRole('button', { name: tl.remove('Football') })).toBeVisible();
    await expect(box).toBeFocused();
    await box.fill('a very long hobby that nobody can say in one breath');
    await page.getByRole('button', { name: tl.add, exact: true }).click();
    await expect(page.getByText(tl.full)).toBeVisible();
    expect(await hasHorizontalOverflow(page)).toBe(false);
    await page.getByRole('button', { name: tl.remove('chess') }).click();
    await expect(box).toBeFocused();

    await page.getByLabel(t.podcasts.promptLabel).fill('Why do seasons change?');
    await page.getByRole('button', { name: t.podcasts.create, exact: true }).click();
    await expect.poll(() => sent.length).toBeGreaterThan(0);
    expect(sent[0].likes).toEqual(['Football', 'a very long hobby that nobody can say in'.slice(0, 40).trim()]);

    // The same list in Settings; signing out removes it.
    await page.goto('/settings');
    await page.getByRole('button', { name: new RegExp(`^${tl.short}`) }).click();
    await page.getByRole('button', { name: tl.remove('Football') }).click();
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('bw.likes')!) as string[])).toHaveLength(1);
    await page.getByRole('button', { name: t.nav.signOut }).first().click();
    await expect(page).toHaveURL(/signin/);
    expect(await page.evaluate(() => localStorage.getItem('bw.likes'))).toBeNull();
  });
}
