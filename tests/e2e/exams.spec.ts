import type { Page } from '@playwright/test';
import { test, expect, hasHorizontalOverflow, onboard } from './fixtures';
import { violations } from './axe';
import { en } from '../../src/i18n/en';
import { he } from '../../src/i18n/he';
import { ar } from '../../src/i18n/ar';
import { ru } from '../../src/i18n/ru';
import { RETRY_TEXTS } from '../../src/features/learn/retryTexts';
import { STANDING_TEXTS } from '../../src/features/exams/standingTexts';

const CARDS: Record<string, string> = { 'Capital of France?': 'Paris', 'Capital of Japan?': 'Tokyo', 'Capital of Italy?': 'Rome', 'Capital of Peru?': 'Lima', 'Capital of Kenya?': 'Nairobi' };
const lecture = (id: string, title: string, cards: Record<string, string>) => ({ id, title, source: 'text', language: 'auto', status: 'ready', duration_sec: 0, folder_id: null,
  segments: [{ start: 0, text: 'x' }], slides_text: null, notes: null, quiz: null, created_at: '2026-11-03T10:00:00.000Z', updated_at: '',
  flashcards: { cards: Object.entries(cards).map(([front, back]) => ({ front, back })) } });

/** Answer every practice question right. */
const answerAll = async (page: Page, t: typeof en) => {
  for (let i = 0; i < 20; i++) {
    const done = page.getByRole('heading', { name: t.quiz.resultTitle });
    if (await done.isVisible()) return;
    const shown = await page.locator('main').innerText();
    const asked = Object.keys(CARDS).find((p) => shown.includes(p))!;
    await page.getByRole('radio', { name: new RegExp(CARDS[asked]) }).click();
    await page.getByRole('button', { name: t.quiz.check }).click();
    await page.getByRole('button', { name: new RegExp(`^(${t.quiz.next}|${t.quiz.finish})`) }).click();
  }
};

for (const lang of ['en', 'he'] as const) {
  const t = lang === 'he' ? he : en;
  const te = t.exams;

  test(`exam mode: add an exam, follow the plan, take a practice exam, see readiness (${lang})`, async ({ page }) => {
    await onboard(page, { hebrew: lang === 'he' });
    await page.evaluate((ls) => localStorage.setItem('bw.lectures', JSON.stringify(ls)),
      [lecture('geo', 'Geography', CARDS), lecture('hist', 'History', { 'Year of the French Revolution?': '1789' })]);
    const inAWeek = await page.evaluate(() => { const d = new Date(); d.setDate(d.getDate() + 7); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; });

    await page.goto('/lectures');
    await page.getByRole('region', { name: t.lectures.tools.title }).getByRole('link', { name: new RegExp(`^${t.lectures.tools.exams}`) }).click();
    await expect(page.getByRole('heading', { level: 1, name: te.title })).toBeVisible();
    await expect(page.getByText(te.empty)).toBeVisible();

    // Add: name, date, and just the Geography lecture.
    await page.getByRole('button', { name: te.add }).click();
    const sheet = page.getByRole('dialog', { name: te.add });
    await sheet.getByLabel(te.name).fill('Geography test');
    await sheet.getByLabel(te.date).fill(inAWeek);
    await sheet.getByLabel(te.covers).selectOption({ label: te.pickLectures });
    await expect(sheet.getByText(te.pickOne)).toBeVisible();
    await sheet.getByRole('checkbox', { name: 'Geography' }).click();
    await sheet.getByRole('button', { name: te.save }).click();
    await expect(sheet).toBeHidden();
    const row = page.getByRole('link', { name: /Geography test/ });
    await expect(row).toContainText(te.inDays(7));
    await expect(row.getByRole('img', { name: te.ready(0) })).toBeVisible();

    // The plan: seven days, the lecture on day one, practice at the end.
    await row.click();
    await expect(page.getByRole('heading', { level: 1, name: 'Geography test' })).toBeVisible();
    const plan = page.getByRole('region', { name: te.plan });
    await expect(plan.getByRole('listitem')).toHaveCount(7);
    await expect(plan.getByRole('listitem').first()).toContainText(te.today);
    await expect(plan.getByRole('listitem').first().getByRole('link', { name: te.learn('Geography') })).toHaveAttribute('href', '/lectures/geo');
    await expect(plan.getByRole('listitem').last().getByRole('button', { name: te.practice })).toBeVisible();
    await expect(plan.getByText(te.learn('History'))).toHaveCount(0);

    // A practice exam from the lecture's flashcards; a perfect score lifts readiness to 40%.
    await page.getByRole('button', { name: te.start }).click();
    await expect(page.getByRole('heading', { level: 1, name: new RegExp(te.practiceTitle) })).toBeVisible();
    await answerAll(page, t);
    await expect(page.getByText('100%')).toBeVisible();
    await page.getByRole('button', { name: te.back }).last().click();
    await expect(page.getByRole('img', { name: te.ready(40) })).toBeVisible();
    await expect(page.getByText(`${te.best(100)} · ${te.attempts(1)}`)).toBeVisible();

    // Home shows the coming exam.
    await page.goto('/');
    await expect(page.getByRole('link', { name: new RegExp(`Geography test · ${te.inDays(7)}`) })).toBeVisible();

    // Delete, with the app's confirm.
    await page.getByRole('region', { name: t.home.plan }).getByRole('link', { name: /Geography test/ }).click();
    await page.getByRole('button', { name: te.delete }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: t.common.delete }).click();
    await expect(page.getByText(te.empty)).toBeVisible();
  });
}

