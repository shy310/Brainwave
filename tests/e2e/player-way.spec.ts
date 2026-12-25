import { expect, onboard, test } from './fixtures';
import { en } from '../../src/i18n/en';
import { he } from '../../src/i18n/he';
import { ar } from '../../src/i18n/ar';
import { ru } from '../../src/i18n/ru';

const DICT = { en, he, ar, ru };

/** Players look the same in every language: time runs to the right, and "play" points there. */
for (const locale of ['en', 'he', 'ar'] as const) {
  test(`the lesson and podcast players run to the right (${locale})`, async ({ page }) => {
    await onboard(page, { locale });
    for (const path of ['/videos/example-lights', '/podcasts/example']) {
      await page.goto(path);
      const bar = page.locator('.lesson-bar');
      await expect(bar).toBeVisible();
      const box = (await bar.boundingBox())!;
      await bar.click({ position: { x: box.width * 0.9, y: box.height / 2 } });
      const at = await bar.evaluate((el: HTMLInputElement) => Number(el.value) / Number(el.max));
      expect(at, `${path}: a tap near the right end is near the end`).toBeGreaterThan(0.7);
      await bar.focus();
      await bar.press('ArrowLeft');
      expect(await bar.evaluate((el: HTMLInputElement) => Number(el.value) / Number(el.max)), 'left goes back').toBeLessThan(at);
      // No play sign anywhere is mirrored.
      expect(await page.evaluate(() => [...document.querySelectorAll('main svg')].filter((x) => new DOMMatrix(getComputedStyle(x).transform).a < 0 && x.closest('button')?.querySelector('svg') === x && /play|נגן|شغ|تشغيل/i.test(x.closest('button')!.getAttribute('aria-label') ?? '')).length)).toBe(0);
    }
  });
}

for (const locale of ['en', 'he', 'ar', 'ru'] as const) {
  test(`the name of the open place stays in its place in the bar (${locale})`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await onboard(page, { locale });
    for (const path of ['/', '/learn', '/lectures', '/videos', '/podcasts']) {
      await page.goto(path);
      // Videos and podcasts are behind "Study tools" on a phone, so that one is lit there.
      await expect(page.locator('.tab-bar :is(a[aria-current], [data-here]) span').filter({ visible: true })).toHaveCount(1);
      const out = await page.evaluate(() => {
        const pill = [...document.querySelectorAll<HTMLElement>('.tab-bar :is(a[aria-current], [data-here])')].find((e) => e.offsetParent && e.getBoundingClientRect().width)!;
        const range = document.createRange();
        range.selectNodeContents(pill.querySelector('span')!);
        const b = pill.getBoundingClientRect(), r = parseFloat(getComputedStyle(pill).borderTopLeftRadius);
        return [...range.getClientRects()].map((t) => {
          // Where the lowest letters end: how far the corner comes in at that height.
          const low = Math.max(0, r - (b.bottom - (t.bottom - t.height * 0.25))), corner = r - Math.sqrt(r * r - Math.min(r, low) ** 2);
          return Math.max(b.left + corner - t.left, t.right - (b.right - corner));
        }).reduce((a, x) => Math.max(a, x), -99);
      });
      expect(out, path).toBeLessThanOrEqual(0.5);
    }
  });
}

for (const locale of ['en', 'he', 'ar', 'ru'] as const) {
  test(`a lesson's picture and its controls are in sight together on a phone, also with a long title (${locale})`, async ({ page }) => {
    // The height that is left on a phone while the browser shows its bars.
    await page.setViewportSize({ width: 390, height: 664 });
    await onboard(page, { locale });
    for (const id of ['example', 'example-seasons', 'example-peas']) {
      await page.goto(`/videos/${id}`);
      const bar = page.locator('.lesson-bar');
      await expect(bar).toBeInViewport({ ratio: 1 });
      // The row with "play" is right below the bar, and nothing lies over it.
      const box = (await bar.boundingBox())!;
      const free = await page.evaluate(([x, y]) => Boolean(document.elementFromPoint(x, y)?.closest('main')), [box.x + box.width / 2, box.y + box.height + 40]);
      expect(free).toBe(true);
      expect(box.y + box.height + 60).toBeLessThan(664);
    }
  });
}

for (const [locale, width, height] of [['en', 390, 664], ['he', 390, 664], ['ar', 360, 640], ['ru', 360, 640]] as const) {
  test(`play is in sight when an episode opens on a phone (${locale}, ${width}x${height})`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await onboard(page, { locale });
    await page.goto('/podcasts/example');
    const press = page.getByTestId('player').getByRole('button', { name: DICT[locale].podcasts.play, exact: true });
    await expect(press).toBeInViewport({ ratio: 1 });
    const box = (await press.boundingBox())!;
    expect(await page.evaluate(([x, y]) => Boolean(document.elementFromPoint(x, y)?.closest('[data-testid=player]')), [box.x + box.width / 2, box.y + box.height - 4])).toBe(true);
  });
}

for (const [locale, width, height] of [['en', 390, 664], ['ru', 320, 568]] as const) {
  test(`the main button of a page is in sight on a short phone (${locale}, ${width}x${height})`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await onboard(page, { locale });
    // The dice stay at hand while the runners are watched, also at the top of the page.
    await page.goto('/play/luck');
    const lanes = page.getByTestId('lanes');
    await lanes.locator('[data-runner="6"]').click();
    const press = page.getByTestId('throw').getByRole('button');
    await press.click();
    await expect(press).toBeInViewport({ ratio: 1 });
    const bar = (await page.getByTestId('throw').boundingBox())!;
    const total = (await page.getByTestId('throw').locator('.tabular-nums').boundingBox())!;
    expect(total.x + total.width, 'the sum stays inside its bar').toBeLessThanOrEqual(bar.x + bar.width);
    if (height < 600) return;
    for (const [path, name] of [['/learn/topic/sci-h-t3/quiz', DICT[locale].quiz.start], ['/tutor/math', DICT[locale].tutor.board.start]] as const) {
      await page.goto(path);
      const button = page.getByRole('button', { name, exact: true });
      await expect(button).toBeInViewport({ ratio: 1 });
      const box = (await button.boundingBox())!;
      expect(await page.evaluate(([x, y]) => Boolean(document.elementFromPoint(x, y)?.closest('main')), [box.x + box.width / 2, box.y + box.height - 6]), path).toBe(true);
    }
  });
}
