import { test, expect, onboard, hasHorizontalOverflow } from './fixtures';
import { violations } from './axe';
import { VOICE_TEXTS } from '../../src/features/game/voiceTexts';
import { LOCALES } from '../../shared/locales';
import type { Page } from '@playwright/test';

const en = VOICE_TEXTS.en;
/** A microphone that hears a tone the test chooses: `window.sing(hz, loud)`. */
const microphone = (page: Page) => page.addInitScript(`
  let o, g, ends = 0;
  window.sing = (hz, loud) => { o.frequency.value = hz; g.gain.value = loud; };
  window.open = 0;
  navigator.mediaDevices.getUserMedia = async (c) => {
    window.asked = c;
    const ctx = new AudioContext(), to = ctx.createMediaStreamDestination();
    o = ctx.createOscillator(); g = ctx.createGain(); g.gain.value = 0;
    o.type = 'triangle'; o.connect(g).connect(to); o.start(); await ctx.resume();
    window.open++;
    const track = to.stream.getAudioTracks()[0], stop = track.stop.bind(track);
    track.stop = () => { window.open--; stop(); };
    return to.stream;
  };
`);
const sing = (page: Page, hz: number, loud: number) => page.evaluate(`sing(${hz}, ${loud})`);

test('hum, then louder, higher and an octave up: each is seen, and a wrong turn is named', async ({ page }) => {
  await microphone(page);
  await onboard(page);
  const sent: string[] = [];
  page.on('request', (r) => { if (r.method() === 'POST') sent.push(r.url()); });
  await page.goto('/play/voice');
  await expect(page.getByText(en.stays)).toBeVisible();
  await page.getByRole('button', { name: en.start }).click();
  await expect(page.getByTestId('hint')).toHaveText(en.hint.silent);
  await sing(page, 220, 0.1);
  await expect(page.getByText(en.seen.hold(220))).toBeVisible();
  await expect(page.getByTestId('now')).toHaveText(/^2[12]\d Hz$/);
  await page.getByRole('button', { name: en.next }).click();
  await expect(page.getByRole('heading', { name: en.task.louder })).toBeFocused();
  await expect(page.locator('[data-line="first"]')).toBeAttached();
  await sing(page, 300, 0.3);
  await expect(page.getByTestId('hint')).toHaveText(en.hint.slipUp);
  await sing(page, 220, 0.3);
  await expect(page.getByText(en.seen.louder(0))).toBeVisible();
  await page.getByRole('button', { name: en.next }).click();
  await expect(page.getByTestId('hint')).toHaveText(en.hint.higher);
  await sing(page, 330, 0.1);
  await expect(page.getByText(en.seen.higher(0))).toBeVisible();
  await page.getByRole('button', { name: en.next }).click();
  await sing(page, 520, 0.1);
  await expect(page.getByTestId('hint')).toHaveText(en.hint.lower);
  await sing(page, 440, 0.1);
  await expect(page.getByText(en.seen.double(0))).toBeVisible();
  await page.getByRole('button', { name: en.result }).click();
  await expect(page.getByRole('heading', { name: en.done })).toBeFocused();
  // Off as soon as it is over, and nothing of it left the device.
  expect(await page.evaluate('open')).toBe(0);
  expect(sent.filter((u) => u.includes('/api/ai'))).toEqual([]);
});

test('leaving the page turns the microphone off', async ({ page }) => {
  await microphone(page);
  await onboard(page);
  await page.goto('/play/voice');
  await page.getByRole('button', { name: en.start }).click();
  await expect(page.getByRole('button', { name: en.stop })).toBeVisible();
  expect(await page.evaluate('open')).toBe(1);
  await page.locator('main a[href="/play"]').first().click();
  await expect(page).toHaveURL(/\/play$/);
  await expect.poll(() => page.evaluate('open')).toBe(0);
});

test('a blocked microphone says so and offers the two dials, which need none', async ({ page }) => {
  await page.addInitScript(`navigator.mediaDevices.getUserMedia = async () => { throw new DOMException('no', 'NotAllowedError'); };`);
  await onboard(page);
  await page.goto('/play/voice');
  await page.getByRole('button', { name: en.start }).click();
  await expect(page.getByText(en.blocked)).toBeVisible();
  await page.getByRole('button', { name: en.toDials }).click();
  await page.getByRole('button', { name: en.play }).click();
  await expect(page.getByText(en.seen.hold(250))).toBeVisible();
  await page.getByRole('button', { name: en.next }).click();
  const high = page.getByRole('slider', { name: en.high }), loud = page.getByRole('slider', { name: en.loud });
  await loud.fill('60');
  await expect(page.getByText(en.seen.louder(0))).toBeVisible();
  await page.getByRole('button', { name: en.next }).click();
  await high.fill('400');
  await expect(page.getByText(en.seen.higher(0))).toBeVisible();
  await page.getByRole('button', { name: en.next }).click();
  await high.fill('500');
  await expect(page.getByText(en.seen.double(0))).toBeVisible();
});

for (const locale of LOCALES) test(`fits, reads well and can be used without seeing it (${locale})`, async ({ page }) => {
  test.setTimeout(90_000);
  await microphone(page);
  await onboard(page, { locale });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const tx = VOICE_TEXTS[locale];
  await page.goto('/play/voice');
  expect(await violations(page)).toEqual([]);
  await page.getByRole('button', { name: tx.start }).click();
  await sing(page, 220, 0.1);
  await expect(page.getByRole('button', { name: tx.next })).toBeVisible();
  await page.getByRole('button', { name: tx.next }).click();
  await sing(page, 300, 0.2);
  await expect(page.getByTestId('hint')).toHaveText(tx.hint.slipUp);
  expect(await hasHorizontalOverflow(page)).toBe(false);
  expect(await violations(page)).toEqual([]);
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/voice-${locale}.png` });
  await page.goto('/play/voice?with=dials');
  await page.getByRole('button', { name: tx.play }).click();
  expect(await hasHorizontalOverflow(page)).toBe(false);
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/dials-${locale}.png` });
});
