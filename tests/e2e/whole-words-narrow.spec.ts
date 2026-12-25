import { test, expect, hasHorizontalOverflow } from './fixtures';
import { brokenWords } from '../../scripts/walk/broken';
import { student } from '../../scripts/walk/students';

// 320 px: a small phone, or a bigger one with everything enlarged. A narrow box used to cut words in two ("Scienc-e", "remi-nder").
const PAGES = ['/', '/play/sides', '/lectures/study', '/lectures/schedule', '/learn/course/science-high910', '/learn/course/math-high910', '/learn/topic/sci-h-t3/quiz', '/exams/ex1'];

for (const locale of ['en', 'he', 'ar', 'ru'] as const) {
  test(`at 320 px no word is cut in two and nothing scrolls sideways (${locale})`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.addInitScript((data) => { for (const [k, v] of Object.entries(data)) localStorage.setItem(k, v); }, student(locale, 'light'));
    for (const path of PAGES) {
      await page.goto(path);
      await expect(page.locator('main h1').first()).toBeAttached();
      await page.evaluate(() => document.fonts.ready);
      await expect.poll(() => brokenWords(page), { message: path }).toEqual([]);
      expect(await hasHorizontalOverflow(page), path).toBe(false);
    }
  });
}
