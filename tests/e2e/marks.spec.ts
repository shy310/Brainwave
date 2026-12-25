import { test, expect, hasHorizontalOverflow, onboard } from './fixtures';
import { violations } from './axe';
import { ar } from '../../src/i18n/ar';
import { ru } from '../../src/i18n/ru';
import { en } from '../../src/i18n/en';
import { he } from '../../src/i18n/he';

const NOTES = { title: 'Derivatives', summary: 'Slopes and rates of change.', sections: [{ heading: 'Derivatives', points: ['A rate of change'] }], keyTerms: [], reminders: [], mode: 'detailed' };

test('tap "Important" while recording: the moment is saved, the AI is told, and the notes show it', async ({ page }) => {
  const sent: Record<string, string[]> = {};
  await page.route('**/api/ai/*', async (route) => {
    const op = new URL(route.request().url()).pathname.split('/').pop()!;
    (sent[op] ??= []).push(String(route.request().postDataJSON()?.input?.transcript ?? ''));
    if (op === 'transcribe') return route.fulfill({ json: { data: { text: 'The chain rule will be on the exam.' } } });
    if (op === 'lectureNotes') return route.fulfill({ json: { data: NOTES } });
    return route.fulfill({ status: 404, json: { error: 'Unknown operation.' } });
  });
  await onboard(page);
  await page.goto('/lectures/new');
  await page.getByRole('button', { name: 'Start recording' }).click();
  await expect(page.getByText('Recording', { exact: true })).toBeVisible();
  await page.waitForTimeout(1500);

  const mark = page.getByRole('button', { name: new RegExp(`^${en.lectures.marks.mark}`) });
  await mark.click();
  await expect(page.getByRole('status').filter({ hasText: /Marked at 0:0\d/ })).toBeVisible();
  await expect(mark).toContainText('1');
  await page.keyboard.press('m'); // the same moment: still one mark
  await expect(mark).toContainText('1');

  await page.getByRole('button', { name: 'Stop and finish' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Delete recording', exact: true }).click();
  await expect(page).toHaveURL(/\/lectures\/(?!new)[\w-]+$/, { timeout: 20_000 });

  // The notes are written with the marked part flagged for the AI.
  await expect.poll(() => sent.lectureNotes?.[0] ?? '').toContain('⭐ The chain rule will be on the exam.');
  const card = page.getByRole('heading', { name: en.lectures.marks.title });
  await expect(card).toBeVisible();
  await page.getByRole('button', { name: en.lectures.marks.showInTranscript }).click();
  await expect(page.getByRole('img', { name: en.lectures.marks.badge })).toBeVisible();

  // Saved with the lecture.
  const marks = await page.evaluate(() => (JSON.parse(localStorage.getItem('bw.lectures')!) as { marks?: number[] }[])[0].marks);
  expect(marks).toHaveLength(1);
});

for (const lang of ['en', 'he'] as const) {
  const t = lang === 'he' ? he : en;
  test(`important moments show on the lecture and in the transcript (${lang})`, async ({ page }) => {
    await onboard(page, { hebrew: lang === 'he' });
    await page.evaluate((n) => localStorage.setItem('bw.lectures', JSON.stringify([{ id: 'm', title: 'Calculus', source: 'record', language: 'auto', status: 'ready', duration_sec: 400,
      segments: [{ start: 0, text: 'Intro.' }, { start: 60, text: 'Limits.' }, { start: 200, text: 'The chain rule is on the exam!' }, { start: 320, text: 'Homework.' }],
      marks: [230], slides_text: null, notes: n, quiz: null, flashcards: null, created_at: '2026-11-20T10:00:00.000Z', updated_at: '' }])), NOTES);
    await page.goto('/lectures/m');
    await expect(page.getByRole('heading', { name: t.lectures.marks.title })).toBeVisible();
    await expect(page.getByText('The chain rule is on the exam!')).toBeVisible();
    await expect(page.getByText('3:50')).toBeVisible();
    await page.getByRole('radio', { name: t.lectures.tabsView.transcript }).click();
    await expect(page.getByRole('img', { name: t.lectures.marks.badge })).toHaveCount(1);
  });
}

test('a note written while recording keeps its moment, goes to the AI as the student’s own, and nothing is lost on Stop', async ({ page }) => {
  let sent = '';
  await page.route('**/api/ai/*', async (route) => {
    const op = new URL(route.request().url()).pathname.split('/').pop()!;
    if (op === 'transcribe') return route.fulfill({ json: { data: { text: 'The chain rule is for functions inside functions.' } } });
    if (op === 'lectureNotes') { sent = String(route.request().postDataJSON()?.input?.transcript); return route.fulfill({ json: { data: NOTES } }); }
    return route.fulfill({ status: 404, json: { error: 'Unknown operation.' } });
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await onboard(page);
  await page.goto('/lectures/new');
  await page.getByRole('button', { name: 'Start recording' }).click();
  await page.waitForTimeout(1500);
  const box = page.getByLabel(en.lectures.jots.label);
  // On a phone the clock, Stop and the note are on one screen, with nothing over them.
  for (const part of [page.getByRole('button', { name: 'Stop and finish' }), box]) await expect(part).toBeInViewport({ ratio: 1 });
  await box.fill('why inside?');
  await box.press('Enter');
  await expect(page.getByRole('list', { name: en.lectures.jots.title })).toContainText('why inside?');
  await expect(box).toHaveValue('');
  await expect(box).toBeFocused();
  await box.pressSequentially('miss m'); // M writes a letter here, it doesn't mark
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/jot-rec.png`, fullPage: true });
  await page.getByRole('button', { name: 'Stop and finish' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Delete recording', exact: true }).click();
  await expect(page).toHaveURL(/\/lectures\/(?!new)[\w-]+$/, { timeout: 20_000 });
  await expect.poll(() => sent).toContain('Student’s own note: why inside?');
  expect(sent).toContain('Student’s own note: miss m');
  await expect(page.getByText('miss m', { exact: true })).toBeVisible();
});

for (const [locale, t] of Object.entries({ en, he, ar, ru })) test(`own notes stand with what was said, can be corrected and deleted, and survive an edit of the transcript (${locale})`, async ({ page }) => {
  const tj = t.lectures.jots;
  await page.setViewportSize({ width: 360, height: 740 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await onboard(page, { locale } as never);
  await page.evaluate((n) => localStorage.setItem('bw.lectures', JSON.stringify([{ id: 'm', title: 'Calculus', source: 'record', language: 'auto', status: 'ready', duration_sec: 400,
    segments: [{ start: 0, text: 'Intro.' }, { start: 60, text: 'Limits.', jots: [{ at: 70, text: 'why does it never reach 0?' }] }, { start: 200, text: 'The chain rule is on the exam!', jots: [{ at: 232, text: 'f(g(x)) = drawing on the bord' }] }],
    marks: [230, 5], slides_text: null, notes: n, quiz: null, flashcards: null, created_at: '2026-11-20T10:00:00.000Z', updated_at: '' }])), NOTES);
  await page.goto('/lectures/m');
  const card = page.locator('ol').filter({ hasText: 'The chain rule is on the exam!' });
  await expect(card.getByRole('listitem')).toHaveCount(3); // the star and the note two seconds later are one moment
  if (process.env.SHOTS) { await page.waitForTimeout(600); await card.scrollIntoViewIfNeeded(); await page.screenshot({ path: `${process.env.SHOTS}/jot-${locale}.png` }); }
  await card.getByRole('button', { name: `${tj.change}: f(g(x)) = drawing on the bord` }).click();
  await expect(card.getByLabel(tj.change, { exact: true })).toBeFocused();
  await card.getByLabel(tj.change, { exact: true }).fill('f(g(x)) = drawing on the board');
  expect(await hasHorizontalOverflow(page)).toBe(false);
  await page.keyboard.press('Enter');
  await expect(card).toContainText('on the board');
  await card.getByRole('button', { name: `${tj.change}: why does` }).click();
  await card.getByLabel(tj.change, { exact: true }).fill('');
  await page.keyboard.press('Enter');
  await expect(card.getByRole('listitem')).toHaveCount(2);
  await page.evaluate(() => scrollTo(0, 0));
  expect(await violations(page)).toEqual([]);

  await page.getByRole('radio', { name: t.lectures.tabsView.transcript }).click();
  await page.getByRole('button', { name: t.lectures.transcriptTools.edit, exact: true }).click();
  await page.locator('textarea').last().fill('The chain rule. It is on the exam.');
  await page.getByRole('button', { name: t.lectures.transcriptTools.saveEdits }).click();
  await expect(page.getByText('It is on the exam.')).toBeVisible();
  const kept = await page.evaluate(() => (JSON.parse(localStorage.getItem('bw.lectures')!) as { segments: unknown[] }[])[0].segments.at(-1));
  expect(kept).toEqual({ start: 200, text: 'The chain rule. It is on the exam.', jots: [{ at: 232, text: 'f(g(x)) = drawing on the board' }] });
});
