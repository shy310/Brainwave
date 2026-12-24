import type { Page } from '@playwright/test';
import { CASE_IDS, caseOf, type CaseId } from '../../shared/pushGame';
import { en } from '../../src/i18n/en';
import { PUSH_TEXTS } from '../../src/features/game/pushTexts';
import { violations } from './axe';
import { expect, hasHorizontalOverflow, onboard, test } from './fixtures';

const tx = PUSH_TEXTS.en;
const board = (page: Page) => page.getByTestId('board');
const open = async (page: Page) => caseOf(await board(page).getAttribute('data-case') as CaseId);
const answer = (page: Page, a: string) => page.locator(`[data-answer="${a}"]`).click();

test('Push and pull: say what happens next, then see it', async ({ page }) => {
  await onboard(page);
  await page.goto('/play');
  await page.getByRole('link', { name: new RegExp(en.game.push.name) }).click();
  await page.getByRole('radio', { name: en.game.numbers.levels.hard }).click();
  let missed = '';
  for (let i = 0; i < 5; i++) {
    await expect(page.getByText(tx.step(i + 1, 5))).toBeVisible();
    const c = await open(page), names = board(page).getByTestId('force-name');
    // "Which force is stronger?" doesn't show the arrows before the answer.
    await expect(names).toHaveCount(c.ask === 'wins' ? 0 : c.pushed.forces.length);
    await expect(board(page).getByTestId('net')).toHaveCount(0);
    if (!i) missed = c.id;
    await answer(page, i ? c.answer : c.options.find((o) => o !== c.answer)!);
    // The arrows, and what they add up to.
    await expect(names).toHaveCount(c.pushed.forces.length + 1);
    await expect(board(page).getByTestId('net')).toBeVisible();
    await expect(page.getByRole('status').filter({ hasText: i ? tx.right : tx.wrong })).toContainText(tx.but[c.id]!);
    // The answer is about the picture, so the picture is still there, and so is the way on.
    await expect(page.getByRole('button', { name: i < 4 ? tx.next : tx.finish })).toBeFocused();
    await expect(board(page)).toBeInViewport({ ratio: 0.95 });
    await page.getByRole('button', { name: i < 4 ? tx.next : tx.finish }).click();
  }
  await expect(page.getByRole('heading', { name: tx.over(4, 5) })).toBeFocused();
  await expect(page.getByText(tx.but[missed as CaseId]!)).toBeVisible();
  await expect(page.getByRole('link', { name: tx.lesson })).toHaveAttribute('href', '/videos/example-push');
  const right = await page.evaluate(() => JSON.parse(localStorage.getItem('bw.push')!).right as string[]);
  expect(right).toHaveLength(4);
  // What was wrong is asked again.
  await page.getByRole('button', { name: tx.more }).click();
  const again = new Set<string>();
  for (let i = 0; i < 5; i++) { const c = await open(page); again.add(c.id); await answer(page, c.answer); await page.getByRole('button', { name: i < 4 ? tx.next : tx.finish }).click(); }
  expect(again.has(missed)).toBe(true);
  // The level stays after a reload.
  await page.reload();
  await expect(page.getByRole('radio', { name: en.game.numbers.levels.hard })).toBeChecked();
});

test('Push and pull works from the keyboard and says the forces to a screen reader', async ({ page }) => {
  await onboard(page);
  await page.addInitScript((right) => localStorage.setItem('bw.push', JSON.stringify({ level: 'easy', right })), CASE_IDS.filter((x) => x !== 'bike'));
  await page.goto('/play/push');
  // The only one not known yet comes first.
  await expect(board(page)).toHaveAttribute('data-case', 'bike');
  await expect(board(page)).toContainText(/Pedals, .*20 N.*, to the right; Air, .*20 N.*, to the left/);
  await page.getByRole('button', { name: tx.moves.steady }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: tx.next })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 2 })).toBeFocused();
});

for (const [locale, level] of [['he', 'hard'], ['ar', 'medium'], ['ru', 'hard']] as const) test(`Push and pull fits a small phone and can be read by everyone (${locale}, ${level})`, async ({ page }) => {
  await onboard(page, { locale });
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: locale === 'ru' ? 'dark' : 'light' });
  await page.setViewportSize({ width: 320, height: 640 });
  await page.addInitScript((l) => { if (!localStorage.getItem('bw.push')) localStorage.setItem('bw.push', JSON.stringify({ level: l, right: [] })); }, level);
  await page.goto('/play/push');
  const x = PUSH_TEXTS[locale];
  for (let i = 0; i < 5; i++) {
    const c = await open(page);
    await answer(page, c.answer);
    await page.waitForTimeout(400);
    expect(await hasHorizontalOverflow(page)).toBe(false);
    const names = await board(page).getByTestId('force-name').evaluateAll((els) => els.map((el) => { const r = el.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }));
    const frame = await board(page).evaluate((el) => { const r = el.getBoundingClientRect(); return [r.left, r.right]; });
    names.forEach((a, k) => {
      expect(a[0], c.id).toBeGreaterThanOrEqual(frame[0]); expect(a[2], c.id).toBeLessThanOrEqual(frame[1]);
      names.slice(k + 1).forEach((b) => expect(a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3], `${c.id}: names touch`).toBe(false));
    });
    if (!i) expect(await violations(page)).toEqual([]);
    await page.getByRole('button', { name: i < 4 ? x.next : x.finish }).click();
  }
  await expect(page.getByRole('heading', { name: x.over(5, 5) })).toBeVisible();
  expect(await violations(page)).toEqual([]);
});