for (const lang of ['en', 'he', 'ar', 'ru'] as const) {
  const te = { en, he, ar, ru }[lang].exams, ts = STANDING_TEXTS[lang], t = { en, he, ar, ru }[lang];
  test(`a practice exam says which lecture to look at next, and remembers it (${lang})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await onboard(page, { locale: lang });
    const history = Object.fromEntries(Array.from({ length: 5 }, (_, i) => [`Event ${i}?`, `Year ${1900 + i}`]));
    await page.evaluate(([ls, exam]) => { localStorage.setItem('bw.lectures', JSON.stringify(ls)); localStorage.setItem('bw.exams', JSON.stringify([exam])); }, [
      [lecture('geo', 'Geography', CARDS), lecture('hist', 'History of the long nineteenth century and what came after it', history), lecture('empty', 'Nothing in it', {})],
      { id: 'ex', title: 'Finals', date: '2099-01-01', folderId: null, lectureIds: [], bestScore: null, attempts: 0 },
    ] as const);
    await page.goto('/exams/ex');
    // Nothing was asked, so nothing is called weak.
    await expect(page.getByRole('button', { name: te.start })).toBeVisible();
    await expect(page.getByRole('region', { name: ts.title })).toHaveCount(0);

    await page.getByRole('button', { name: te.start }).click();
    // Geography right, history wrong.
    for (let i = 0; i < 10; i++) {
      const shown = await page.locator('main').innerText();
      const place = Object.keys(CARDS).find((p) => shown.includes(p));
      const right = place ? CARDS[place] : history[Object.keys(history).find((p) => shown.includes(p))!];
      const radios = page.getByRole('radio').filter(place ? { hasText: right } : { hasNotText: right });
      await radios.first().click();
      await page.getByRole('button', { name: t.quiz.check }).click();
      if (!place) await page.getByRole('button', { name: RETRY_TEXTS[lang].show }).click();
      await page.getByRole('button', { name: new RegExp(`^(${t.quiz.next}|${t.quiz.finish})`) }).click();
    }
    const list = page.getByRole('region', { name: ts.title }), rows = list.getByRole('link');
    for (const seen of ['on the result', 'on the plan', 'after a reload']) {
      if (seen === 'on the plan') await page.getByRole('button', { name: te.back }).last().click();
      if (seen === 'after a reload') await page.reload();
      await expect(rows).toHaveCount(3);
      await expect(rows.nth(0)).toContainText(ts.right(0, 5));
      await expect(rows.nth(0)).toHaveAttribute('href', '/lectures/hist');
      await expect(rows.nth(1)).toContainText(ts.right(5, 5));
      await expect(rows.nth(2)).toContainText(ts.notYet);
      expect(await hasHorizontalOverflow(page)).toBe(false);
      await page.evaluate(() => window.scrollTo(0, 0));
      expect(await violations(page)).toEqual([]);
    }
    // The misses know their lecture.
    expect(await page.evaluate(() => Object.values(JSON.parse(localStorage.getItem('bw.mistakes')!) as Record<string, { lectureId: string }>).map((m) => m.lectureId))).toEqual(Array(5).fill('hist'));
  });
}
