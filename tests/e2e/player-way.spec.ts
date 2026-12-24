import { expect, onboard, test } from './fixtures';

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
  test(`the name of the open place stays on its blue (${locale})`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await onboard(page, { locale });
    for (const path of ['/', '/learn', '/lectures', '/videos', '/podcasts']) {
      await page.goto(path);
      await expect(page.locator('.tab-item[aria-current] span')).toBeVisible();
      const out = await page.evaluate(() => {
        const range = document.createRange();
        range.selectNodeContents(document.querySelector('.tab-item[aria-current] span')!);
        const pill = document.querySelector('.tab-item[aria-current]')!, b = pill.getBoundingClientRect(), r = parseFloat(getComputedStyle(pill).borderTopLeftRadius);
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
