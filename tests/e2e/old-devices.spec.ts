import { type Page } from '@playwright/test';
import { test, expect, onboard } from './fixtures';
import { en } from '../../src/i18n/en';
import { makePdf } from './pdf-fixture';

/**
 * The last iPhones and iPads that stay on iOS 15 (Safari 15.4 to 15.8), as far as Chromium can play them: what they don't have is taken
 * away. The build writes a pattern with a look behind as `new RegExp(…)`, so one that a library brought along is found here too.
 */
const oldDevice = (page: Page) => page.addInitScript(() => {
  const gone = (from: object, ...names: string[]) => names.forEach((n) => { Reflect.deleteProperty(from, n); });
  gone(Array.prototype, 'toSorted', 'toReversed', 'toSpliced', 'with');
  gone(Array, 'fromAsync');
  gone(Set.prototype, 'union', 'intersection', 'difference', 'isSubsetOf', 'isDisjointFrom');
  gone(Promise, 'withResolvers', 'try');
  gone(URL, 'parse', 'canParse');
  gone(Object, 'groupBy');
  gone(Map, 'groupBy');
  gone(AbortSignal, 'any', 'timeout');
  gone(Uint8Array.prototype, 'toBase64', 'toHex');
  gone(window, 'requestIdleCallback', 'cancelIdleCallback', 'OffscreenCanvas', 'scheduler', 'DecompressionStream');
  gone(ArrayBuffer.prototype, 'transferToFixedLength');
  const bitmap = window.createImageBitmap;
  window.createImageBitmap = ((from: ImageBitmapSource, how?: ImageBitmapOptions) => (how?.imageOrientation === 'from-image' ? Promise.reject(new TypeError('imageOrientation')) : bitmap(from, how))) as typeof bitmap;
  gone(Navigator.prototype, 'wakeLock');
  gone(CSS, 'highlights');
  gone(window, 'Highlight');
  const isOld = (source: unknown) => { if (/\(\?<[=!]/.test(String(source))) throw new SyntaxError('Invalid regular expression: invalid group specifier name'); };
  window.RegExp = new Proxy(RegExp, {
    construct: (R, args, self) => { isOld(args[0]); return Reflect.construct(R, args, self) as object; },
    apply: (R, self, args) => { isOld(args[0]); return Reflect.apply(R, self, args) as RegExp; },
  });
});

test.describe('on an iPad that stays on iOS 15', () => {
  test('the main pages work', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await oldDevice(page);
    await onboard(page);
    for (const path of ['/learn/topic/sci-h2-t3', '/lectures', '/words', '/videos/example-lights', '/videos/example-corner', '/podcasts/example', '/tutor', '/tutor/math?give=equations', '/tutor/code',
      '/grader', '/exams', '/calendar', '/play', '/play/lights', '/play/sides', '/play/where', '/groups', '/settings', '/search?q=derivative']) {
      await page.goto(path);
      await expect(page.getByRole('main').getByRole('heading').first(), path).toBeVisible();
      await expect(page.getByRole('alert'), path).toHaveCount(0);
    }
    expect(errors).toEqual([]);
  });

  test('words marked in the notes are seen, and can be tapped', async ({ page }) => {
    await oldDevice(page);
    await onboard(page);
    const th = en.lectures.highlights;
    const words = 'chain rule handles compositions, one after the other, as deep as they go, and it never minds how long the sentence about it gets';
    await page.evaluate((quote) => localStorage.setItem('bw.lectures', JSON.stringify([{ id: 'n', title: 'Calculus', source: 'text', language: 'auto', status: 'ready', duration_sec: 0,
      segments: [{ start: 0, text: 'x' }], slides_text: null, quiz: null, flashcards: null, created_at: '2026-11-20T10:00:00.000Z', updated_at: '',
      notes: { title: 'x', summary: 'Short.', mode: 'detailed', sections: [{ heading: 'Rules', points: [`The ${quote}`] }], keyTerms: [], reminders: [] },
      highlights: [{ id: 'h', block: 's0.0', quote, offset: 4, color: 'green', createdAt: 1 }] }])), words);
    await page.goto('/lectures/n');
    const green = page.locator('[data-painted=green]');
    await expect(green.first()).toBeVisible();
    // Over the words, also after the notes have risen into place.
    const off = () => page.evaluate(() => {
      const range = document.createRange();
      range.selectNodeContents(document.querySelector('[data-block="s0.0"]')!);
      return Math.abs([...range.getClientRects()].at(-1)!.bottom - [...document.querySelectorAll('[data-painted=green]')].at(-1)!.getBoundingClientRect().bottom);
    });
    await expect.poll(off).toBeLessThan(2);
    const lines = await green.count();
    expect(lines).toBeGreaterThan(1);
    // On a narrower screen the words take more lines, and the colour moves with them.
    await page.setViewportSize({ width: 320, height: 700 });
    await expect.poll(() => green.count()).toBeGreaterThan(lines);
    // Clear of the bar at the bottom; the scroll event passes first, because scrolling closes the toolbar.
    await green.nth(1).evaluate((el) => new Promise((done) => { el.scrollIntoView({ block: 'center', behavior: 'instant' }); requestAnimationFrame(() => requestAnimationFrame(done)); }));
    const box = (await green.nth(1).boundingBox())!;
    await page.mouse.click(box.x + 20, box.y + box.height / 2);
    await page.getByRole('button', { name: th.color(th.colors.pink) }).click();
    await expect(page.locator('[data-painted=pink]').first()).toBeVisible();
    await expect(green).toHaveCount(0);
  });

  test('a lecture from a PDF: notes with formulas and bold words, then its quiz', async ({ page }) => {
    await oldDevice(page);
    const scans: string[] = [];
    await page.route('**/api/ai/*', (route) => {
      if (!route.request().url().endsWith('imageText')) return route.fallback();
      scans.push((route.request().postDataJSON() as { input: { image: string } }).input.image);
      return route.fulfill({ json: { data: { text: 'Read from the picture.' } } });
    });
    await page.route('**/api/ai/lectureNotes', (route) => (route.request().method() === 'POST'
      ? route.fulfill({ json: { data: { title: 'Limits', summary: 'The **slope** is $2x$.', sections: [{ heading: 'H', points: ['It costs $5 or $6.'] }], keyTerms: [], reminders: [] } } })
      : route.fulfill({ status: 404, json: { error: 'no' } })));
    await onboard(page);
    await page.goto('/lectures/new');
    await page.getByRole('radio', { name: en.lectures.modes.document }).click();
    const chooser = page.waitForEvent('filechooser');
    await page.getByRole('button', { name: en.lectures.doc.choose }).click();
    await (await chooser).setFiles(makePdf(['Limits and continuity of functions', 'The derivative is the slope of the tangent', null]));
    await expect(page.getByText(en.lectures.pdfPages(3), { exact: true })).toBeVisible({ timeout: 15_000 });
    await page.getByRole('button', { name: en.lectures.makeNotes }).click();
    await expect(page.locator('strong', { hasText: 'slope' }).first()).toBeVisible({ timeout: 15_000 });
    await expect(page.locator('.katex').first()).toBeVisible();
    await expect(page.getByText('It costs $5 or $6.').first()).toBeVisible();
    expect(scans).toHaveLength(1);

    // A photo from the camera.
    await page.goto('/lectures/new');
    await page.getByRole('radio', { name: en.lectures.modes.document }).click();
    const photo = page.waitForEvent('filechooser');
    await page.getByRole('button', { name: en.lectures.doc.choose }).click();
    await (await photo).setFiles({ name: 'board.png', mimeType: 'image/png', buffer: await page.screenshot() });
    await page.getByRole('button', { name: en.lectures.makeNotes }).click();
    await expect.poll(() => scans.length, { timeout: 15_000 }).toBe(2);
    expect(scans[1]).toMatch(/^data:image\/jpeg;base64,.{1000}/);
  });
});

