import type { Page } from '@playwright/test';
import { expect, onboard, test } from './fixtures';
import { en } from '../../src/i18n/en';
import { ru } from '../../src/i18n/ru';
import { ar } from '../../src/i18n/ar';

// A small laptop has 1366 x 768 pixels; with the browser's own bars about 640 are left for a page.
test.use({ viewport: { width: 1366, height: 640 }, isMobile: false, hasTouch: false });

const inSight = async (page: Page, what: ReturnType<Page['locator']>) => { await expect(what).toBeVisible(); await expect(what).toBeInViewport({ ratio: 1 }); expect(await page.evaluate(() => scrollY)).toBe(0); };

for (const locale of ['en', 'ru', 'ar'] as const) {
  test(`on a low laptop the button that starts a thing is there without scrolling (${locale})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await onboard(page, { locale });
    await page.goto('/videos/example-moon');
    await inSight(page, page.getByTestId('stage'));
    await page.goto('/podcasts/example');
    await inSight(page, page.getByTestId('player').locator('button.size-16'));
    await page.goto('/play/trip');
    await inSight(page, page.getByTestId('graph'));
    await page.goto('/play/push');
    await inSight(page, page.locator('main button').last());
    await page.goto('/play/luck');
    await inSight(page, page.getByTestId('throw').getByRole('button'));
    await page.goto('/play/line');
    await inSight(page, page.getByTestId('line-number'));
    await inSight(page, page.locator('main button').last());
    await page.goto('/play/where');
    await inSight(page, page.locator('main button').last());
    await page.goto('/lectures/new');
    await inSight(page, page.getByRole('button', { name: { en, ru, ar }[locale].lectures.start }));
    // The tutor's first question and all its ideas stand above the message box, not behind it.
    await page.goto('/tutor');
    const ideas = page.locator('section[aria-live="polite"]');
    await inSight(page, ideas.getByRole('heading'));
    const box = page.locator('main textarea').last();
    const [under, over] = [await ideas.getByRole('button').last().boundingBox(), await box.boundingBox()];
    expect(under!.y + under!.height).toBeLessThanOrEqual(over!.y);
  });
}
