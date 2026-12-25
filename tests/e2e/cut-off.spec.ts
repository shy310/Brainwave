import type { Page } from '@playwright/test';
import { expect, hasHorizontalOverflow, onboard, test } from './fixtures';
import { en } from '../../src/i18n/en';
import { he } from '../../src/i18n/he';
import { ar } from '../../src/i18n/ar';
import { RETRY_TEXTS } from '../../src/features/learn/retryTexts';
import { ru } from '../../src/i18n/ru';

const DICTS = { en, he, ar, ru };

/** What the server sends: pieces of text, then how it ended. */
const sse = (pieces: string[], end: string) => ({
  headers: { 'Content-Type': 'text/event-stream' },
  body: pieces.map((text) => `data: ${JSON.stringify({ text })}\n\n`).join('') + end,
});
const DONE = 'data: [DONE]\n\n';
const shot = (page: Page, name: string) => (process.env.SHOTS ? page.screenshot({ path: `${process.env.SHOTS}/${name}.png` }) : undefined);

for (const [locale, t] of Object.entries(DICTS)) test(`an answer that breaks off says so, and "try again" gets all of it (${locale})`, async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  let n = 0;
  // Once the server says it broke off, once the line is simply dead.
  const ends = ['data: {"error":"cut"}\n\n', '', DONE];
  await page.route('**/api/ai/tutor', (route) => route.fulfill(n < 2 ? sse(['2 + 2 =', ' '], ends[n++]) : sse(['2 + 2 = 4'], ends[n++])));
  await onboard(page, { locale: locale as 'en' });
  await page.goto('/tutor');
  await page.getByRole('textbox').last().fill('2 + 2?');
  await page.keyboard.press('Enter');
  for (let i = 0; i < 2; i++) {
    await expect(page.getByRole('alert')).toContainText(t.errors.cut);
    await expect(page.getByText('2 + 2 =', { exact: true })).toBeVisible(); // what came stays
    await expect(page.getByRole('alert').getByRole('button', { name: t.common.tryAgain })).toBeInViewport({ ratio: 1 });
    if (!i) await shot(page, `cut-${locale}`);
    if (i) { // also after a refresh
      await page.reload();
      await expect(page.getByRole('alert')).toContainText(t.errors.cut);
    }
    expect(await hasHorizontalOverflow(page)).toBe(false);
    await page.getByRole('alert').getByRole('button', { name: t.common.tryAgain }).click();
  }
  await expect(page.getByText('2 + 2 = 4')).toBeVisible();
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect(page.getByText('2 + 2?')).toHaveCount(1);
});

const video = async (page: Page, t: (typeof DICTS)['en'], parts: (unknown | null)[]) => {
  const from: (number | undefined)[] = [];
  await page.route('**/api/youtube/info?id=*', (route) => route.fulfill({ json: { title: 'A long lecture', channel: 'University' } }));
  await page.route('**/api/ai/youtubeTranscript', (route) => {
    from.push((route.request().postDataJSON() as { input: { from?: number } }).input.from);
    const part = parts.shift();
    return part ? route.fulfill({ json: { data: part } }) : route.fulfill({ status: 502, json: { error: 'busy' } });
  });
  await page.route('**/api/ai/lectureNotes', (r) => r.fulfill({ status: 503, json: { error: 'off' } }));
  await page.goto('/lectures/new?tab=youtube');
  await page.getByLabel(t.lectures.yt.label).fill('https://youtu.be/WUvTyaaNkzM');
  await page.getByRole('button', { name: t.lectures.yt.go }).click();
  await expect(page).toHaveURL(/\/lectures\/(?!new)[\w-]+$/);
  await page.getByRole('radio', { name: t.lectures.tabsView.transcript }).click();
  return from;
};

test('a long video is read to its end, in parts', async ({ page }) => {
  await onboard(page);
  const from = await video(page, DICTS.en, [
    { speech: true, segments: [{ start: 0, text: 'The first part.' }, { start: 1290, text: 'This sentence stops in' }], next: 1290 },
    { speech: true, segments: [{ start: 1290, text: 'This sentence stops in the right place.' }, { start: 4000, text: 'And that was the lecture.' }] },
  ]);
  await expect(page.getByText('And that was the lecture.')).toBeVisible();
  await expect(page.getByText('This sentence stops in the right place.')).toBeVisible();
  await expect(page.getByText('This sentence stops in', { exact: true })).toHaveCount(0);
  await expect(page.getByText('The text ends here')).toHaveCount(0);
  expect(from).toEqual([undefined, 1290]);
});

for (const [locale, t] of Object.entries(DICTS)) test(`when the rest of a video can't be read, the text says where it stops (${locale})`, async ({ page }) => {
  await onboard(page, { locale: locale as 'en' });
  await video(page, t, [{ speech: true, segments: [{ start: 0, text: 'The first part.' }, { start: 3725, text: 'And then' }], next: 3725 }, null]);
  await expect(page.getByText('And then')).toBeVisible();
  const note = page.getByText(t.lectures.yt.stops('1:02:05'));
  await expect(note).toBeVisible();
  await note.scrollIntoViewIfNeeded();
  await shot(page, `stops-${locale}`);
  expect(await hasHorizontalOverflow(page)).toBe(false);
});

test('an explanation that breaks off stays, and can be asked for again', async ({ page }) => {
  let n = 0;
  await page.route('**/api/ai/whyWrong', (route) => route.fulfill(n++ ? sse(['An area is what an integral adds up.'], DONE) : sse(['An area is'], 'data: {"error":"cut"}\n\n')));
  await onboard(page);
  await page.evaluate(() => {
    const question = { kind: 'choice', prompt: 'What does a derivative measure?', options: ['A rate of change', 'An area', 'A total'], correctIndex: 0, answer: 'A rate of change', accepted: [], check: '', hint: '', explanation: 'It is the slope.' };
    localStorage.setItem('bw.lectures', JSON.stringify([{ id: 'calc', title: 'Calculus', source: 'text', language: 'auto', status: 'ready', duration_sec: 0, folder_id: null, segments: [{ start: 0, text: 'The derivative tells you how fast something changes.' }],
      slides_text: null, notes: null, quiz: { questions: [question, { ...question, prompt: 'Second?' }] }, flashcards: null, created_at: '2026-11-03T10:00:00.000Z', updated_at: '' }]));
  });
  await page.goto('/lectures/calc');
  await page.getByRole('radio', { name: en.lectures.tabsView.quiz }).click();
  await page.getByRole('radio', { name: /An area/ }).click();
  await page.getByRole('button', { name: en.quiz.check }).click();
  await page.getByRole('button', { name: RETRY_TEXTS.en.show }).click();
  await page.getByRole('button', { name: en.quiz.whyWrong.ask }).click();
  const box = page.getByRole('region', { name: en.quiz.whyWrong.title });
  await expect(box.getByRole('alert')).toContainText(en.errors.cut);
  await expect(box.getByText('An area is', { exact: true })).toBeVisible();
  await box.getByRole('button', { name: en.common.tryAgain }).click();
  await expect(box.getByText('An area is what an integral adds up.')).toBeVisible();
  await expect(box.getByRole('alert')).toHaveCount(0);
});
