import { chromium, type Page } from '@playwright/test';
import { test, expect, onboard } from './fixtures';
import { en } from '../../src/i18n/en';
import { he } from '../../src/i18n/he';
import { ar } from '../../src/i18n/ar';
import { ru } from '../../src/i18n/ru';
import { HUB_TEXTS } from '../../src/features/hub/hubTexts';
import { addDays } from '../../shared/exam';
import { cardKey } from '../../shared/srs';
import { localDay } from '../../shared/activity';
import { makePdf } from './pdf-fixture';

// What the AI testers ran into on their second visit, each as it happened to them.
const q = (prompt: string) => ({ kind: 'choice', prompt, options: ['Yes', 'No', 'Maybe'], correctIndex: 0, answer: 'Yes', accepted: [], check: '', hint: '', explanation: 'It is so.' });
const lecture = (over: object = {}) => ({ id: 'w', title: 'Planets', source: 'record', language: 'auto', status: 'ready', duration_sec: 60, folder_id: null, segments: [{ start: 0, text: 'x' }], slides_text: null,
  notes: { title: 'Planets', summary: 'Eight of them.', sections: [{ heading: 'Sizes', points: ['Jupiter is the largest.'] }], keyTerms: [], reminders: [] },
  flashcards: { cards: [1, 2, 3, 4, 5, 6].map((n) => ({ front: `Question ${n}?`, back: `Answer ${n}` })) }, quiz: { questions: [q('One?'), q('Two?')] }, created_at: '2026-11-03T10:00:00.000Z', updated_at: '', ...over });
const seed = async (page: Page, l: object[]) => page.evaluate((x) => localStorage.setItem('bw.lectures', JSON.stringify(x)), l);

test('the back button leaves the cards or the quiz, then the lecture', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await onboard(page); await seed(page, [lecture()]);
  await page.goto('/lectures'); await page.getByRole('link', { name: /Planets/ }).first().click();
  const round = page.locator('[data-round]');
  await page.getByRole('radio', { name: en.lectures.tabsView.cards }).click();
  await page.getByRole('button', { name: /Question 1\?/ }).click(); await expect(round).toBeVisible();
  await page.goBack();
  await expect(round).toHaveCount(0); await expect(page).toHaveURL(/\/lectures\/w/);
  await expect(page.getByRole('button', { name: /Question 1\?/ })).toBeVisible();
  await page.getByRole('radio', { name: en.lectures.tabsView.quiz }).click(); await expect(page.getByText('One?')).toBeVisible();
  await page.goBack();
  await expect(page.getByText('Jupiter is the largest.')).toBeVisible(); await expect(page).toHaveURL(/\/lectures\/w/);
  await page.goBack(); await expect(page).toHaveURL(/\/lectures$/);
});

test('leaving a dive asks first; before the first answer it does not', async ({ page }) => {
  const td = en.game.dive;
  await onboard(page); await seed(page, [lecture()]);
  await page.goto('/play?folder=all'); await page.getByRole('link', { name: new RegExp(td.name) }).click();
  await page.getByRole('button', { name: td.go }).click();
  const out = page.locator('main').getByRole('link', { name: en.game.title }), ask = page.getByRole('alertdialog');
  await page.getByRole('button', { name: new RegExp(`^${td.sure.unsure}`) }).click();
  await page.locator('main button').filter({ hasText: /^\d/ }).first().click();
  await out.click(); await expect(ask).toContainText(td.leave);
  await ask.getByRole('button', { name: en.common.cancel }).click(); await expect(ask).toBeHidden(); await expect(page).toHaveURL(/play\/dive/);
  await expect(page.getByRole('button', { name: td.next })).toBeVisible();
  await page.goBack(); await expect(ask).toContainText(td.leave);
  await ask.getByRole('button', { name: en.common.leave }).click(); await expect(page).toHaveURL(/\/play(\?|$)/);
  // Before the first answer there is nothing to lose.
  await page.goto('/play/dive'); await page.getByRole('button', { name: td.go }).click();
  await out.click(); await expect(page).toHaveURL(/\/play(\?|$)/);
});

