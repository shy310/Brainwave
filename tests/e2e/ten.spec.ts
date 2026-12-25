import type { Page } from '@playwright/test';
import { test, expect, hasHorizontalOverflow, onboard } from './fixtures';
import { violations } from './axe';
import { TEN_TEXTS } from '../../src/features/game/tenTexts';
import { YOUNG_TEXTS } from '../../src/features/home/youngTexts';
import { ideasFor } from '../../src/features/media/ideas';
import { en } from '../../src/i18n/en';
import { he } from '../../src/i18n/he';
import { ar } from '../../src/i18n/ar';
import { ru } from '../../src/i18n/ru';

const DICTS = { en, he, ar, ru };

type L = 'en' | 'he' | 'ar' | 'ru';
const start = async (page: Page, grade: string, locale: L = 'en') => {
  await onboard(page, { locale });
  await page.evaluate((g) => { for (const k of Object.keys(localStorage)) { const v = localStorage.getItem(k)!; if (/"grade":"/.test(v)) localStorage.setItem(k, v.replace(/"grade":"\w+"/, `"grade":"${g}"`)); } }, grade);
};
/** Always the first of what is left, so every round is the same. */
const first = (page: Page) => page.addInitScript(() => { Math.random = () => 0; });
const press = (page: Page, n: number) => page.locator(`[data-answer="${n}"]`).click();
const tx = TEN_TEXTS.en;

test('from Home to a finished round: touch the places, answer, and go on to adding', async ({ page }) => {
  await first(page);
  await start(page, '1');
  await page.goto('/');
  await page.getByRole('link', { name: YOUNG_TEXTS.en.first.go }).click();
  await expect(page.getByRole('heading', { name: tx.ask.ten })).toBeVisible();
  // 5 dots: the free places take a yellow dot with the next number.
  for (let i = 5; i < 10; i++) await page.locator(`[data-place="${i}"]`).click();
  await expect(page.locator('[data-place="9"]')).toHaveAccessibleName(tx.numbered(5));
  await press(page, 5);
  await expect(page.getByRole('status').filter({ hasText: tx.yes.ten(5, 5) })).toBeVisible();
  const next = page.getByRole('button', { name: tx.next });
  await expect(next).toBeFocused();
  await page.keyboard.press('Enter');
  for (const n of [4, 3, 9, 8, 7]) { await press(page, n); await next.click(); }
  await expect(page.getByRole('heading', { name: tx.done })).toBeFocused();
  await page.getByRole('button', { name: tx.then.ten }).click();
  await expect(page.getByRole('heading', { name: tx.ask.add(9, 2) })).toBeVisible();
});

test('adding: filling the ten shows why, and two misses show every number', async ({ page }) => {
  await first(page);
  await start(page, '3');
  await page.goto('/play/ten');
  const frames = page.getByTestId('frames');
  const top = async (i: number) => (await page.locator(`[data-place="${i}"]`).boundingBox())!.y;
  await expect(page.getByRole('heading', { name: tx.ask.add(9, 2) })).toBeVisible();
  const before = await top(9);
  await page.getByRole('button', { name: tx.fill }).click();
  await expect(frames).toHaveAttribute('data-filled', 'true');
  await expect.poll(() => top(9)).toBeLessThan(before - 30);
  await press(page, 12);
  await expect(page.getByText(tx.not(12))).toBeVisible();
  await page.locator('[data-answer="12"]').click({ force: true }); // nothing: it was tried
  await expect(page.getByText(tx.not(12))).toBeVisible();
  await press(page, 13);
  await expect(page.getByText(tx.notAgain(13))).toBeVisible();
  await expect(page.locator('[data-place="10"]')).toHaveText('11');
  await press(page, 11);
  await expect(page.getByText(tx.why(9, 2))).toBeVisible();
});

test('taking away: down to ten first, dots come back, and the number that went is no answer', async ({ page }) => {
  await first(page);
  await start(page, '2');
  await page.goto('/play/ten?part=take');
  const place = (i: number) => page.locator(`[data-place="${i}"]`);
  await expect(page.getByRole('heading', { name: tx.ask.take(11, 2) })).toBeVisible();
  // By hand: two dots go, a third doesn't, and one that is touched again comes back.
  await place(0).click();
  await place(4).click();
  await expect(page.getByText(tx.allGone(2))).toBeVisible();
  await place(5).click();
  await expect(place(5)).toHaveAccessibleName(tx.dot);
  await place(0).click();
  await expect(place(0)).toHaveAccessibleName(tx.dot);
  await expect(page.getByText(tx.gone(1, 2))).toBeVisible();
  await press(page, 9);
  // However they were taken, the picture shows the way over ten.
  await expect(page.getByText(tx.whyTake(11, 2))).toBeVisible();
  await expect(place(8)).toHaveText('9');
  await expect(place(9)).toHaveAccessibleName(tx.taken);
  await page.getByRole('button', { name: tx.next }).click();

  await expect(page.getByRole('heading', { name: tx.ask.take(11, 3) })).toBeVisible();
  await page.getByRole('button', { name: tx.down }).click();
  await expect(page.getByText(tx.tenLeft(2))).toBeVisible();
  await expect(place(10)).toHaveAccessibleName(tx.taken);
  await press(page, 3);
  await expect(page.getByText(tx.thatWent(3))).toBeVisible();
  await press(page, 7);
  await expect(page.getByText(tx.notAgain(7))).toBeVisible();
  await expect(place(7)).toHaveText('8');
  await press(page, 8);
  await expect(page.getByText(tx.yes.take(11, 3))).toBeVisible();
});

for (const locale of ['he', 'ar'] as L[]) {
  test(`11 − 2 is not turned into 2 − 11 (${locale})`, async ({ page }) => {
    await first(page);
    await start(page, '2', locale);
    await page.goto('/play/ten?part=take');
    const heading = page.getByRole('heading', { name: TEN_TEXTS[locale].ask.take(11, 2) });
    await expect(heading).toBeVisible();
    const [eleven, two] = await heading.evaluate((h) => {
      const text = [...h.childNodes].find((n) => n.nodeType === 3 && n.textContent!.includes('−'))!;
      const left = (s: string) => { const r = document.createRange(); const i = text.textContent!.indexOf(s); r.setStart(text, i); r.setEnd(text, i + s.length); return r.getBoundingClientRect().left; };
      return [left('11'), left(' 2')];
    });
    expect(eleven).toBeLessThan(two);
  });
}

test('it is read aloud to a first-grader, and stays quiet once stopped', async ({ page }) => {
  await first(page);
  await page.addInitScript(() => {
    const said: string[] = []; (window as unknown as { said: string[] }).said = said;
    const voice = { lang: 'en-US', name: 'Test', localService: true, default: true, voiceURI: 't' };
    Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => [voice], speak: (u: SpeechSynthesisUtterance) => { said.push(u.text); }, cancel: () => {}, pause: () => {}, resume: () => {}, addEventListener: () => {}, removeEventListener: () => {}, speaking: false, pending: false } });
    window.SpeechSynthesisUtterance = class { text: string; constructor(t: string) { this.text = t; } } as unknown as typeof SpeechSynthesisUtterance;
  });
  const said = () => page.evaluate(() => (window as unknown as { said: string[] }).said);
  await start(page, '1');
  await page.goto('/');
  await page.getByRole('link', { name: YOUNG_TEXTS.en.first.go }).click();
  await expect.poll(said).toContain(tx.ask.ten);
  await press(page, 5);
  await expect.poll(said).toContain(tx.yes.ten(5, 5));
  await page.getByRole('button', { name: tx.next }).click();
  await page.getByRole('button', { name: tx.stop }).click();
  const n = (await said()).length;
  await press(page, 4);
  await expect(page.getByText(tx.yes.ten(6, 4))).toBeVisible();
  await page.waitForTimeout(900);
  expect(await said()).toHaveLength(n);
});

for (const locale of ['en', 'he', 'ar', 'ru'] as L[]) {
  test(`what a young child sees fits (${locale}, 320px)`, async ({ page }) => {
    const t = DICTS[locale];
    await page.setViewportSize({ width: 320, height: 640 });
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
    await first(page);
    await start(page, '2', locale);
    await page.goto('/');
    await expect(page.getByRole('link', { name: YOUNG_TEXTS[locale].topics })).toBeVisible();
    await expect(page.getByText(t.lectures.example.title)).toHaveCount(0);
    await expect(page.getByText(t.home.noRecent)).toHaveCount(0);
    expect(await hasHorizontalOverflow(page)).toBe(false);
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/ten-home-${locale}.png`, fullPage: true });
    await page.goto('/play');
    await expect(page.getByRole('heading', { name: YOUNG_TEXTS[locale].startHere })).toBeVisible();
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/ten-games-${locale}.png` });
    for (const [path, idea] of [['/videos', ideasFor('2', locale)!.video[0]], ['/podcasts', ideasFor('2', locale)!.podcast[0]], ['/tutor', ideasFor('2', locale)!.tutor[1]]]) {
      await page.goto(path);
      await expect(page.getByRole('button', { name: idea })).toBeVisible();
      expect(await hasHorizontalOverflow(page)).toBe(false);
      if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/ten-${path.slice(1)}-${locale}.png` });
    }
    await page.goto('/play/ten');
    for (const part of ['count', 'ten', 'take', 'add'] as const) {
      await page.getByRole('radio', { name: TEN_TEXTS[locale].parts[part], exact: true }).click();
      await expect(page.locator('[data-answer]')).toHaveCount(10);
      expect(await hasHorizontalOverflow(page)).toBe(false);
      if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/ten-${part}-${locale}.png`, fullPage: true });
    }
    expect(await violations(page)).toEqual([]);
    await press(page, 11);
    await expect(page.getByText(TEN_TEXTS[locale].why(9, 2))).toBeVisible();
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/ten-right-${locale}.png`, fullPage: true });
    expect(await violations(page)).toEqual([]);
  });
}

test('older students keep what they had, and a sixth-grader gets questions of their own', async ({ page }) => {
  await start(page, '11');
  await page.goto('/tutor');
  await expect(page.locator('a[href="/tutor/code"]')).toBeVisible();
  await expect(page.getByRole('button', { name: DICTS.en.tutor.starters[0] })).toBeVisible();
  await page.goto('/play');
  await expect(page.locator('main a[href^="/play/"]').first()).toHaveAttribute('href', '/play/where');
  await expect(page.getByRole('heading', { name: YOUNG_TEXTS.en.startHere })).toHaveCount(0);
  await start(page, '6');
  await page.goto('/videos');
  await expect(page.getByRole('button', { name: ideasFor('6', 'en')!.video[1] })).toBeVisible();
});
