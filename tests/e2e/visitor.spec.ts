import { expect, hasHorizontalOverflow, test } from './fixtures';
import { violations } from './axe';
import { LOCALES } from '../../shared/locales';
import { TRY_TEXTS } from '../../src/features/auth/tryTexts';
import { PILL_LESSON } from '../../shared/examples/pill';
import { en } from '../../src/i18n/en';
import { he } from '../../src/i18n/he';
import { ar } from '../../src/i18n/ar';
import { ru } from '../../src/i18n/ru';

const DICT = { en, he, ar, ru };
const SHOTS = process.env.SHOTS;

for (const locale of LOCALES) test(`a visitor tries a lesson, a podcast and a game without an account (${locale})`, async ({ page }) => {
  const t = DICT[locale], tx = TRY_TEXTS[locale];
  const asked: string[] = [];
  page.on('request', (r) => { if (/\/api\/(?!health)/.test(r.url())) asked.push(r.url()); });
  await page.addInitScript((l) => localStorage.setItem('bw.locale', l), locale);
  await page.setViewportSize({ width: 360, height: 740 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.getByRole('button', { name: tx.jump }).click();
  await expect(page.getByRole('heading', { name: tx.title })).toBeInViewport();
  await expect(page.locator('#try li')).toHaveCount(6);
  expect(await hasHorizontalOverflow(page)).toBe(false);
  if (SHOTS) { await page.waitForTimeout(900); await page.screenshot({ path: `${SHOTS}/${locale}-land.png` }); }

  await page.locator('#try').getByRole('link', { name: tx.pill }).click();
  await expect(page.getByRole('heading', { level: 1, name: PILL_LESSON[locale].title })).toBeVisible();
  await expect(page.getByTestId('stage')).toBeVisible();
  // Nothing that needs an account is offered here.
  await expect(page.getByRole('button', { name: t.videos.ask })).toHaveCount(0);
  await expect(page.getByRole('button', { name: t.report.open })).toHaveCount(0);
  await expect(page.getByRole('navigation', { name: t.nav.main })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: tx.next, exact: true })).toHaveCount(1);
  expect(await violations(page)).toEqual([]);
  expect(await hasHorizontalOverflow(page)).toBe(false);
  if (SHOTS) { await page.waitForTimeout(900); await page.screenshot({ path: `${SHOTS}/${locale}-video.png`, fullPage: true }); }

  await page.goto('/podcasts/example-pump');
  await expect(page.getByRole('heading', { level: 1, name: tx.pump })).toBeVisible();
  await expect(page.getByRole('button', { name: t.podcasts.hand.raise })).toHaveCount(0);
  if (SHOTS) { await page.waitForTimeout(900); await page.screenshot({ path: `${SHOTS}/${locale}-pod.png`, fullPage: true }); }
  // Back to the other podcasts: those need an account, so more to try is shown instead.
  await page.getByRole('link', { name: t.podcasts.title, exact: true }).click();
  await expect(page).toHaveURL(/\/signin#try$/);
  await expect(page.getByRole('heading', { name: tx.title })).toBeInViewport();

  await page.getByRole('link', { name: tx.all }).click();
  await expect(page.locator('a[href^="/play/"]')).toHaveCount(22);
  await expect(page.getByText(t.game.subtitle)).toHaveCount(0);
  await expect(page.getByRole('alert')).toHaveCount(0);
  await page.locator('a[href="/play/clock"]').click();
  await expect(page.getByTestId('clock')).toBeVisible();
  expect(asked).toEqual([]);
  // Nothing was counted for somebody who isn't there.
  expect(await page.evaluate(() => localStorage.getItem('bw.studyDays'))).toBeNull();
});

test('after making an account, the student is back where they were', async ({ page }) => {
  await page.goto('/play/moths');
  await expect(page.locator('[data-moth]').first()).toBeVisible();
  await page.getByRole('link', { name: en.auth.signUp }).click();
  await expect(page).toHaveURL(/\/signin#start$/);
  await expect(page.locator('#start')).toBeInViewport();
  await page.locator('#start').getByRole('button').click();
  await page.getByRole('textbox').fill('Maya');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/play\/moths$/);
  // In the app now, not in the visitors' frame. (Not the main menu with its study tools: on a phone a game hides it.)
  await expect(page.locator('[data-moth]').first()).toBeVisible();
  await expect(page.getByRole('banner').getByRole('button', { name: en.nav.account })).toBeVisible();
  await expect(page.getByRole('link', { name: en.auth.signUp })).toHaveCount(0);
});

test('an example is sent to a friend: the link is copied where nothing can share', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.addInitScript(() => Object.defineProperty(navigator, 'share', { value: undefined }));
  for (const path of ['/videos/example-pill', '/podcasts/example-pump']) {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(path);
    await page.getByRole('button', { name: 'Send to a friend' }).click();
    await expect(page.getByText('It opens without an account')).toBeInViewport({ ratio: 1 });
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(new URL(path, page.url()).href);
  }
});

test('a page that needs an account still asks for one', async ({ page }) => {
  await page.goto('/lectures');
  await expect(page).toHaveURL(/\/signin$/);
  await page.goto('/play/fingers?lecture=abc');
  await expect(page).toHaveURL(/\/signin$/);
});

for (const locale of LOCALES) test(`the way to an account stays on one line on every phone (${locale})`, async ({ page }) => {
  await page.addInitScript((l) => localStorage.setItem('bw.locale', l), locale);
  await page.goto('/play/ten');
  const join = page.locator('header').getByRole('link', { name: DICT[locale].auth.signUp });
  await expect(join).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  for (const width of [320, 360, 375, 390, 412, 440, 768]) {
    await page.setViewportSize({ width, height: 740 });
    const lines = () => join.evaluate((el) => { const r = document.createRange(); r.selectNodeContents(el); return new Set([...r.getClientRects()].map((b) => Math.round(b.top))).size; });
    await expect.poll(lines, `${width} px`).toBe(1);
    expect(await hasHorizontalOverflow(page), `${width} px`).toBe(false);
    await expect(page.locator('header').getByRole('link', { name: 'BrainWave' })).toBeVisible();
  }
});
