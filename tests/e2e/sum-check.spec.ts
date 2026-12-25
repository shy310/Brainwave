import { test, expect, onboard, hasHorizontalOverflow } from './fixtures';
import { violations } from './axe';
import { CHECK_TEXTS } from '../../src/features/learn/checkTexts';
import { en } from '../../src/i18n/en';
import { he } from '../../src/i18n/he';
import { ar } from '../../src/i18n/ar';
import { ru } from '../../src/i18n/ru';

const REPLIES = {
  en: ['One bag weighs 4.5 kg, so three weigh $3 \\cdot 4.5 = 12.5$ kg. Now add the box.', 'Right: 13.5 + 2 = 15.5.'],
  he: ['שק אחד שוקל 4.5 ק״ג, ולכן שלושה שוקלים $3 \\cdot 4.5 = 12.5$ ק״ג. עכשיו מוסיפים את הארגז.', 'נכון: 13.5 + 2 = 15.5.'],
  ar: ['وزن الكيس الواحد 4.5 كغ، إذن وزن ثلاثة أكياس $3 \\cdot 4.5 = 12.5$ كغ. أضف الآن الصندوق.', 'صحيح: 13.5 + 2 = 15.5.'],
  ru: ['Один мешок весит 4,5 кг, значит, три весят $3 \\cdot 4{,}5 = 12{,}5$ кг. Теперь прибавь ящик.', 'Верно: 13,5 + 2 = 15,5.'],
};
const dicts = { en, he, ar, ru };

for (const locale of ['en', 'he', 'ar', 'ru'] as const) {
  test(`a wrong sum in the tutor's answer is put right under it, and a right one is left alone (${locale})`, async ({ page }) => {
    const t = dicts[locale] as typeof en, tx = CHECK_TEXTS[locale];
    let n = 0;
    await page.route('**/api/ai/tutor', (route) => route.fulfill({ contentType: 'text/event-stream', body: `data: ${JSON.stringify({ text: REPLIES[locale][n++] })}\n\ndata: [DONE]\n\n` }));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await onboard(page, { locale });
    await page.goto('/tutor');
    const ask = async (text: string) => {
      await page.getByRole('textbox', { name: t.tutor.placeholder }).fill(text);
      await page.getByRole('button', { name: t.tutor.send }).click();
    };
    await ask('3 x 4.5 + 2');
    const note = page.getByTestId('sum-check');
    await expect(note).toContainText(tx.title);
    await expect(note.locator('.katex')).toHaveCount(2);
    await expect(note).toContainText(locale === 'ru' ? '13,5' : '13.5');
    expect(await hasHorizontalOverflow(page)).toBe(false);
    expect(await violations(page)).toEqual([]);
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/sum-${locale}.png` });
    await ask('ok');
    await expect(page.getByText('15')).toBeVisible();
    await expect(note).toHaveCount(1);
  });
}

test('a wrong sum of the student’s own is not solved for them', async ({ page }) => {
  await page.route('**/api/ai/tutor', (route) => route.fulfill({ contentType: 'text/event-stream', body: `data: ${JSON.stringify({ text: 'You wrote $7 \\cdot 8 = 54$. How could you check that?' })}\n\ndata: [DONE]\n\n` }));
  await onboard(page);
  await page.goto('/tutor');
  await page.getByRole('textbox', { name: en.tutor.placeholder }).fill('7*8=54, right?');
  await page.getByRole('button', { name: en.tutor.send }).click();
  await expect(page.getByText('How could you check that?')).toBeVisible();
  await expect(page.getByTestId('sum-check')).toHaveCount(0);
});
