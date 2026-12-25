import { readFile } from 'node:fs/promises';
import { test, expect, hasHorizontalOverflow, onboard } from './fixtures';
import { violations } from './axe';
import { MY_DATA_TEXTS } from '../../src/features/settings/myDataTexts';
import { EXAMPLE_LECTURES } from '../../shared/examples/lecture';

for (const locale of ['en', 'he', 'ar', 'ru'] as const) {
  test(`a student can take everything with them (${locale})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await onboard(page, { locale });
    const tx = MY_DATA_TEXTS[locale], l = EXAMPLE_LECTURES[locale];
    await page.evaluate((x) => localStorage.setItem('bw.lectures', JSON.stringify([x])), { id: 'x', source: 'text', status: 'ready', created_at: new Date().toISOString(), ...l });
    await page.goto('/settings');
    await page.getByRole('button', { name: tx.row }).click();
    const button = page.getByRole('button', { name: tx.button });
    await button.scrollIntoViewIfNeeded();
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/md-${locale}.png` });
    expect(await hasHorizontalOverflow(page)).toBe(false);
    await page.evaluate(() => window.scrollTo(0, 0));
    expect(await violations(page)).toEqual([]);
    const [file] = await Promise.all([page.waitForEvent('download'), button.click()]);
    expect(file.suggestedFilename()).toMatch(/^BrainWave \d{4}-\d\d-\d\d\.zip$/);
    // The zip isn't compressed, so what's in it can be read as it stands.
    const text = (await readFile(await file.path())).toString();
    for (const part of [`${tx.lectures}/`, `${tx.cards}/`, `${tx.everything}.json`, l.notes.summary.slice(0, 40), l.flashcards.cards[0].front]) expect(text).toContain(part);
    await expect(page.getByText(tx.done)).toBeVisible();
  });
}