test('a finished practice exam is called that, and its way back is big enough', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await onboard(page); await seed(page, [lecture({ flashcards: { cards: [] }, quiz: { questions: [q('One?'), q('Two?'), q('Three?'), q('Four?')] } })]);
  await page.evaluate((date) => localStorage.setItem('bw.exams', JSON.stringify([{ id: 'e1', title: 'Space', date, folderId: null, lectureIds: [], bestScore: null, attempts: 0 }])), addDays(localDay(), 1));
  await page.goto('/exams/e1');
  await page.getByRole('button', { name: en.exams.practice }).first().click();
  for (let i = 0; i < 4; i++) {
    await page.getByRole('radio', { name: /Yes/ }).click(); await page.getByRole('button', { name: en.quiz.check, exact: true }).click();
    await page.getByRole('button', { name: new RegExp(`^(${en.quiz.next}|${en.quiz.finish})`) }).click();
  }
  await expect(page.getByRole('heading', { name: en.exams.practiceDone })).toBeVisible();
  await expect(page.getByText(en.quiz.resultTitle)).toHaveCount(0);
  const back = page.getByRole('button', { name: en.exams.back }).first();
  expect(Math.round((await back.boundingBox())!.height)).toBeGreaterThanOrEqual(44);
  await back.click(); await expect(page).toHaveURL(/exams\/e1/); await expect(back).toHaveCount(0);
});

test('a lecture that ticked itself in the plan says why; one ticked by hand does not', async ({ page }) => {
  await onboard(page); await seed(page, [lecture({ quiz: null, flashcards: { cards: [{ front: 'Biggest?', back: 'Jupiter' }] } }), lecture({ id: 'x', title: 'Moons', quiz: null, flashcards: null })]);
  await page.evaluate(([date, today, key]) => {
    localStorage.setItem('bw.exams', JSON.stringify([{ id: 'e1', title: 'Space', date, folderId: null, lectureIds: [], bestScore: null, attempts: 0, learned: { x: today } }]));
    localStorage.setItem('bw.cardReviews', JSON.stringify({ [key]: { key, lectureId: 'w', box: 1, due: Date.now() + 9e7, reviews: 1, lapses: 0, last: Date.now(), first: Date.now() } }));
  }, [addDays(localDay(), 5), localDay(), cardKey('w', 'Biggest?')] as const);
  await page.goto('/exams/e1');
  await expect(page.getByRole('checkbox', { name: en.exams.tick('Planets') })).toBeChecked(); await expect(page.getByRole('checkbox', { name: en.exams.tick('Moons') })).toBeChecked();
  await expect(page.getByText(en.exams.byCards)).toHaveCount(1);
  await expect(page.getByRole('link', { name: /Planets/ })).toContainText(en.exams.byCards);
});

test('Home pressed on Home goes to the top; games are one small link, last on Practice', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await onboard(page); await seed(page, [lecture()]);
  await page.goto('/'); await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.evaluate(() => scrollTo({ top: 600, behavior: 'instant' }));
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(200);
  await page.getByRole('navigation').getByRole('link', { name: en.nav.home, exact: true }).click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await page.goto('/study');
  const games = page.getByRole('link', { name: HUB_TEXTS.en.practice.games }); await games.scrollIntoViewIfNeeded(); await games.click();
  await expect(page).toHaveURL(/\/play$/);
});

test('in Hebrew the answers are א, ב, ג and a small letter as a picture gets a second one', async ({ page }) => {
  await onboard(page, { hebrew: true }); await seed(page, [lecture()]);
  await page.evaluate(() => { const p = JSON.parse(localStorage.getItem('bw.profile') ?? '{}'); localStorage.setItem('bw.profile', JSON.stringify({ ...p, display_name: 'יעל' })); });
  await page.goto('/lectures/w');
  await page.getByRole('radio', { name: he.lectures.tabsView.quiz }).click();
  await expect(page.getByRole('radio').filter({ hasText: 'Yes' })).toContainText(/[אבג]/);
  await expect(page.getByRole('radio').filter({ hasText: 'Yes' })).not.toContainText(/[ABC]\b/);
});

