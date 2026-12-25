import type { Page } from '@playwright/test';
import { expect, onboard, test } from './fixtures';
import { violations } from './axe';

/** A device voice that is quick, and an ear that notes every tone and whether the teacher was talking. */
const EARS = `
  window.heard = []; window.talking = false;
  class U extends EventTarget { constructor(t) { super(); this.text = t; } }
  window.SpeechSynthesisUtterance = U;
  const voice = { name: 'V', lang: 'en-US', localService: true, default: true, voiceURI: 'v' };
  Object.defineProperty(window, 'speechSynthesis', { value: Object.assign(new EventTarget(), {
    getVoices: () => [voice], speaking: false, pending: false, paused: false, pause() {}, resume() {},
    cancel() { clearTimeout(this.t); window.talking = false; },
    speak(u) { window.talking = true; u.onstart?.({}); this.t = setTimeout(() => { window.talking = false; u.onend?.({}); }, 120); },
  }) });
  const start = OscillatorNode.prototype.start;
  OscillatorNode.prototype.start = function (at) { window.heard.push([Math.round(this.frequency.value), window.talking]); return start.call(this, at); };
`;
const heard = (page: Page) => page.evaluate('window.heard') as Promise<[number, boolean][]>;

test('a tone is heard when the sentence about it is over, and again beside the question', async ({ page }) => {
  await page.addInitScript(EARS);
  await onboard(page);
  await page.goto('/videos/example-hum');
  const stage = page.getByTestId('stage'), sound = stage.getByTestId('sound');
  await stage.getByRole('button', { name: 'Start' }).click();
  await expect.poll(() => heard(page)).toEqual([[230, false]]);
  await expect(sound).toHaveAttribute('data-tone', 'bee');
  await expect(sound.getByText('230 Hz')).toBeVisible();

  // Two tones, one after the other, and the question keeps both.
  await page.locator('summary').last().click();
  await page.locator('details p button').filter({ hasText: 'Now you be the judge' }).click();
  await expect(stage.getByText('Which tone is higher?')).toBeVisible({ timeout: 15_000 });
  expect((await heard(page)).slice(-2)).toEqual([[300, false], [600, false]]);
  // The picture must not say it in numbers.
  await expect(stage.getByText('600 Hz')).toHaveCount(0);
  await stage.getByRole('button', { name: 'Listen: First' }).click();
  await expect(stage.getByTestId('sound')).toHaveAttribute('data-tone', 'a');
  expect((await heard(page)).at(-1)![0]).toBe(300);
  await stage.getByRole('button', { name: 'First', exact: true }).click();
  await expect(stage.getByText('The first one is louder')).toBeVisible();
  await stage.getByRole('button', { name: 'Second', exact: true }).click();
  await expect(stage.getByText('and still higher')).toBeVisible();
});

test('without the voice the tones stay silent too; with less motion the air stands still', async ({ page }) => {
  await page.addInitScript(EARS);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await onboard(page, { locale: 'he' });
  await page.goto('/videos/example-hum');
  const stage = page.getByTestId('stage');
  await stage.waitFor();
  await page.locator('summary').last().click();
  await page.locator('details p button').filter({ hasText: 'נקודת האוויר הצהובה' }).click();
  const bit = stage.getByTestId('bit-of-air'), at = await bit.getAttribute('d');
  await page.waitForTimeout(400);
  expect(await bit.getAttribute('d')).toBe(at);
  await page.locator('details p button').filter({ hasText: 'איזה משני הצלילים' }).click();
  await expect(stage.getByRole('button', { name: 'להאזין: השני' })).toBeVisible();
  await page.locator('summary').last().click();
  await page.evaluate(() => scrollTo(0, 0));
  expect(await violations(page)).toEqual([]);
});

test('voice off: no tone comes by itself', async ({ page }) => {
  await page.addInitScript(EARS);
  await onboard(page);
  await page.goto('/videos/example-hum');
  await page.getByRole('button', { name: 'Voice on', exact: true }).click();
  await page.locator('summary').last().click();
  await page.locator('details p button').filter({ hasText: 'This is the first tone' }).click();
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await expect(page.getByTestId('stage').getByText('Which tone is higher?')).toBeVisible({ timeout: 25_000 });
  expect(await heard(page)).toEqual([]);
});
