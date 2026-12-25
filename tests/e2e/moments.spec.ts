import type { Page } from '@playwright/test';
import { LOCALES } from '../../shared/locales';
import { PODCAST_EXAMPLES } from '../../shared/examples/podcasts';
import { MOMENT_TEXTS } from '../../src/features/podcasts/momentTexts';
import { violations } from './axe';
import { expect, hasHorizontalOverflow, onboard, test } from './fixtures';

const en = MOMENT_TEXTS.en, LINES = PODCAST_EXAMPLES.en.lines;
/** A long line in the middle of a chapter: time enough to press something while it plays. */
const LONG = LINES.findIndex((l, i) => i > 1 && !l.chapter && !LINES[i - 1].chapter && l.text.length > 90 && LINES[i + 1]?.pace !== 'think');
const open = async (page: Page, line = LONG) => {
  await onboard(page);
  await page.goto('/podcasts/example');
  await page.getByRole('button', { name: `Play from here: ${LINES[line].text}` }).click();
};
const go = (page: Page) => page.getByTestId('go');
const list = (page: Page) => page.getByTestId('moments');

test('on the way: mark something with one tap, and take it up afterwards', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: en.go }).click();
  await expect(go(page).getByText(LINES[LONG].text)).toBeVisible();
  await page.waitForTimeout(2000);
  await go(page).getByRole('button', { name: en.mark }).click();
  await expect(go(page).getByRole('button', { name: en.marked })).toBeVisible();
  // It keeps playing; nothing is interrupted.
  await expect(go(page).getByRole('button', { name: 'Pause' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(go(page)).toHaveCount(0);
  await expect(list(page).getByRole('heading', { name: 'You marked a moment' })).toBeVisible();
  await expect(list(page)).toContainText(LINES[LONG].text);
  await expect(list(page)).toContainText(LINES[LONG - 1].text);
  // Still there next time, until it's clear.
  await page.reload();
  await list(page).getByRole('button', { name: en.got }).click();
  await expect(list(page)).toContainText(en.gone);
  await page.reload();
  await expect(page.getByTestId('player')).toBeVisible();
  await expect(list(page)).toHaveCount(0);
});

test('a tap right after a new line began means the line before', async ({ page }) => {
  await open(page);
  await page.keyboard.press('m');
  await expect.poll(() => page.evaluate(() => localStorage.getItem('bw.moments.example.en'))).toBe(`[${LONG - 1}]`);
});

test('hearing it again doesn’t move the episode, and only one voice speaks', async ({ page }) => {
  await onboard(page);
  await page.evaluate((i) => { localStorage.setItem('bw.moments.example.en', `[${i}]`); localStorage.setItem('bw.listen.example.en', '4'); }, LONG);
  await page.goto('/podcasts/example');
  await expect(page.getByRole('slider')).toHaveValue('4');
  await list(page).getByRole('button', { name: en.hear }).click();
  await expect(list(page).getByRole('button', { name: en.stop })).toBeVisible();
  await expect(page.getByRole('slider')).toHaveValue('4');
  await page.getByTestId('player').getByRole('button', { name: 'Play', exact: true }).click();
  await expect(list(page).getByRole('button', { name: en.hear })).toBeVisible();
  await expect(page.getByRole('slider')).toHaveValue('4');
});

test('"Explain it" gives the tutor the marked part', async ({ page }) => {
  let focus = '';
  await page.route('**/api/ai/tutor', (route) => { focus = (route.request().postDataJSON() as { input: { material: { focus: string } } }).input.material.focus; return route.fulfill({ contentType: 'text/event-stream', body: 'data: {"text":"Think of it like this."}\n\ndata: [DONE]\n\n' }); });
  await onboard(page);
  await page.evaluate((i) => localStorage.setItem('bw.moments.example.en', `[${i}]`), LONG);
  await page.goto('/podcasts/example');
  await list(page).getByRole('button', { name: en.explain }).click();
  await page.getByRole('button', { name: 'Explain this part more simply' }).click();
  await expect(page.getByText('Think of it like this.')).toBeVisible();
  expect(focus).toContain(LINES[LONG].text);
});

test('headphone buttons mark and repeat on the go, and skip as usual otherwise', async ({ page }) => {
  await page.addInitScript(() => {
    const all: Record<string, (() => void) | null> = {};
    (window as unknown as { headphones: typeof all }).headphones = all;
    navigator.mediaSession.setActionHandler = (a, h) => { all[a] = h as (() => void) | null; };
  });
  const press = (a: string) => page.evaluate((x) => (window as unknown as { headphones: Record<string, () => void> }).headphones[x](), a);
  await open(page);
  await press('nexttrack');
  await expect(page.getByRole('slider')).toHaveValue(String(LONG + 1));
  expect(await page.evaluate(() => localStorage.getItem('bw.moments.example.en'))).toBeNull();
  await page.getByRole('button', { name: en.go }).click();
  await press('nexttrack');
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('bw.moments.example.en') ?? '[]').length)).toBe(1);
  await press('previoustrack');
  await expect(go(page).getByRole('button', { name: 'Pause' })).toBeVisible();
});

test('a saved episode says how much is marked in it', async ({ page }) => {
  await page.route('**/api/ai/podcastScript', (route) => route.fulfill({ json: { data: PODCAST_EXAMPLES.en } }));
  await onboard(page);
  await page.goto('/podcasts');
  await page.locator('#media-prompt').fill('Studying');
  await page.getByRole('button', { name: 'Make the episode' }).click();
  await page.getByRole('button', { name: `Play from here: ${LINES[LONG].text}` }).click();
  await page.waitForTimeout(500);
  await page.getByTestId('player').getByRole('button', { name: en.mark }).click();
  await page.goto('/podcasts');
  await expect(page.getByText('You marked a moment')).toBeVisible();
});

for (const locale of LOCALES) for (const [width, height] of [[320, 568], [844, 390]])
  test(`[${locale}, ${width}x${height}] every big button is on the screen, also while the hosts wait for an answer`, async ({ page }) => {
    const tx = MOMENT_TEXTS[locale], script = PODCAST_EXAMPLES[locale], asked = script.lines.findIndex((l) => l.guess) - 1;
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await onboard(page, { locale });
    await page.evaluate(([l, i]) => { localStorage.setItem(`bw.listen.example.${l}`, i); localStorage.setItem('bw.podcastRate', '2'); }, [locale, String(asked)]);
    await page.goto('/podcasts/example');
    await page.getByRole('button', { name: tx.go, exact: true }).click();
    const fits = async () => { for (const name of [tx.again, tx.mark]) await expect(go(page).getByRole('button', { name, exact: true })).toBeInViewport({ ratio: 1 }); expect(await hasHorizontalOverflow(page)).toBe(false); };
    await fits();
    await expect(go(page).getByRole('group')).toBeVisible({ timeout: 20_000 });
    await fits();
    expect(await violations(page)).toEqual([]);
  });
