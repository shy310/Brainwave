import { expect, test } from './fixtures';
import { student } from '../../scripts/walk/students';
import { MOON_TEXTS } from '../../src/features/game/moonTexts';
import { TRIP_TEXTS } from '../../src/features/game/tripTexts';
import { he } from '../../src/i18n/he';
import { ru } from '../../src/i18n/ru';

/** On a small phone the button a page is about can be seen without scrolling, above the tab bar. */
for (const [locale, t, width, height] of [['ru', ru, 360, 640], ['he', he, 390, 664]] as const) {
  test(`the main button is in sight on a short phone (${locale}, ${width}x${height})`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.addInitScript((d) => { if (!localStorage.getItem('bw.demoUser')) for (const [k, v] of Object.entries(d)) localStorage.setItem(k, v); }, student(locale, 'light'));
    for (const [path, name] of [['/practice', t.weak.start], ['/exams/ex1', t.exams.start], ['/play/moon', MOON_TEXTS[locale].start], ['/play/trip', TRIP_TEXTS[locale].watch]] as const) {
      await page.goto(path);
      const button = page.getByRole('button', { name, exact: true }).first();
      await expect(button).toBeVisible();
      // Not only inside the window: nothing lies over it.
      await expect.poll(() => button.evaluate((el) => {
        const r = el.getBoundingClientRect(), hit = (y: number) => el.contains(document.elementFromPoint(r.left + r.width / 2, y));
        return hit(r.top + 6) && hit(r.bottom - 6);
      }), { message: path }).toBe(true);
    }
  });
}
