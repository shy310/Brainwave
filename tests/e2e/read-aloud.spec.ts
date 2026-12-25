import type { Page } from '@playwright/test';
import { test, expect, hasHorizontalOverflow } from './fixtures';
import { violations } from './axe';
import { student } from '../../scripts/walk/students';

type Locale = 'en' | 'he' | 'ar' | 'ru';
const T = {
  en: { listen: 'Read to me', goOn: 'Go on reading', play: 'Read', pause: 'Pause', next: 'Skip to the next part', prev: 'Back one part', close: 'Stop reading', look: 'Text size and spacing', big: 'Biggest', wide: 'Widest', share: 'Share' },
  he: { listen: 'הקראה', goOn: 'להמשיך את ההקראה', play: 'להקריא', pause: 'השהיה', next: 'לחלק הבא', prev: 'חלק אחד אחורה', close: 'סיום ההקראה', look: 'גודל הטקסט והריווח', big: 'הכי גדול', wide: 'רחב מאוד', share: 'שיתוף' },
};

/** A device with voices: each sentence is said when the test says so (window.said, window.endSentence()). */
const withVoices = (page: Page, langs: string[]) => page.addInitScript((langs) => {
  const w = window as unknown as { said: { text: string; lang: string; rate: number }[]; endSentence: () => void };
  w.said = [];
  let now: SpeechSynthesisUtterance | null = null;
  w.endSentence = () => { const u = now; now = null; u?.onend?.(new Event('end') as SpeechSynthesisEvent); };
  const voices = langs.map((lang) => ({ lang, name: lang, localService: true, default: false, voiceURI: lang }));
  Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
    getVoices: () => voices, addEventListener() {}, removeEventListener() {}, cancel() { now = null; },
    speak(u: SpeechSynthesisUtterance) { now = u; w.said.push({ text: u.text, lang: u.lang, rate: u.rate }); u.onstart?.(new Event('start') as SpeechSynthesisEvent); },
  } });
  Object.defineProperty(window, 'SpeechSynthesisUtterance', { configurable: true, value: class { text: string; constructor(t: string) { this.text = t; } } });
}, langs);
const said = (page: Page) => page.evaluate(() => (window as unknown as { said: { text: string; lang: string; rate: number }[] }).said);
const endSentence = (page: Page) => page.evaluate(() => (window as unknown as { endSentence: () => void }).endSentence());
const lit = (page: Page) => page.locator('[data-lit]');
const open = async (page: Page, locale: Locale = 'en', path = '/lectures/lec1') => {
  await page.addInitScript((data) => { for (const [k, v] of Object.entries(data)) if (localStorage.getItem(k) === null) localStorage.setItem(k, v); }, student(locale, 'light'));
  await page.goto(path);
  await expect(page.locator('[data-read="summary"]')).toBeVisible();
};

test('notes are read part by part, and the part that is read is lit', async ({ page }) => {
  await withVoices(page, ['en-US', 'he-IL']);
  await open(page);
  await page.getByRole('button', { name: T.en.listen }).click();
  const pause = page.getByRole('button', { name: T.en.pause, exact: true });
  await expect(pause).toBeFocused();
  await expect(pause).toBeInViewport();
  // On a phone the player is above the study tools and never over them.
  const top = await page.evaluate(() => { const b = document.querySelector('[aria-label="Ask"]:not([type=submit])')?.getBoundingClientRect(); return b?.width ? !document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2)?.closest('[data-ask-room]') : true; });
  expect(top).toBe(true);
  await expect(lit(page)).toHaveAttribute('data-read', 'hs');
  await endSentence(page);
  await expect(lit(page)).toHaveAttribute('data-read', 'summary');
  await expect.poll(async () => (await said(page)).at(-1)).toMatchObject({ lang: 'en-US', rate: 1 });

  // Tapping a part goes on from there; the formula in it is said in words.
  await page.locator('[data-read="s0.1"]').click();
  await expect(lit(page)).toHaveAttribute('data-read', 's0.1');
  expect((await said(page)).at(-1)!.text).not.toMatch(/[$\\_^]/);
  await page.getByRole('button', { name: T.en.next }).click();
  await expect(lit(page)).toHaveAttribute('data-read', 'h1');
  await page.getByRole('button', { name: T.en.prev }).click();
  await expect(lit(page)).toHaveAttribute('data-read', 's0.1');
  await page.getByRole('combobox', { name: 'Reading speed' }).selectOption('1.5');
  await expect.poll(async () => (await said(page)).at(-1)!.rate).toBe(1.5);

  // Escape stops it, and the next time it goes on from the same place, also after a reload.
  await pause.focus();
  await page.keyboard.press('Escape');
  await expect(lit(page)).toHaveCount(0);
  await expect(page.getByRole('button', { name: T.en.goOn })).toBeFocused();
  await page.reload();
  await page.getByRole('button', { name: T.en.goOn }).click();
  await expect(lit(page)).toHaveAttribute('data-read', 's0.1');
});

