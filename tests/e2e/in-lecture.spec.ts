import { test, expect, hasHorizontalOverflow, onboard } from './fixtures';
import { violations } from './axe';
import { RETRY_TEXTS } from '../../src/features/learn/retryTexts';
import { en } from '../../src/i18n/en';
import { he } from '../../src/i18n/he';
import { ar } from '../../src/i18n/ar';
import { ru } from '../../src/i18n/ru';

const DICTS = { en, he, ar, ru };
const TEXT = {
  en: { q: 'What happens to most human enzymes above 40 degrees?', right: 'They stop working', wrong: 'They work faster', why: 'Heat changes their shape.', before: 'So let us look at fever. ', said: 'Above forty degrees most human enzymes lose their shape' },
  he: { q: 'מה קורה לרוב האנזימים של האדם מעל 40 מעלות?', right: 'הם מפסיקים לעבוד', wrong: 'הם עובדים מהר יותר', why: 'החום משנה את הצורה שלהם.', before: 'אז בואו נדבר על חום גוף גבוה. ', said: 'מעל ארבעים מעלות רוב האנזימים של האדם מאבדים את הצורה' },
  ar: { q: 'ماذا يحدث لمعظم إنزيمات الإنسان فوق 40 درجة؟', right: 'تتوقف عن العمل', wrong: 'تعمل أسرع', why: 'الحرارة تغيّر شكلها.', before: 'لننظر إذن إلى الحمّى. ', said: 'فوق أربعين درجة تفقد معظم إنزيمات الإنسان شكلها' },
  ru: { q: 'Что происходит с большинством ферментов человека выше 40 градусов?', right: 'Они перестают работать', wrong: 'Они работают быстрее', why: 'Жар меняет их форму.', before: 'Итак, посмотрим на жар. ', said: 'Выше сорока градусов большинство ферментов человека теряют форму' },
};

for (const locale of ['en', 'he', 'ar', 'ru'] as const) {
  test(`a wrong answer shows where the lecture says it, without leaving the quiz (${locale})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const t = DICTS[locale], x = TEXT[locale];
    await onboard(page, { locale });
    const q = (prompt: string, from?: string) => ({ kind: 'choice', prompt, options: [x.wrong, x.right, '37', '38'], correctIndex: 1, answer: x.right, accepted: [], check: '', hint: '', explanation: x.why, from });
    const lecture = { id: 'q1', title: 'E', source: 'record', language: 'auto', status: 'ready', duration_sec: 1200, slides_text: null,
      segments: [{ start: 0, text: x.before }, { start: 995, text: `${x.before}${x.said}. ${x.why}` }],
      notes: { title: 'E', summary: 'S', mode: 'detailed', sections: [{ heading: 'H', points: ['P'] }], keyTerms: [], reminders: [] },
      quiz: { questions: [q(x.q, x.said), q(`2. ${x.q}`, 'words that nobody ever said in this lecture')] }, flashcards: null, created_at: new Date().toISOString(), updated_at: '' };
    await page.evaluate((l) => localStorage.setItem('bw.lectures', JSON.stringify([l])), lecture);
    await page.goto('/lectures/q1');
    const place = page.getByText(t.lectureWords.at('16:35'));
    const wrong = async () => {
      await page.getByRole('radio', { name: x.wrong }).click();
      await page.getByRole('button', { name: t.quiz.check, exact: true }).click();
      await expect(place).toHaveCount(0); // not before the answer: it would give it away
      await page.getByRole('button', { name: RETRY_TEXTS[locale].show }).click();
      await expect(page.getByText(x.why).first()).toBeVisible();
    };
    await page.getByRole('radio', { name: t.lectures.tabsView.quiz }).click();
    await wrong();
    await expect(place).toBeVisible();
    await expect(page.locator('q', { hasText: x.said })).toBeVisible();
    await page.getByText(t.lectureWords.around).click();
    await expect(page.locator('mark')).toHaveText(x.said);
    expect(await hasHorizontalOverflow(page)).toBe(false);
    if (process.env.SHOTS) { await place.scrollIntoViewIfNeeded(); await page.screenshot({ path: `${process.env.SHOTS}/il-${locale}.png` }); }
    await page.evaluate(() => window.scrollTo(0, 0));
    expect(await violations(page)).toEqual([]);

    await page.getByRole('button', { name: t.quiz.next }).click();
    await wrong();
    await expect(page.getByText(t.lectureWords.title)).toHaveCount(0); // nothing is claimed for words that aren't there
    await page.getByRole('button', { name: t.quiz.finish }).click();
    await page.locator('summary', { hasText: x.q }).first().click();
    await expect(place).toBeVisible();
    await page.waitForTimeout(400);

    // Weak spots ask the same question again, away from the lecture.
    await page.evaluate(() => { const k = 'bw.mistakes'; localStorage.setItem(k, localStorage.getItem(k)!.replace(/"lastWrong":\d+/g, '"lastWrong":1000')); });
    await page.goto('/practice');
    await page.getByRole('button', { name: t.weak.start }).click();
    for (let i = 0; i < 2 && !(await page.getByText(x.q, { exact: true }).isVisible()); i++) {
      await wrong();
      await page.getByRole('button', { name: t.quiz.next }).click();
    }
    await wrong();
    await expect(place).toBeVisible();
    await expect(page.getByRole('button', { name: t.lectures.transcriptTools.playFrom('16:35') })).toHaveCount(0); // no recording here
  });
}
