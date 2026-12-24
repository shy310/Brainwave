import type { Page } from '@playwright/test';
import { test, expect, onboard, hasHorizontalOverflow } from './fixtures';
import { en } from '../../src/i18n/en';
import { he } from '../../src/i18n/he';
import { ar } from '../../src/i18n/ar';
import { ru } from '../../src/i18n/ru';

const dicts = { en, he, ar, ru };
interface Sent { messages: { role: string; content: string }[]; attachment?: { name: string }; attachmentBack?: number }
const LONG = `${'Look at the second part again. What happens when you multiply it?\n\n'.repeat(4)}What do you get?`;

const answers = async (page: Page, text = LONG) => {
  const sent: Sent[] = [];
  await page.route('**/api/ai/tutor', (route) => {
    sent.push((route.request().postDataJSON() as { input: Sent }).input);
    return route.fulfill({ contentType: 'text/event-stream', body: `data: ${JSON.stringify({ text: `${text} (${sent.length})` })}\n\ndata: [DONE]\n\n` });
  });
  return sent;
};
const ask = async (page: Page, t: typeof en, text: string) => {
  await page.getByRole('textbox', { name: t.tutor.placeholder }).fill(text);
  await page.getByRole('button', { name: t.tutor.send }).click();
};

for (const locale of ['en', 'he', 'ar', 'ru'] as const) {
  test(`the whole answer and the quick replies stay above the message box on a small phone (${locale})`, async ({ page }) => {
    const t = dicts[locale] as typeof en;
    await page.setViewportSize({ width: 360, height: 640 });
    const sent = await answers(page, 'What do you get for the first part?');
    await onboard(page, { locale });
    await page.goto('/tutor');
    await ask(page, t, '6 x 17?');
    for (const reply of t.tutor.quick.tutor) await expect(page.getByRole('button', { name: reply })).toBeVisible();
    await page.getByRole('button', { name: t.tutor.quick.tutor[0] }).click();
    await expect(page.getByText('(2)')).toBeVisible();
    const box = page.locator('form').filter({ has: page.getByRole('textbox', { name: t.tutor.placeholder }) });
    const last = page.getByRole('button', { name: t.tutor.quick.tutor[2] });
    await expect.poll(async () => (await box.boundingBox())!.y - (await last.boundingBox())!.y - (await last.boundingBox())!.height).toBeGreaterThanOrEqual(0);
    expect(sent[1].messages.map((m) => m.content)).toEqual(['6 x 17?', expect.stringContaining('(1)'), t.tutor.quick.tutor[0]]);
    expect(await hasHorizontalOverflow(page)).toBe(false);
  });
}

test('a conversation is still there after closing the tab: open it, go on, delete it and put it back', async ({ page, context }) => {
  await onboard(page);
  await answers(page);
  await page.goto('/tutor');
  await ask(page, en, 'Why is the sky blue?');
  await expect(page.getByText('(1)')).toBeVisible();
  await page.reload();
  await expect(page.getByText('Why is the sky blue?')).toBeVisible(); // a refresh stays in the chat
  await page.close();

  const later = await context.newPage();
  const sent = await answers(later);
  await later.goto('/tutor');
  await expect(later.getByRole('heading', { name: en.tutor.emptyTitle })).toBeVisible();
  await later.getByRole('button', { name: en.tutor.history }).click();
  const sheet = later.getByRole('dialog', { name: en.tutor.history });
  await sheet.getByRole('button', { name: en.tutor.deleteChat('Why is the sky blue?') }).click();
  await expect(sheet.getByText(en.tutor.chatDeleted)).toBeVisible();
  await expect(sheet.getByRole('button', { name: en.tutor.undo })).toBeFocused();
  await later.keyboard.press('Enter');
  await sheet.getByRole('button', { name: /^Why is the sky blue/ }).click();
  await expect(sheet).toBeHidden();
  await expect(later.getByText('(1)')).toBeVisible();
  await ask(later, en, 'And at sunset?');
  await expect.poll(() => sent.length).toBe(1);
  expect(sent[0].messages).toHaveLength(3);

  // A new chat puts this one away, it doesn't erase it.
  await later.getByRole('button', { name: en.tutor.newChat }).click();
  await expect(later.getByRole('heading', { name: en.tutor.emptyTitle })).toBeVisible();
  await expect(later.getByRole('button', { name: en.tutor.history })).toBeVisible();
});

test('the tutor still sees the photo when the student answers its question', async ({ page }) => {
  const sent = await answers(page, 'What does the first line say?');
  await onboard(page);
  await page.goto('/tutor');
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
  await page.locator('input[type=file]').setInputFiles({ name: 'homework.png', mimeType: 'image/png', buffer: png });
  await expect(page.getByText('homework.png')).toBeVisible();
  await ask(page, en, 'Help me with number 3');
  await expect(page.getByText('(1)')).toBeVisible();
  // Also after a look at another page. On a phone the workspaces make room during a chat, so by the logo.
  await page.locator('header a[href="/"]').first().click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByText('(1)')).toHaveCount(0);
  await page.goBack();
  await ask(page, en, 'It says 2x = 8');
  await expect(page.getByText('(2)')).toBeVisible();
  expect(sent[0].attachmentBack).toBe(0);
  expect(sent[1].attachment?.name).toBe('homework.png');
  expect(sent[1].attachmentBack).toBe(2);
});

test('a question that lost its answer can be asked again after a refresh', async ({ page }) => {
  await page.route('**/api/ai/tutor', (route) => route.abort());
  await onboard(page);
  await page.goto('/tutor');
  await ask(page, en, 'What is a prime number?');
  await expect(page.getByRole('alert')).toBeVisible();
  await page.reload();
  await expect(page.getByText(en.tutor.unanswered)).toBeVisible();
  await page.unroute('**/api/ai/tutor');
  await answers(page);
  await page.getByRole('button', { name: en.common.tryAgain }).click();
  await expect(page.getByText('(1)')).toBeVisible();
  await expect(page.getByText('What is a prime number?')).toHaveCount(1);
});

test('signing out removes the conversations from the device', async ({ page }) => {
  await answers(page);
  await onboard(page);
  await page.goto('/tutor');
  await ask(page, en, 'A private question');
  await expect(page.getByText('(1)')).toBeVisible();
  await page.goto('/settings');
  await page.getByRole('button', { name: en.nav.signOut }).first().click();
  await expect.poll(() => page.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }).includes('A private question'))).toBe(false);
});
