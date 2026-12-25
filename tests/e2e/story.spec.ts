import type { Page } from '@playwright/test';
import { LOCALES } from '../../shared/locales';
import { STORY_PARTS, STORY_ROUNDS, planOf, type StoryKind } from '../../shared/story';
import { STORY_TEXTS } from '../../src/features/game/storyTexts';
import { violations } from './axe';
import { expect, hasHorizontalOverflow, onboard, test } from './fixtures';

const en = STORY_TEXTS.en;
const kindOf = async (page: Page) => (await page.getByTestId('story').getAttribute('data-kind')) as StoryKind;
/** The sum is worked out from what the page itself shows: the two numbers in the story and the picture. */
const OP: Record<string, string> = { both: '+', left: '−', part: '−', came: '−', gaveStart: '+', gotStart: '−', moreThan: '+', fewerThan: '−', gap: '−', moreTrap: '−', fewerTrap: '+', catchUp: '−', boxes: '×', share: '÷', pack: '÷', timesMore: '×', timesHow: '÷', timesTrap: '÷' };
const solve = async (page: Page, tx = en) => {
  const kind = await kindOf(page);
  await page.locator('[data-pic="right"]').click();
  await expect(page.getByRole('heading', { name: tx.askSum })).toBeFocused();
  await page.locator(`[data-op="${OP[kind]}"]`).click();
  await expect(page.getByTestId('answer')).toBeVisible();
  return kind;
};

for (const part of STORY_PARTS) test(`six stories: ${part}`, async ({ page }) => {
  await onboard(page);
  await page.goto(`/play/story?part=${part}`);
  for (let i = 0; i < STORY_ROUNDS; i++) {
    const kind = await solve(page), trap = planOf(kind).trap;
    if (trap) await expect(page.getByText(en.traps[trap])).toBeVisible();
    // The question mark has become the number.
    const [, value] = (await page.getByTestId('answer').innerText()).split('=');
    await expect(page.getByTestId('picture').getByText(value.trim(), { exact: true }).first()).toBeVisible();
    await page.getByRole('button', { name: i + 1 < STORY_ROUNDS ? en.next : en.result }).click();
  }
  await expect(page.getByRole('heading', { name: en.done(STORY_ROUNDS, STORY_ROUNDS) })).toBeFocused();
  await page.getByRole('button', { name: en.then[part] }).click();
  await expect(page.getByTestId('story')).toBeVisible();
});

test('a wrong picture says what it would tell, a wrong sum why it can’t be, and the story comes again', async ({ page }) => {
  await onboard(page);
  await page.goto('/play/story?part=compare');
  // The numbers stay hidden until the story is understood.
  await expect(page.getByTestId('story')).not.toHaveText(/\d/);
  await page.locator('[data-pic="longer"]').click();
  await expect(page.getByRole('status').filter({ hasText: /has more\. Read again/ })).toHaveCount(1); // on a phone it is seen in the picture itself
  await page.locator('[data-pic="onlyGap"]').click();
  await expect(page.getByRole('status').filter({ hasText: 'only the difference' })).toHaveCount(1);
  await page.locator('[data-pic="right"]').click();
  await expect(page.getByTestId('story')).toHaveText(/\d+.*\d+/);
  await page.locator('[data-op="−"]').click();
  await expect(page.getByText('the question mark has to be more')).toBeVisible();
  await page.locator('[data-op="+"]').click();
  await page.getByRole('button', { name: en.next }).click();
  for (let i = 1; i < STORY_ROUNDS; i++) { await solve(page); await page.getByRole('button', { name: en.next }).click(); }
  await expect(page.getByText(en.again1)).toBeVisible();
  expect(await solve(page)).toBe('moreThan');
  await page.getByRole('button', { name: en.result }).click();
  await expect(page.getByRole('heading', { name: en.done(5, 6) })).toBeVisible();
});

test('with the keyboard alone, and the topic about word problems leads here', async ({ page }) => {
  await onboard(page);
  await page.goto('/learn/topic/math-e13-t3');
  await page.locator('main a[href^="/play/story"]').first().click();
  await expect(page).toHaveURL(/part=join/);
  await page.locator('[data-pic="right"]').focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(page.locator('[data-op]:focus')).toHaveCount(1);
});

for (const locale of LOCALES) for (const [width, height] of [[320, 640], [390, 844], [1280, 720]] as const) test(`fits and reads well (${locale}, ${width}px)`, async ({ page }) => {
  test.setTimeout(90_000);
  const tx = STORY_TEXTS[locale];
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width, height });
  await page.addInitScript(([l, dark]) => { localStorage.setItem('bw.locale', l); if (dark) localStorage.setItem('bw.theme', 'dark'); }, [locale, width === 390 ? 'dark' : ''] as const);
  for (const part of STORY_PARTS) {
    await page.goto(`/play/story?part=${part}`);
    await page.locator('[data-pic]:not([data-pic="right"])').first().click();
    expect(await hasHorizontalOverflow(page)).toBe(false);
    if (part === 'groups') expect(await violations(page)).toEqual([]);
    for (let i = 0; i < STORY_ROUNDS; i++) {
      await solve(page, tx);
      expect(await hasHorizontalOverflow(page)).toBe(false);
      // No number is cut off by its bar.
      expect(await page.getByTestId('picture').locator('span').evaluateAll((all) => all.filter((e) => !e.children.length && e.textContent && e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent))).toEqual([]);
      await expect(page.getByRole('button', { name: tx.next })).toBeInViewport({ ratio: 1 });
      await expect(page.getByTestId('picture')).toBeInViewport({ ratio: 1 });
      if (part === 'compare' && i === 4) expect(await violations(page)).toEqual([]);
      await page.getByRole('button', { name: tx.next }).click();
    }
  }
});