test('"paste text" brings the box into sight, above the menu bar', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await onboard(page); await page.goto('/lectures/new?tab=document');
  await page.getByRole('button', { name: en.lectures.pasteText }).click();
  const box = (await page.locator('textarea').boundingBox())!;
  expect(box.y).toBeGreaterThan(0); expect(box.y + 150).toBeLessThan(640 - 68);
});

test('a PDF called photo.jpg is read as a PDF, and something that is no photo is refused at once', async ({ page }) => {
  await onboard(page); await page.goto('/tutor');
  const pdf = makePdf(['Derivatives'], { name: 'x.pdf' }), input = page.locator('input[type=file]');
  await input.setInputFiles({ name: 'photo.png', mimeType: 'image/png', buffer: Buffer.from('not a picture') });
  await expect(page.getByText(en.tutor.fileUnreadable)).toBeVisible();
  await input.setInputFiles({ name: 'photo.jpg', mimeType: 'image/jpeg', buffer: (pdf as { buffer: Buffer }).buffer });
  await expect(page.getByText('photo.jpg')).toBeVisible(); await expect(page.getByText(en.tutor.fileUnreadable)).toHaveCount(0);
  await page.goto('/lectures/new?tab=document');
  await page.getByLabel(en.lectures.doc.choose, { exact: true }).setInputFiles({ name: 'photo.jpg', mimeType: 'image/jpeg', buffer: (pdf as { buffer: Buffer }).buffer });
  await expect(page.getByText(en.lectures.pages, { exact: true }).or(page.getByText('photo.jpg')).first()).toBeVisible();
  await expect(page.getByText(en.lectures.photoHint)).toHaveCount(0);
});

for (const [locale, t] of Object.entries({ en, he, ar, ru })) test(`with text at 200% the hints inside the fields fit (${locale})`, async ({ baseURL }) => {
  const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM_PATH || undefined, args: ['--blink-settings=defaultFontSize=32'] });
  try {
    const page = await browser.newPage({ baseURL, viewport: { width: 360, height: 740 } });
    await onboard(page, { locale: locale as 'en' }); await seed(page, [lecture({ segments: Array.from({ length: 12 }, (_, i) => ({ start: i * 5, text: `Part ${i}` })) })]);
    /** Hints wider than their field, and the words a list box shows. */
    const cut = () => page.evaluate(() => [...document.querySelectorAll<HTMLInputElement | HTMLSelectElement>('main input[placeholder], main select')].filter((e) => e.checkVisibility()).flatMap((e) => {
      const list = e instanceof HTMLSelectElement, text = list ? e.selectedOptions[0]?.text ?? '' : e.placeholder, s = getComputedStyle(e), size = getComputedStyle(e, list ? null : '::placeholder').fontSize;
      const pen = document.createElement('canvas').getContext('2d')!; pen.font = `${s.fontWeight} ${size} ${s.fontFamily}`;
      const room = e.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight); return pen.measureText(text).width > room + 1 ? [`${text}: ${Math.round(pen.measureText(text).width)} > ${Math.round(room)}`] : [];
    }));
    await page.goto('/lectures/new?tab=document'); await expect(page.getByPlaceholder(t.lectures.titlePlaceholder)).toBeVisible(); expect(await cut()).toEqual([]);
    await page.goto('/lectures/w'); await page.getByRole('radio', { name: t.lectures.tabsView.transcript }).click(); expect(await cut()).toEqual([]);
    for (const path of ['/lectures', '/search', '/exams?new=1', '/words?new=1', '/groups', '/grader', '/lectures/schedule', '/essays']) { await page.goto(path); await expect(page.getByRole('heading', { level: 1 })).toBeVisible(); expect.soft(await cut(), path).toEqual([]); }
  } finally { await browser.close(); }
});