test('at the end it says so, and starts over from the top', async ({ page }) => {
  await withVoices(page, ['en-US']);
  await open(page);
  await page.getByRole('button', { name: T.en.listen }).click();
  const last = page.locator('[data-read]').last();
  await last.click();
  await expect(last).toHaveAttribute('data-lit', '');
  await expect.poll(async () => { await endSentence(page); return page.getByText('That was all of it.').isVisible(); }).toBe(true);
  await expect(lit(page)).toHaveCount(0);
  await page.getByRole('button', { name: T.en.play, exact: true }).click();
  await expect(lit(page)).toHaveAttribute('data-read', 'hs');
});

test('the study tools stay in reach while it reads, and leaving the notes stops the voice', async ({ page }) => {
  await withVoices(page, ['en-US']);
  await open(page);
  await page.getByRole('button', { name: T.en.listen }).click();
  await expect(lit(page)).toHaveCount(1);
  await page.getByRole('radio', { name: 'Quiz' }).click();
  const before = (await said(page)).length;
  await endSentence(page);
  await page.waitForTimeout(700);
  expect((await said(page)).length).toBe(before);
});

test('without a voice for the language the light still moves, and it says why there is no sound (he)', async ({ page }) => {
  await withVoices(page, ['en-US']);
  await open(page, 'he');
  await page.getByRole('button', { name: T.he.listen }).click();
  await expect(page.getByText('במכשיר הזה אין קול בשפה הזו.', { exact: false })).toBeVisible();
  await expect(lit(page)).toHaveAttribute('data-read', 'summary');
  expect(await said(page)).toEqual([]);
});

test('text size and spacing change the notes and are remembered', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await open(page);
  const point = page.locator('[data-read="s0.0"]');
  const style = () => point.evaluate((el) => { const s = getComputedStyle(el); return { size: parseFloat(s.fontSize), letters: parseFloat(s.letterSpacing) || 0, words: parseFloat(s.wordSpacing) || 0 }; });
  const was = await style();
  await page.getByRole('button', { name: T.en.look }).click();
  await page.getByRole('radio', { name: T.en.big }).click();
  await page.getByRole('radio', { name: T.en.wide }).click();
  await expect.poll(async () => (await style()).size / was.size).toBeCloseTo(1.5, 1);
  expect((await style()).letters).toBeGreaterThan(1);
  expect((await style()).words).toBeGreaterThan(3);
  expect(await hasHorizontalOverflow(page)).toBe(false);
  await page.reload();
  await expect.poll(async () => (await style()).size / was.size).toBeCloseTo(1.5, 1);
});

test('Arabic letters stay joined when the spacing grows', async ({ page }) => {
  await open(page, 'ar');
  await page.getByRole('button', { name: 'حجم النص والتباعد' }).click();
  await page.getByRole('radio', { name: 'الأوسع' }).click();
  const s = await page.locator('[data-read="s0.0"]').evaluate((el) => ({ letters: getComputedStyle(el).letterSpacing, words: parseFloat(getComputedStyle(el).wordSpacing) }));
  expect(s.letters).toBe('normal');
  expect(s.words).toBeGreaterThan(3);
});

for (const dark of [false, true]) {
  test(`the reading player and its settings are accessible (${dark ? 'dark' : 'light'})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await withVoices(page, ['en-US']);
    await page.addInitScript((data) => { for (const [k, v] of Object.entries(data)) localStorage.setItem(k, v); }, student('en', dark ? 'dark' : 'light'));
    await page.goto('/lectures/lec1');
    await page.getByRole('button', { name: T.en.listen }).click();
    await page.locator('[data-read="s0.1"]').click();
    await expect(lit(page)).toHaveAttribute('data-read', 's0.1');
    await page.getByRole('button', { name: T.en.look }).click();
    expect(await violations(page)).toEqual([]);
  });
}

test('a lesson of Learn can be read too', async ({ page }) => {
  await withVoices(page, ['en-US']);
  await page.addInitScript((data) => { for (const [k, v] of Object.entries(data)) localStorage.setItem(k, v); }, student('en', 'light'));
  await page.route('**/api/ai/lesson', (r) => r.fulfill({ json: { data: {
    title: 'Squares', hook: 'How big is a square?', sections: [{ heading: 'Area', body: 'A side of $x$.\n\n- The area is $x^2$\n- Always' }],
    example: { problem: 'Side 3?', steps: ['$3^2 = 9$'], answer: '9' }, keyPoints: ['Side times side'],
    checkpoint: { type: 'mcq', prompt: 'Area of side 2?', options: ['4', '2', '8', '6'], correctIndex: 0, explanation: '2 times 2', hint: '' },
  } } }));
  await page.goto('/learn/topic/math-elem-t3');
  await page.getByRole('button', { name: /lesson/i }).last().click();
  await page.getByRole('button', { name: T.en.listen }).click();
  await expect(lit(page)).toHaveAttribute('data-read', 'hook');
  await expect(page.getByRole('button', { name: T.en.pause, exact: true })).toBeInViewport();
  await page.locator('[data-read="b0.1.0"]').click();
  await expect.poll(async () => (await said(page)).at(-1)!.text).toBe('The area is x squared');
  await expect(lit(page)).toHaveAttribute('data-read', 'b0.1.0');
});
