import { expect, hasHorizontalOverflow, onboard, test } from './fixtures';
import { violations } from './axe';
import { HANDS_TEXTS } from '../../src/features/videos/handsTexts';
import { LIGHTS_TEXTS } from '../../src/features/game/lightsTexts';
import { FIND_TEXTS } from '../../src/features/search/findTexts';

for (const locale of ['en', 'he', 'ar', 'ru'] as const) {
  test(`after a lesson: its own circuit on the bench, its own program in the workspace (${locale})`, async ({ page }) => {
    const tx = HANDS_TEXTS[locale];
    await page.setViewportSize({ width: 320, height: 700 });
    await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: locale === 'ar' ? 'dark' : 'light' });
    await onboard(page, { locale });
    // The student has built something before.
    await page.evaluate(() => localStorage.setItem('bw.lights', JSON.stringify({ mode: 'guess', right: [], circuit: '3V: A=10 + B=10 + C=10', dares: [] })));

    await page.goto('/videos/example-lights');
    const you = page.getByRole('region', { name: tx.title });
    await expect(you).toBeVisible();
    expect(await hasHorizontalOverflow(page)).toBe(false);
    expect(await violations(page)).toEqual([]);
    await you.getByRole('link', { name: tx.circuit[0] }).click();
    const board = page.getByTestId('board');
    await expect(board).toHaveAttribute('data-circuit', /\|/);
    await expect(board).toBeInViewport();
    const theirs = await board.getAttribute('data-circuit');
    await page.getByRole('button', { name: LIGHTS_TEXTS[locale].acts.out }).click();
    await expect(board).toHaveAttribute('data-circuit', / out/);
    // Back over the lesson's circuit to what the student had.
    await page.getByRole('button', { name: LIGHTS_TEXTS[locale].undo }).click();
    await expect(board).toHaveAttribute('data-circuit', theirs!);
    await page.getByRole('button', { name: LIGHTS_TEXTS[locale].undo }).click();
    await expect(board).toHaveAttribute('data-circuit', '3V: A=10 + B=10 + C=10');

    await page.goto('/videos/example-loop');
    await page.getByRole('region', { name: tx.title }).getByRole('link', { name: tx.code[0] }).click();
    await expect(page).toHaveURL(/\/tutor\/code$/);
    const code = () => page.evaluate(() => (JSON.parse(localStorage.getItem('bw.codeBoard') ?? '{}') as { code?: string }).code);
    await expect.poll(code).toContain('for ');

    // A program the student wrote is not replaced without asking.
    await page.goto('/api/health');
    await page.evaluate(() => localStorage.setItem('bw.codeBoard', JSON.stringify({ code: 'mine = 1\nprint(mine)', typed: [] })));
    await page.goto('/videos/example-loop');
    await page.getByRole('region', { name: tx.title }).getByRole('link', { name: tx.code[0] }).click();
    await expect(page.getByText(FIND_TEXTS[locale].stillCode)).toBeVisible();
    expect(await code()).toBe('mine = 1\nprint(mine)');
    await page.getByRole('button', { name: FIND_TEXTS[locale].keep }).click();
    await expect(page.getByText(FIND_TEXTS[locale].stillCode)).toBeHidden();
    expect(await code()).toBe('mine = 1\nprint(mine)');
  });
}
