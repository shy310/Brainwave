import { test, expect, hasHorizontalOverflow, onboard } from './fixtures';
import { violations } from './axe';
import { en } from '../../src/i18n/en';
import { he } from '../../src/i18n/he';
import { ar } from '../../src/i18n/ar';
import { ru } from '../../src/i18n/ru';

const DICTS = { en, he, ar, ru };

const said = {
  en: ['Today we talk about enzymes.', 'Above forty degrees most human enzymes lose their shape, and then they stop working.'],
  he: ['היום נדבר על אנזימים.', 'מעל ארבעים מעלות רוב האנזימים של האדם מאבדים את הצורה שלהם ואז מפסיקים לעבוד.'],
  ar: ['سنتحدث اليوم عن الإنزيمات.', 'فوق أربعين درجة تفقد معظم إنزيمات الإنسان شكلها ثم تتوقف عن العمل.'],
  ru: ['Сегодня говорим о ферментах.', 'Выше сорока градусов большинство ферментов человека теряют форму и перестают работать.'],
};
const answer = { en: 'Heat changes their shape.', he: 'החום משנה את הצורה שלהם.', ar: 'الحرارة تغيّر شكلها.', ru: 'Жар меняет их форму.' };

for (const locale of ['en', 'he', 'ar', 'ru'] as const) {
  test(`an answer about a lecture shows where the lecture says it, and opens it there (${locale})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const t = DICTS[locale];
    const replies = [`${answer[locale]}\n{{lecture: ${said[locale][1]}}}`, `${answer[locale]}\n{{lecture: one two three four five six seven}}`];
    await page.route('**/api/ai/tutor', (route) => route.fulfill({ headers: { 'Content-Type': 'text/event-stream' }, body: `data: ${JSON.stringify({ text: replies.shift() })}\n\ndata: [DONE]\n\n` }));
    await onboard(page, { locale });
    const filler = Array.from({ length: 30 }, (_, i) => ({ start: 10 + i * 30, text: `${said[locale][0]} ${i}. `.repeat(6) }));
    const lecture = { id: 'q1', title: 'E', source: 'record', language: 'auto', status: 'ready', duration_sec: 1200, slides_text: null,
      segments: [{ start: 0, text: said[locale][0] }, ...filler, { start: 995, text: said[locale][1] }],
      notes: { title: 'E', summary: 'S', mode: 'detailed', sections: [{ heading: 'H', points: ['P'] }], keyTerms: [], reminders: [] },
      quiz: null, flashcards: null, created_at: new Date().toISOString(), updated_at: '' };
    await page.evaluate((l) => localStorage.setItem('bw.lectures', JSON.stringify([l])), lecture);
    await page.goto('/lectures/q1');
    await page.getByRole('button', { name: t.lectures.askPanel.open, exact: true }).click();
    const dialog = page.getByRole('dialog', { name: t.lectures.askPanel.title });
    // The panel reaches the bottom of the screen: the page's own spacing doesn't push it up.
    await expect.poll(async () => { const b = (await dialog.boundingBox())!; return Math.round(b.y + b.height - page.viewportSize()!.height); }).toBe(0);
    const box = dialog.getByRole('textbox');
    await box.fill('?');
    await box.press('Enter');
    const link = dialog.getByRole('link', { name: said[locale][1].slice(0, 20) });
    await expect(link).toContainText(t.lectureWords.at('16:35'));
    await expect(dialog).not.toContainText('{{');
    expect(await hasHorizontalOverflow(page)).toBe(false);
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/rq-${locale}.png` });
    expect(await violations(page)).toEqual([]);

    await link.click();
    await expect(page.locator('#said')).toBeInViewport();
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/rq2-${locale}.png` });

    // Words the lecture never said are not shown as if it had.
    if (!(await dialog.isVisible())) await page.getByRole('button', { name: t.lectures.askPanel.open, exact: true }).click();
    // The same place can be opened again.
    await page.evaluate(() => window.scrollTo(0, 0));
    await link.click();
    await expect(page.locator('#said')).toBeInViewport();
    if (!(await dialog.isVisible())) await page.getByRole('button', { name: t.lectures.askPanel.open, exact: true }).click();
    await box.fill('??');
    await box.press('Enter');
    await expect(dialog.getByText(t.lectureWords.notFound)).toBeVisible();
    await expect(dialog).not.toContainText('one two three');
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/rq3-${locale}.png` });
  });
}
