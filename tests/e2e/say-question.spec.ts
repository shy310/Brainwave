import type { Page } from '@playwright/test';
import { expect, hasHorizontalOverflow, onboard, test } from './fixtures';
import { violations } from './axe';
import { SAY_TEXTS } from '../../src/features/learn/sayTexts';
import { coursesForBand, courseTopics } from '../../shared/curriculum';
import { LOCALES } from '../../shared/locales';
import { en } from '../../src/i18n/en';
import { he } from '../../src/i18n/he';
import { ar } from '../../src/i18n/ar';
import { ru } from '../../src/i18n/ru';

const DICT = { en, he, ar, ru };
const TOPIC = courseTopics(coursesForBand('k')[0])[0].id;
const Q = (prompt: string, right: string, wrong: string) => ({
  kind: 'choice', prompt, options: [right, wrong], correctIndex: 0, answer: right, accepted: [], hint: 'Think of wings.', moreHints: [], explanation: 'Wings push the air.', whyNot: ['', 'It walks.'],
});
const QUIZ = { questions: [Q('Which one can fly?', 'The bird', 'The dog'), Q('7 - 2 = ?', 'Five', 'Nine')] };

/** Voices that finish a sentence after a moment, and keep a list of what was said. */
const withVoices = (page: Page, langs: string[], ms = 60) => page.addInitScript(({ langs, ms }) => {
  const w = window as unknown as { said: string[] };
  w.said = [];
  let now: SpeechSynthesisUtterance | null = null;
  const voices = langs.map((lang) => ({ lang, name: lang, localService: true, default: false, voiceURI: lang }));
  Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
    getVoices: () => voices, addEventListener() {}, removeEventListener() {}, cancel() { now = null; },
    speak(u: SpeechSynthesisUtterance) { now = u; w.said.push(u.text); setTimeout(() => { if (now === u) u.onend?.(new Event('end') as SpeechSynthesisEvent); }, ms); },
  } });
  Object.defineProperty(window, 'SpeechSynthesisUtterance', { configurable: true, value: class { text: string; constructor(t: string) { this.text = t; } } });
}, { langs, ms });
const said = (page: Page) => page.evaluate(() => (window as unknown as { said: string[] }).said);
const quiz = async (page: Page, grade: string, locale: 'en' | 'he' | 'ar' | 'ru' = 'en') => {
  await page.route('**/api/ai/quiz', (r) => r.fulfill({ json: { data: QUIZ } }));
  await onboard(page, { locale });
  await page.evaluate((g) => { for (const k of Object.keys(localStorage)) { const v = localStorage.getItem(k)!; if (/"grade":"/.test(v)) localStorage.setItem(k, v.replace(/"grade":"\w+"/, `"grade":"${g}"`)); } }, grade);
  await page.goto(`/learn/topic/${TOPIC}/quiz`);
  await page.getByRole('button', { name: DICT[locale].quiz.start }).click();
};
const tx = SAY_TEXTS.en;

test('a child in first grade hears each question without asking', async ({ page }) => {
  await withVoices(page, ['en-US']);
  await quiz(page, '1');
  await expect.poll(() => said(page)).toHaveLength(3);
  const all = await said(page);
  expect(all[0]).toBe('Which one can fly?');
  expect(all.slice(1).sort()).toEqual(['The bird', 'The dog']);
  // Tapping an answer says it; only "Check" sends it.
  await page.getByRole('radio', { name: 'The dog' }).click();
  await expect.poll(async () => (await said(page)).at(-1)).toBe('The dog');
  await page.getByRole('button', { name: en.quiz.hint, exact: true }).click();
  await expect.poll(async () => (await said(page)).at(-1)).toBe('Think of wings.');
  await page.getByRole('button', { name: en.quiz.check, exact: true }).click();
  await expect.poll(async () => (await said(page)).slice(5)).toEqual([en.quiz.incorrect, 'It walks.', en.quiz.answerWas, 'The bird', 'Wings push the air.']);
  await page.getByRole('button', { name: en.quiz.next }).click();
  await expect.poll(async () => (await said(page))[10]).toBe('7 minus 2 equals?');
});

test('others start it themselves; stopping turns it off for the next question', async ({ page }) => {
  await withVoices(page, ['en-US'], 1500);
  await quiz(page, '9');
  const button = page.getByRole('button', { name: tx.say });
  await expect(button).toBeVisible();
  await page.waitForTimeout(700);
  expect(await said(page)).toEqual([]);
  await button.click();
  await expect.poll(() => said(page)).toEqual(['Which one can fly?']);
  await expect(page.locator('.saying')).toContainText('Which one can fly?');
  // What is being said is lit, one after the other.
  await expect(page.getByRole('radio').first()).toHaveClass(/saying/);
  await page.getByRole('button', { name: tx.stop }).click();
  await expect(page.locator('.saying')).toHaveCount(0);
  const n = (await said(page)).length;
  await page.getByRole('radio', { name: 'The bird' }).click();
  await page.getByRole('button', { name: en.quiz.check, exact: true }).click();
  await page.getByRole('button', { name: en.quiz.next }).click();
  await page.waitForTimeout(700);
  expect(await said(page)).toHaveLength(n);
});

test('once started it goes on with the next question', async ({ page }) => {
  await withVoices(page, ['en-US']);
  await quiz(page, '9');
  await page.getByRole('button', { name: tx.say }).click();
  await expect.poll(() => said(page)).toHaveLength(3);
  await page.getByRole('radio', { name: 'The bird' }).click();
  await page.getByRole('button', { name: en.quiz.check, exact: true }).click();
  await expect.poll(async () => (await said(page)).at(-1)).toBe('Wings push the air.');
  await page.getByRole('button', { name: en.quiz.next }).click();
  await expect.poll(async () => (await said(page)).includes('7 minus 2 equals?')).toBe(true);
});

test('a device without a voice shows no loudspeaker', async ({ page }) => {
  await withVoices(page, []);
  await quiz(page, 'k');
  await expect(page.getByRole('radio').first()).toBeVisible();
  await expect(page.getByRole('button', { name: tx.say })).toHaveCount(0);
});

for (const locale of LOCALES) test(`fits a small phone (${locale})`, async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 320, height: 640 });
  await withVoices(page, ['en-US', 'he-IL', 'ar-SA', 'ru-RU'], 4000);
  await quiz(page, '9', locale);
  await page.getByRole('button', { name: SAY_TEXTS[locale].say }).click();
  await expect(page.getByRole('button', { name: SAY_TEXTS[locale].stop })).toBeVisible();
  expect(await hasHorizontalOverflow(page)).toBe(false);
  await page.evaluate(() => window.scrollTo(0, 0));
  expect(await violations(page)).toEqual([]);
});
