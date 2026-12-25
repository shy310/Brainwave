import { test, expect, onboard } from './fixtures';
import { en } from '../../src/i18n/en';
import { he } from '../../src/i18n/he';

const NOTES = { title: 'Derivatives', summary: 'The derivative is the slope of the tangent line.', mode: 'detailed',
  sections: [{ heading: 'Definition', points: ['A derivative measures the instantaneous rate of change.'] }], keyTerms: [], reminders: [] };
const lecture = { id: 'lec1', title: 'Derivatives', source: 'text', language: 'auto', status: 'ready', duration_sec: 0,
  segments: [{ start: 0, text: 'Today: the derivative as the slope of the tangent line.' }], slides_text: null, notes: NOTES,
  quiz: null, flashcards: null, created_at: '2026-11-03T10:00:00.000Z', updated_at: '' };

for (const lang of ['en', 'he'] as const) {
  const t = lang === 'he' ? he : en;
  const ta = t.lectures.askPanel;

  test(`ask about the lecture from anywhere, or about selected text (${lang})`, async ({ page }) => {
    const asked: { lecture?: { text: string }; messages: { content: string }[] }[] = [];
    await page.route('**/api/ai/tutor', (route) => {
      asked.push((route.request().postDataJSON() as { input: (typeof asked)[number] }).input);
      return route.fulfill({ headers: { 'Content-Type': 'text/event-stream' }, body: 'data: {"text":"It is the limit of secant slopes."}\n\ndata: [DONE]\n\n' });
    });
    await onboard(page, { hebrew: lang === 'he' });
    await page.evaluate((l) => localStorage.setItem('bw.lectures', JSON.stringify([l])), lecture);
    await page.goto('/lectures/lec1');

    // Ask in the lecture's bar opens the tutor with this lecture as context.
    await page.getByRole('button', { name: ta.open, exact: true }).click();
    const dialog = page.getByRole('dialog', { name: ta.title });
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: t.lectures.askStarters[0] }).click();
    await expect(dialog.getByText('It is the limit of secant slopes.')).toBeVisible();
    expect(asked[0].lecture?.text).toContain('slope of the tangent line');
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();

    // Select a phrase in the notes: Ask AI explains it beside the notes, straight away.
    const quote = 'A derivative measures the instantaneous rate of change.';
    await page.evaluate(() => {
      const el = [...document.querySelectorAll('li')].find((n) => n.textContent?.includes('instantaneous rate of change'))!;
      const range = document.createRange();
      range.selectNodeContents(el);
      const sel = document.getSelection()!;
      sel.removeAllRanges();
      sel.addRange(range);
    });
    await expect(page.getByRole('button', { name: ta.aboutSelection })).toBeHidden(); // the notes' own toolbar instead
    await page.getByRole('toolbar', { name: t.lectures.highlights.toolbar }).getByRole('button', { name: t.lectures.highlights.ask }).click();
    await expect(dialog).toBeVisible();
    await expect.poll(() => asked.length).toBe(2);
    expect(asked[1].messages.at(-1)!.content).toBe(ta.explain(quote));
    await expect(dialog.getByText('It is the limit of secant slopes.').last()).toBeVisible();
    await dialog.getByRole('textbox').fill('why instantaneous?');
    await dialog.getByRole('textbox').press('Enter');
    await expect.poll(() => asked.length).toBe(3);
    expect(asked[2].messages.at(-1)!.content).toBe('why instantaneous?');

    // Closing and opening Ask again keeps the same conversation.
    await page.getByRole('button', { name: ta.close }).click();
    await expect(dialog).toBeHidden();
    await page.getByRole('button', { name: ta.open, exact: true }).click();
    await expect(dialog.getByText('why instantaneous?')).toBeVisible();
  });
}

test('on a phone the tools are one tap away, and their bar covers nothing at the end of the notes', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await onboard(page);
  const long = { ...lecture, notes: { ...NOTES, sections: Array.from({ length: 6 }, (_, i) => ({ heading: `Part ${i + 1}`, points: ['A derivative measures the instantaneous rate of change.'] })) } };
  await page.evaluate((l) => localStorage.setItem('bw.lectures', JSON.stringify([l])), long);
  await page.goto('/lectures/lec1');
  const dock = page.getByRole('navigation').filter({ has: page.getByRole('button', { name: en.lectures.askPanel.open, exact: true }) });
  await expect(dock).toBeInViewport({ ratio: 1 });
  await expect(dock.getByRole('radio')).toHaveCount(2);
  await expect(dock.locator('a[href^="/podcasts"], a[href^="/videos"]')).toHaveCount(2);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(300);
  const top = (await dock.boundingBox())!.y;
  const lowest = await page.locator('main').evaluate((m) => Math.max(...[...m.querySelectorAll('button, a')].filter((e) => !e.closest('nav') && getComputedStyle(e).position !== 'fixed' && e.checkVisibility()).map((e) => e.getBoundingClientRect().bottom)));
  expect(lowest, 'the last thing to press is above the bar').toBeLessThanOrEqual(top);
});
