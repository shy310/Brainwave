import { test, expect, onboard } from './fixtures';

const PAGES = ['/learn', '/lectures', '/videos', '/podcasts', '/tutor', '/grader', '/practice', '/exams', '/calendar', '/play', '/groups', '/lectures/review', '/settings'];

for (const locale of ['en', 'he', 'ar', 'ru'] as const) {
  test(`titles, tabs and buttons never break in the middle of a word on a small phone (${locale})`, async ({ page }, info) => {
    test.skip(info.project.name !== 'mobile', 'about small phones');
    test.setTimeout(90_000);
    await page.setViewportSize({ width: 320, height: 640 });
    await onboard(page, { locale });
    const broken: string[] = [];
    for (const path of PAGES) {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
      broken.push(...await page.evaluate((at) => {
        const out: string[] = [];
        for (const title of document.querySelectorAll('main h1, main h2, main h3, .tab-bar a, main button, main a')) {
          const walk = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
          for (let node = walk.nextNode(); node; node = walk.nextNode()) {
            // Words, and the parts of a word around a hyphen (a line may end there).
            for (const m of (node.textContent ?? '').matchAll(/[^\s\-–—/·]+/g)) {
              const range = document.createRange();
              range.setStart(node, m.index); range.setEnd(node, m.index + m[0].length);
              const lines = new Set([...range.getClientRects()].filter((r) => r.width > 1).map((r) => Math.round(r.top / 12)));
              if (lines.size > 1) out.push(`${at}: ${m[0]}`);
            }
          }
        }
        return out;
      }, path));
    }
    expect(broken).toEqual([]);
  });
}
