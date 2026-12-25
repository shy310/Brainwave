import type { Page } from '@playwright/test';
import { LOCALES } from '../../shared/locales';
import { LINE_PARTS, LINE_ROUNDS, makeLineTask, type LineKind } from '../../shared/lines';
import { seeded } from '../../shared/numbers';
import { CODE_TEXTS } from '../../src/features/tutor/codeTexts';
import { LINES_TEXTS } from '../../src/features/game/linesTexts';
import { violations } from './axe';
import { expect, hasHorizontalOverflow, onboard, test } from './fixtures';

const en = LINES_TEXTS.en, SHOTS = process.env.SHOTS;
/** How this kind of program is written, without its numbers, and how far in each line stands. */
const plain = (s: string) => s.trim().replace(/\d+/g, '#');
const shape = async (page: Page) => makeLineTask((await page.getByTestId('task').getAttribute('data-kind')) as LineKind, seeded('any')).solution.map((l) => ({ text: plain(l), depth: (l.length - l.trimStart().length) / 4 }));
const tile = (page: Page, text: string | RegExp) => page.locator('[data-tile]').filter({ hasText: text }).first();
const tool = (page: Page, id: string) => page.locator(`[data-tool="${id}"]`);

/** Puts a program together from what the page shows. Lines that differ only in their numbers are found by trying. */
const solve = async (page: Page, tx = en) => {
  const want = await shape(page), kind = await page.getByTestId('task').getAttribute('data-kind');
  const numbers = ((await page.getByTestId('task').innerText()).match(/\d+/g) ?? []);
  const rows = [...numbers];
  for (const w of want) {
    const all = await page.locator('[data-tile]').allInnerTexts(), fits = all.map((t, i) => [t, i] as const).filter(([t]) => plain(t) === w.text);
    // Rows of stars, prices and what is taken away: the text says which number comes first.
    const right = fits.length < 2 ? fits[0] : kind === 'row' ? fits.find(([t]) => t === `row(${rows[0]})`)! : kind === 'child' ? fits.find(([t]) => t.endsWith(` ${numbers[w.depth === 1 ? 0 : 2]}`))! : fits.find(([t]) => !/x \+/.test(t))!;
    await page.locator('[data-tile]').nth(right[1]).click();
    const line = page.locator('[data-line][aria-pressed="true"]');
    await expect(line).toHaveText(right[0]);
    if (/^row\(\d/.test(right[0])) rows.shift();
    for (let d = Number(await line.getAttribute('data-depth')); d !== w.depth; d += d < w.depth ? 1 : -1) await tool(page, d < w.depth ? 'in' : 'out').click();
  }
  await page.locator('[data-run]').click();
  await expect(page.getByText(tx.right)).toBeVisible();
};

for (const part of LINE_PARTS) test(`five programs: ${part}`, async ({ page }) => {
  await onboard(page);
  await page.goto(`/play/lines?part=${part}`);
  for (let i = 0; i < LINE_ROUNDS; i++) {
    await solve(page);
    await page.getByRole('button', { name: i + 1 < LINE_ROUNDS ? en.onward : en.result }).click();
  }
  await expect(page.getByRole('heading', { name: en.done(LINE_ROUNDS, LINE_ROUNDS) })).toBeFocused();
  await page.getByRole('button', { name: en.then[part] }).click();
  await expect(page.getByTestId('task')).toBeVisible();
});

test('a wrong program says what it does, can be watched, gets help, and comes again', async ({ page }) => {
  await onboard(page);
  await page.goto('/play/lines?part=order');
  await tile(page, 'print(x)').click();
  await page.locator('[data-run]').click();
  await expect(page.getByTestId('told-why')).toContainText(en.nothing);
  await expect(page.getByTestId('told-why')).toContainText(CODE_TEXTS.en.stopped(1));
  await page.getByRole('button', { name: en.watch }).click();
  await page.getByTestId('watch').getByRole('button', { name: en.next }).click();
  await expect(page.getByTestId('told')).toContainText('NameError');
  await page.getByRole('button', { name: en.close }).click();
  await expect(page.getByRole('button', { name: en.watch })).toBeFocused();
  // Another wrong one: it prints, but not what was asked for.
  await page.locator('[data-line]').click();
  await tool(page, 'back').click();
  await tile(page, /^x = \d/).click();
  await tile(page, 'print(x)').click();
  await expect(page.getByRole('button', { name: en.help })).toHaveCount(0);
  await page.locator('[data-run]').click();
  await expect(page.getByTestId('told-why')).toContainText(en.other(1));
  await page.getByRole('button', { name: en.help }).click();
  await expect(page.locator('[data-line]')).toHaveText([/^x = \d/, /^x = x \+/, 'print(x)']);
  await expect(page.locator('[data-run]')).toBeFocused();
  await page.locator('[data-run]').click();
  await expect(page.getByRole('button', { name: en.onward })).toBeFocused();
  await page.getByRole('button', { name: en.onward }).click();
  for (let i = 1; i < LINE_ROUNDS; i++) { await solve(page); await page.getByRole('button', { name: en.onward }).click(); }
  await expect(page.getByText(en.again1)).toBeVisible();
  await solve(page);
  await page.getByRole('button', { name: en.result }).click();
  await expect(page.getByRole('heading', { name: en.done(4, 5) })).toBeVisible();
});

test('with the keyboard alone, from the topic about loops', async ({ page }) => {
  await onboard(page);
  await page.goto('/learn/topic/code-e46-t3');
  await page.locator('a[href="/play/lines?part=repeat"]').click();
  await expect(page.getByRole('radio', { name: en.parts.repeat })).toBeChecked();
  await tile(page, 'print(i)').focus();
  await page.keyboard.press('Enter');
  // The other line is next; it comes under the marked one, and is moved up with the arrows.
  await expect(tile(page, 'for i')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-run]')).toBeFocused();
  const loop = page.locator('[data-line]').filter({ hasText: 'for i' }), print = page.locator('[data-line]').filter({ hasText: 'print' });
  await loop.focus();
  await page.keyboard.press('ArrowUp');
  await expect(loop).toBeFocused();
  await expect(page.locator('[data-line]').first()).toHaveText(/for i/);
  await print.focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('ArrowRight');
  await expect(print).toHaveAttribute('data-depth', '1');
  await page.locator('[data-run]').press('Enter');
  await expect(page.getByText(en.right)).toBeVisible();
});

for (const locale of LOCALES) for (const width of [320, 390, 1280]) test(`fits and reads well (${locale}, ${width}px)`, async ({ page }) => {
  const tx = LINES_TEXTS[locale];
  await page.setViewportSize({ width, height: width === 1280 ? 720 : 640 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await onboard(page, { locale } as never);
  for (const part of ['make', 'choose'] as const) {
    await page.goto(`/play/lines?part=${part}`);
    const shot = async (n: string) => { if (SHOTS) { await page.waitForTimeout(500); await page.screenshot({ path: `${SHOTS}/${locale}-${width}-${part}-${n}.png`, fullPage: n === 'c' }); } };
    await page.getByTestId('task').waitFor();
    await shot('a');
    await page.locator('[data-tile]').first().click();
    await page.locator('[data-tile]').first().click();
    // From the top, so that nothing is half under the bar there.
    await page.evaluate(() => scrollTo(0, 0));
    if (part === 'make') expect(await violations(page)).toEqual([]);
    await page.locator('[data-run]').click();
    await expect(page.getByTestId('told-why')).toBeVisible();
    expect(await hasHorizontalOverflow(page)).toBe(false);
    await shot('b');
    if (part === 'make') expect(await violations(page)).toEqual([]);
    await page.reload();
    for (let i = 0; i < 3; i++) { await solve(page, tx); if (i < 2) await page.getByRole('button', { name: tx.onward }).click(); }
    expect(await hasHorizontalOverflow(page)).toBe(false);
    await shot('c');
    // No word of the four parts is cut off.
    expect(await page.getByRole('radiogroup').first().evaluate((el) => [...el.querySelectorAll('[role="radio"]')].filter((r) => r.scrollWidth > r.clientWidth + 1).map((r) => r.textContent))).toEqual([]);
  }
});