for (const [locale, words] of [['en', 'This browser is too old'], ['he', 'הדפדפן הזה ישן מדי'], ['ar', 'هذا المتصفح قديم'], ['ru', 'Этот браузер слишком старый']] as const) {
  test(`a browser from before 2022 gets a clear message, not a page without design (${locale})`, async ({ page }) => {
    await page.addInitScript((l) => { localStorage.setItem('bw.locale', l); Reflect.deleteProperty(window, 'CSSLayerBlockRule'); }, locale);
    await page.goto('/');
    await expect(page.getByRole('alert')).toContainText(words);
    await expect(page.getByRole('button')).toHaveCount(0);
    await page.waitForTimeout(800);
    await expect(page.getByRole('alert')).toContainText(words);
  });
}

test('before Chrome 108 a sheet and the concept map keep their height', async ({ page, request }) => {
  await page.goto('/');
  const css = await page.locator('link[rel=stylesheet]').evaluateAll((all) => all.map((l) => (l as HTMLLinkElement).href));
  const text = (await Promise.all(css.map(async (href) => (await request.get(href)).text()))).join('');
  const heights = text.match(/[a-z-]+:[^;{}]*\ddvh[^;{}]*/g) ?? [];
  expect(heights.length).toBeGreaterThan(5);
  for (const h of heights) expect(text, h).toContain(`${h.replace(/dvh/g, 'vh')};${h}`);
});
