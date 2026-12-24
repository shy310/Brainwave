import { gzipSync } from 'node:zlib';
import { test, expect } from './fixtures';

/**
 * The first visit on a phone with slow internet. The app's code, its look and the student's language
 * must stay small; heavy tools (graphs, formulas, PDF reader) come only with the page that uses them.
 */
const LIMIT_KB = 290;

test('the first screen downloads little', async ({ page, request }) => {
  const files = new Set<string>();
  // Later, when the phone is idle, the app fetches the next pages ahead of time. That isn't part of the first screen.
  await page.addInitScript(() => { window.requestIdleCallback = () => 0; });
  page.on('request', (r) => { if (/\/assets\/.*\.(js|css)$/.test(r.url())) files.add(r.url()); });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.waitForLoadState('networkidle');

  let total = 0;
  const sizes: string[] = [];
  for (const url of files) {
    const kb = gzipSync(await (await request.get(url)).body()).length / 1024;
    total += kb;
    sizes.push(`${kb.toFixed(0)} kB ${url.split('/').pop()}`);
  }
  expect(total, sizes.join('\n')).toBeLessThan(LIMIT_KB);
  expect(sizes.join('\n')).not.toMatch(/katex|mathjs|pdf/i);
});

test('a new visitor waits once: Home isn’t downloaded, and Wave stays until the sign-in page is there', async ({ page }) => {
  await page.addInitScript(() => { window.requestIdleCallback = () => 0; });
  const files: string[] = [];
  page.on('request', (r) => files.push(r.url()));
  let arrive = () => {};
  const held = new Promise<void>((done) => { arrive = done; });
  await page.route(/SignInPage-.*\.js/, async (r) => { await held; await r.continue(); });
  await page.goto('/lectures?x=1');
  await expect(page.locator('#boot[data-on] img')).toBeVisible();
  arrive();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page).toHaveURL('/signin');
  expect(files.filter((f) => /HomePage|LecturesPage|AppShell/.test(f))).toEqual([]);
  // The page that was asked for isn't forgotten.
  expect(await page.evaluate(() => sessionStorage.getItem('bw.returnTo'))).toBe('/lectures?x=1');
});

test('nothing is fetched from other companies on the first visit', async ({ page, baseURL }) => {
  const outside: string[] = [];
  page.on('request', (r) => { if (/^https?:/.test(r.url()) && !r.url().startsWith(baseURL!)) outside.push(r.url()); });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.waitForLoadState('networkidle');
  expect(outside).toEqual([]);
});

for (const [lang, words, font] of [['en-US', 'en', 'latin'], ['he-IL', 'he', 'hebrew'], ['ar-EG', 'ar', 'arabic'], ['ru-RU', 'ru', 'cyrillic']] as const) {
  test(`the words and letters for the visitor's language start downloading at once (${words})`, async ({ browser }) => {
    const context = await browser.newContext({ locale: lang });
    const page = await context.newPage();
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', words);
    await expect(page.locator(`head link[rel="modulepreload"][href*="/${words}-"]`)).toHaveCount(1);
    await expect(page.locator(`head link[rel="preload"][as="font"][href*="rubik-${font}-"]`)).toHaveCount(1);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(errors).toEqual([]);
    await context.close();
  });
}
