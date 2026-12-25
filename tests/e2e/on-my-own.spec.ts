import type { Page } from '@playwright/test';
import { test, expect, onboard, hasHorizontalOverflow } from './fixtures';
import { violations } from './axe';
import { en } from '../../src/i18n/en';
import { he } from '../../src/i18n/he';
import { ar } from '../../src/i18n/ar';
import { ru } from '../../src/i18n/ru';
import { OWN_TEXTS } from '../../src/features/tutor/ownTexts';

const dicts = { en, he, ar, ru };
type Locale = keyof typeof dicts;
const question = (prompt: string, answer: string) => ({
  kind: 'input', prompt, options: [], correctIndex: -1, answer, accepted: [], check: '', hint: 'Undo the plus first.', moreHints: [], explanation: `It is ${answer}.`,
});
const THREE = [question('Solve $3(x+2) = 18$. x = ?', '4'), question('Solve $5(x-1) = 15$. x = ?', '4'), question('Solve $4(x+1) = 28$. x = ?', '6')];

const tutor = async (page: Page) => {
  const said: string[] = [];
  await page.route('**/api/ai/tutor', (route) => {
    const { input } = route.request().postDataJSON() as { input: { messages: { content: string }[] } };
    said.push(input.messages.at(-1)!.content);
    return route.fulfill({ contentType: 'text/event-stream', body: `data: ${JSON.stringify({ text: `Answer ${said.length}: what comes next?` })}\n\ndata: [DONE]\n\n` });
  });
  return said;
};
const chat = async (page: Page, locale: Locale) => {
  const t = dicts[locale];
  for (const [i, text] of ['Solve 2(x+3) = 10?', 'x = 2'].entries()) {
    await page.getByRole('textbox', { name: t.tutor.placeholder }).fill(text);
    await page.getByRole('button', { name: t.tutor.send }).click();
    await expect(page.getByText(`Answer ${i + 1}:`)).toBeVisible();
  }
};
const answer = async (page: Page, locale: Locale, text: string) => {
  const t = dicts[locale];
  await page.getByRole('textbox', { name: t.quiz.yourAnswer }).fill(text);
  await page.getByRole('button', { name: t.quiz.check, exact: true }).click();
  await page.getByRole('button', { name: t.quiz.next }).or(page.getByRole('button', { name: t.quiz.finish })).click();
};

for (const locale of ['en', 'he', 'ar', 'ru'] as const) {
  test(`after a chat: a guess, three questions without help, and the miss goes back to the tutor (${locale})`, async ({ page }) => {
    const t = dicts[locale], tx = OWN_TEXTS[locale];
    await page.setViewportSize({ width: 360, height: 640 });
    const said = await tutor(page);
    const sent: { turns: { content: string }[] }[] = [];
    await page.route('**/api/ai/onMyOwn', (route) => {
      sent.push((route.request().postDataJSON() as { input: { turns: { content: string }[] } }).input);
      return route.fulfill({ json: { data: { nothing: false, questions: THREE } } });
    });
    await onboard(page, { locale });
    await page.goto('/tutor');
    await expect(page.getByRole('button', { name: tx.open })).toHaveCount(0);
    await chat(page, locale);
    await page.getByRole('button', { name: tx.open }).click();
    await expect(page.getByRole('heading', { name: tx.title })).toBeFocused();
    await expect(page.getByRole('textbox', { name: t.tutor.placeholder })).toBeHidden();
    expect(sent).toHaveLength(0); // looking costs nothing
    expect(await hasHorizontalOverflow(page)).toBe(false);
    expect(await violations(page)).toEqual([]);

    await page.getByRole('button', { name: tx.guess(3), exact: true }).click();
    await expect(page.getByRole('button', { name: t.quiz.hint, exact: true })).toHaveCount(0);
    expect(sent[0].turns.map((m) => m.content)).toEqual(['Solve 2(x+3) = 10?', expect.stringContaining('Answer 1'), 'x = 2', expect.stringContaining('Answer 2')]);
    await answer(page, locale, '4');
    await answer(page, locale, '16');
    await answer(page, locale, '6');
    await expect(page.getByText(tx.fewer(3, 2))).toBeVisible();
    await expect(page.getByText(tx.some)).toBeVisible();
    expect(await hasHorizontalOverflow(page)).toBe(false);
    expect(await violations(page)).toEqual([]);
    // The miss waits in the weak spots, with its hint for the next time.
    const kept = await page.evaluate(() => Object.values(JSON.parse(localStorage.getItem('bw.mistakes') ?? '{}') as Record<string, { question: { prompt: string; hint: string }; picked: string }>));
    expect(kept.map((m) => [m.question.prompt, m.question.hint, m.picked])).toEqual([[THREE[1].prompt, THREE[1].hint, '16']]);

    await page.getByRole('button', { name: tx.together }).click();
    await expect(page.getByText('Answer 3:')).toBeVisible();
    expect(said[2]).toBe(tx.message([{ question: THREE[1].prompt, said: '16' }]));
  });
}

test('"back" leads to the chat and keeps what was typed; a refresh asks for the guess again', async ({ page }) => {
  await tutor(page);
  let calls = 0;
  await page.route('**/api/ai/onMyOwn', (route) => { calls++; return route.fulfill({ json: { data: { nothing: false, questions: THREE } } }); });
  const tx = OWN_TEXTS.en;
  await onboard(page);
  await page.goto('/tutor');
  await chat(page, 'en');
  const box = page.getByRole('textbox', { name: en.tutor.placeholder });
  await box.fill('half a thought');
  await page.getByRole('button', { name: tx.open }).click();
  await page.goBack();
  await expect(box).toHaveValue('half a thought');
  await expect(page.getByRole('button', { name: tx.open })).toBeFocused();
  await page.keyboard.press('Enter');
  await page.getByRole('button', { name: tx.guess(3), exact: true }).click();
  for (const a of ['4', '4', '6']) await answer(page, 'en', a);
  await expect(page.getByText(tx.as(3))).toBeVisible();
  await expect(page.getByText(tx.all)).toBeVisible();
  await expect(page.getByRole('button', { name: tx.together })).toHaveCount(0);
  await page.reload();
  await expect(page.getByText(tx.ask)).toBeVisible();
  expect(calls).toBe(1);
  await page.getByRole('button', { name: tx.back }).click();
  await expect(page.getByText('Answer 2:')).toBeVisible();
});

test('a failed try can be made again, and a chat about nothing says so', async ({ page }) => {
  await tutor(page);
  const replies = [{ status: 502, json: { error: 'Broken' } }, { json: { data: { nothing: true, questions: [] } } }];
  await page.route('**/api/ai/onMyOwn', (route) => route.fulfill(replies.shift()!));
  const tx = OWN_TEXTS.en;
  await onboard(page);
  await page.goto('/tutor');
  await chat(page, 'en');
  await page.getByRole('button', { name: tx.open }).click();
  await page.getByRole('button', { name: tx.guess(2), exact: true }).click();
  await expect(page.getByRole('alert')).toBeVisible();
  await page.getByRole('button', { name: en.common.tryAgain }).click();
  await expect(page.getByText(tx.nothing)).toBeVisible();
  await page.getByRole('button', { name: tx.back }).last().click();
  await expect(page.getByText('Answer 2:')).toBeVisible();
});
