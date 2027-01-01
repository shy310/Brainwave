import { test, expect, onboard, hasHorizontalOverflow } from './fixtures';
import { en } from '../../src/i18n/en';
import { he } from '../../src/i18n/he';
import { ar } from '../../src/i18n/ar';
import { ru } from '../../src/i18n/ru';
import { PRIVACY } from '../../src/features/settings/privacyText';
import { RETRY_TEXTS } from '../../src/features/learn/retryTexts';

const r = en.report;

test('a wrong tutor answer can be reported without leaving the chat, also after a failed try', async ({ page }) => {
  await page.route('**/api/ai/tutor', (route) => route.fulfill({ contentType: 'text/event-stream', body: 'data: {"text":"2 + 2 = 5"}\n\ndata: [DONE]\n\n' }));
  const sent: unknown[] = [];
  await page.route('**/api/report', (route) => {
    sent.push(route.request().postDataJSON());
    return sent.length === 1 ? route.fulfill({ status: 500, json: { error: 'no' } }) : route.fulfill({ json: { ok: true } });
  });
  await onboard(page);
  await page.goto('/tutor');
  await page.getByRole('textbox', { name: en.tutor.placeholder }).fill('What is 2 + 2?');
  await page.getByRole('button', { name: en.tutor.send }).click();
  await page.getByRole('button', { name: r.open, exact: true }).click();
  const sheet = page.getByRole('dialog', { name: r.title });
  await sheet.getByRole('radio', { name: r.reasons.unclear }).check();
  await sheet.getByLabel(r.note).fill('It is 4');
  await sheet.getByRole('button', { name: r.send }).click();
  await expect(sheet.getByRole('alert')).toHaveText(r.failed);
  await expect(sheet.getByLabel(r.note)).toHaveValue('It is 4'); // nothing typed is lost
  await sheet.getByRole('button', { name: r.send }).click();
  await expect(sheet.getByText(r.thanks)).toBeVisible();
  expect(sent[1]).toEqual({ kind: 'tutor', reason: 'unclear', note: 'It is 4', text: '2 + 2 = 5', locale: 'en' });
  await sheet.getByRole('button', { name: en.common.close }).last().click();
  await expect(sheet).toBeHidden();
  await expect(page.getByText('What is 2 + 2?')).toBeVisible();
});

test('a video, a podcast, a lecture and a quiz question can be reported too', async ({ page }) => {
  await onboard(page);
  const kinds: string[] = [];
  await page.route('**/api/report', (route) => { kinds.push((route.request().postDataJSON() as { kind: string; text: string }).kind); return route.fulfill({ json: { ok: true } }); });
  const send = async () => {
    const sheet = page.getByRole('dialog', { name: r.title });
    await sheet.getByRole('button', { name: r.send }).click();
    await expect(sheet.getByText(r.thanks)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(sheet).toBeHidden();
  };
  for (const path of ['/videos/example', '/podcasts/example']) {
    await page.goto(path);
    await page.getByRole('button', { name: r.open, exact: true }).click();
    await send();
  }
  await page.goto('/');
  await page.getByRole('button', { name: en.lectures.example.add }).click();
  await page.getByRole('button', { name: en.lectures.options.title }).click();
  await page.getByRole('button', { name: r.open, exact: true }).click();
  await send();
  await page.getByRole('radio', { name: 'Quiz' }).click();
  await page.getByRole('radiogroup', { name: en.quiz.yourAnswer }).getByRole('radio').first().click();
  await page.getByRole('button', { name: en.quiz.check, exact: true }).click();
  // The answers are mixed: after a wrong one comes a second look, and the button only with the answer.
  const show = page.getByRole('button', { name: RETRY_TEXTS.en.show }), report = page.getByRole('button', { name: r.open, exact: true });
  await expect(show.or(report)).toBeVisible();
  if (await show.isVisible()) await show.click();
  await report.click();
  await send();
  expect(kinds).toEqual(['video', 'podcast', 'notes', 'question']);
});

for (const [locale, t] of Object.entries({ en, he, ar, ru }) as ['en' | 'he' | 'ar' | 'ru', typeof en][]) {
  test(`the privacy page opens from Settings and without signing in (${locale})`, async ({ page }) => {
    await onboard(page, { locale });
    await page.goto('/settings');
    await page.getByRole('link', { name: t.landing.privacy }).click();
    await expect(page.getByRole('heading', { level: 1, name: PRIVACY[locale].title })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2 })).toHaveCount(PRIVACY[locale].sections.length);
    expect(await hasHorizontalOverflow(page)).toBe(false);
    await page.evaluate(() => localStorage.removeItem('bw.demoUser'));
    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });
}
