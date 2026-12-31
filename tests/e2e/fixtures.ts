import { test as base, expect, type Page } from '@playwright/test';
import { NATIVE_NAME } from '../../shared/locales';
import { en } from '../../src/i18n/en';
import { he } from '../../src/i18n/he';
import { ar } from '../../src/i18n/ar';
import { ru } from '../../src/i18n/ru';

const FINISH = { en: en.onboarding.finish, he: he.onboarding.finish, ar: ar.onboarding.finish, ru: ru.onboarding.finish };

/** Everything the browser refuses because of the content policy, as it happens. */
export const refusals = (page: Page) => {
  const found: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error' && /content security policy/i.test(m.text())) found.push(m.text().slice(0, 400)); });
  return found;
};

/** Block third-party requests (fonts) so tests are fast and offline-safe. */
export const test = base.extend({
  page: async ({ page }, use) => {
    await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
    const refused = refusals(page);
    await use(page);
    expect(refused, 'the content policy (vite.config.ts) refused something the app needs').toEqual([]);
  },
});
export { expect };

/** Fresh demo student who completes onboarding. */
export const onboard = async (page: Page, opts: { name?: string; hebrew?: boolean; locale?: 'en' | 'he' | 'ar' | 'ru' } = {}) => {
  const locale = opts.locale ?? (opts.hebrew ? 'he' : 'en');
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.goto('/signin');
  await page.getByRole('button', { name: /Try BrainWave|נסו את BrainWave/ }).click();
  await expect(page).toHaveURL(/\/onboarding/);
  if (locale !== 'en') await page.getByRole('radio', { name: NATIVE_NAME[locale] }).click();
  await page.getByRole('textbox').fill(opts.name ?? 'Maya');
  await page.getByRole('button', { name: FINISH[locale] }).click();
  await expect(page).toHaveURL(/\/$/);
};

/** For tests that play many minutes with a fake clock: it would draw Wave sixty times for each of those seconds. */
export const withoutWave = (page: Page) => page.addInitScript(() => localStorage.setItem('bw.wave', 'off'));

const EXPLORE = ['/learn', '/videos', '/podcasts', '/play'];
/** Any tool, from any page: it is in Practice, or in Explore. */
export const openTool = async (page: Page, t: typeof en, path: string) => {
  const place = EXPLORE.includes(path) ? { name: t.nav.explore, to: '/explore' } : { name: t.nav.study, to: '/study' };
  await page.getByRole('navigation', { name: t.nav.main }).getByRole('link', { name: place.name, exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`${place.to}$`));
  await page.locator('main').locator(`a[href="${path}"]`).first().click();
};

/** True when the page scrolls sideways (a layout bug on phones). */
export const hasHorizontalOverflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);

/** A short WAV file with a tone, built in the test. */
export const wavFile = (seconds: number) => {
  const rate = 16000, n = rate * seconds;
  const buf = Buffer.alloc(44 + n * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22); buf.writeUInt32LE(rate, 24); buf.writeUInt32LE(rate * 2, 28);
  buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) buf.writeInt16LE(Math.round(8000 * Math.sin((2 * Math.PI * 220 * i) / rate)), 44 + i * 2);
  return { name: 'week3.wav', mimeType: 'audio/wav', buffer: buf };
};

/** Answer "Keep the recording?", which appears when recording stops. */
export const answerKeepRecording = async (page: Page, labels: { keep: string; delete: string }, keep: boolean) => {
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: keep ? labels.keep : labels.delete, exact: true }).click({ timeout: 20_000 });
  await expect(dialog).toBeHidden();
};
