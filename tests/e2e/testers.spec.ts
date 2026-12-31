import type { Page } from '@playwright/test';
import { test, expect, onboard } from './fixtures';
import { en } from '../../src/i18n/en';
import { he } from '../../src/i18n/he';
import { DOCK_TEXTS } from '../../src/features/learn/dockTexts';
import { RETRY_TEXTS } from '../../src/features/learn/retryTexts';

// What the AI testers ran into, each as it happened to them.
const card = (n: number) => ({ front: `Question ${n}?`, back: `Answer ${n}` });
const q = (prompt: string) => ({ kind: 'choice', prompt, options: ['Yes', 'No', 'Maybe'], correctIndex: 0, answer: 'Yes', accepted: [], check: '', hint: '', explanation: 'It is so.' });
const lecture = (over: object = {}) => ({ id: 'w', title: 'Planets', source: 'record', language: 'auto', status: 'ready', duration_sec: 60, folder_id: null, segments: [{ start: 0, text: 'x' }], slides_text: null,
  notes: { title: 'Planets', summary: 'Eight of them.', sections: [{ heading: 'Sizes', points: ['Jupiter is the largest.'] }], keyTerms: [], reminders: [] },
  flashcards: { cards: [1, 2, 3].map(card) }, quiz: null, created_at: new Date().toISOString(), updated_at: '', ...over });
const seed = async (page: Page, l: object[]) => page.evaluate((x) => localStorage.setItem('bw.lectures', JSON.stringify(x)), l);

test('pasted text is still there after leaving the page, and gone once it is a lecture', async ({ page }) => {
  await page.route('**/api/ai/lectureNotes', (r) => r.fulfill({ status: 503, json: { error: 'off' } }));
  await onboard(page); await page.goto('/lectures/new?tab=document');
  await page.getByRole('button', { name: en.lectures.pasteText }).click();
  const box = page.locator('textarea'), text = 'Photosynthesis turns light into sugar. '.repeat(12); await box.fill(text);
  await page.goto('/study'); await page.goto('/lectures/new?tab=document');
  await expect(box).toHaveValue(text);
  await page.getByRole('button', { name: en.lectures.create, exact: true }).click();
  await expect(page).toHaveURL(/\/lectures\/(?!new)[\w-]+$/);
  await page.goto('/lectures/new?tab=document'); await expect(box).toHaveCount(0);
});

/** Buttons that Wave's body lies on right now. */
const onButtons = (page: Page) => page.evaluate(() => {
  const self = document.querySelector<HTMLElement>('.wave-self'), b = self?.querySelector('[data-p=body]')?.getBoundingClientRect();
  if (!b?.width || !self!.checkVisibility()) return [];
  return [...document.querySelectorAll<HTMLElement>('main button, nav button, nav a')].filter((e) => { const r = e.getBoundingClientRect(); return e.checkVisibility() && r.left < b.right - 8 && r.right > b.left + 8 && r.top < b.bottom - 6 && r.bottom > b.top + 10; }).map((e) => e.textContent || e.getAttribute('aria-label'));
});

test('while something is being made, Wave stays off the flashcards and the note about it covers nothing', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route('**/api/ai/**', () => { /* never answers */ });
  await onboard(page); await seed(page, [lecture({ segments: [{ start: 0, text: 'There are eight planets. Jupiter is the largest of them.' }] })]);
  await page.goto('/lectures/w'); await page.getByRole('radio', { name: en.lectures.tabsView.quiz }).click();
  await page.getByRole('button', { name: en.lectures.makeQuiz }).click(); await expect(page.getByText(en.lectures.makingQuiz)).toBeVisible();
  await page.getByRole('radio', { name: en.lectures.tabsView.cards }).click();
  const deck = page.getByRole('button', { name: /Question 1\?/ }); await expect(deck).toBeVisible();
  for (let i = 0; i < 6; i++) { await page.waitForTimeout(500); expect(await onButtons(page)).toEqual([]); }
  await deck.click(); await expect(page.locator('[data-round]')).toBeVisible();
  for (let i = 0; i < 8; i++) { await page.waitForTimeout(500); expect(await onButtons(page)).toEqual([]); }
  // On the page itself the note is a line above what is read, and does not float over it.
  await page.getByRole('button', { name: DOCK_TEXTS.en.leave }).click();
  const note = page.getByRole('button', { name: en.jobs.count(1) }); await expect(note).toBeVisible();
  expect(await note.evaluate((e) => { for (let x: Element | null = e; x; x = x.parentElement) if (getComputedStyle(x).position === 'fixed') return true; return false; })).toBe(false);
});

test('the way out of a quiz stays in sight, and only the open question is marked as open', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 640 });
  await onboard(page); await seed(page, [lecture({ quiz: { questions: [q(`One? ${'A longer question. '.repeat(14)}`), q('Two?'), q('Three?')] } })]);
  await page.goto('/lectures/w'); await page.getByRole('radio', { name: en.lectures.tabsView.quiz }).click();
  const top = page.locator('[data-round-top]'), open = top.locator('.bg-brand-600'); await expect(open).toHaveCount(1);
  await page.getByRole('radio', { name: /Yes/ }).click(); await page.getByRole('button', { name: en.quiz.check, exact: true }).click();
  await expect(page.getByRole('button', { name: new RegExp(`^${en.quiz.next}`) })).toBeVisible();
  await expect(open).toHaveCount(0);
  await page.evaluate(() => scrollTo({ top: 400, behavior: 'instant' }));
  expect((await top.boundingBox())!.y).toBeGreaterThanOrEqual(-1); expect((await top.boundingBox())!.y).toBeLessThan(10);
});

test('an arrow between Hebrew words points the way they are read', async ({ page }) => {
  await onboard(page, { hebrew: true });
  await seed(page, [lecture({ notes: { title: 'הלב', summary: 'מחזור הדם.', sections: [{ heading: 'מסלול', points: ['לב → ריאות → לב', 'CO2 → O2'] }], keyTerms: [], reminders: [] } })]);
  await page.goto('/lectures/w');
  const line = page.getByText(/לב/).filter({ hasText: 'ריאות' }).last(); await expect(line).toBeVisible();
  await expect(page.locator('[data-turned]')).toHaveCount(2);
  expect(await line.evaluate((e) => (e.closest('li') ?? e).textContent)).toContain('לב → ריאות → לב');
});

test('a session without an end can be ended, and ending early never says that the time is up', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await onboard(page, { hebrew: true });
  await page.evaluate((n) => localStorage.setItem('bw.focus', JSON.stringify({ phase: 'focus', open: true, focusMs: n, endsAt: Date.now() + n - 60_000, pausedLeft: null, credited: 0, chosen: 25 })), 25 * 60_000);
  await page.goto('/study');
  const bar = page.getByRole('region', { name: he.focus.title }); await expect(bar).toBeVisible();
  await expect(bar.getByRole('button', { name: he.focus.end, exact: true })).toBeVisible(); expect(await bar.evaluate((e) => e.scrollWidth <= e.clientWidth + 1)).toBe(true);
  await bar.getByRole('button', { name: he.focus.toBreak }).click();
  await expect(bar.getByText(he.focus.doneTitle)).toHaveCount(0); await expect(bar.getByText(he.focus.stopped('X').split('X')[0].trim())).toBeVisible();
});

test('asked to look again, every answer is in sight above the sheet', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  const long = (n: string) => `${n} because it takes the blood all the way round the body, and that needs a higher pressure`;
  await onboard(page); await seed(page, [lecture({ quiz: { questions: [{ ...q('Why is the left wall of the heart thicker than the right wall?'), options: ['One', 'Two', 'Three', 'Four'].map(long), answer: long('One'), whyNot: ['', 'Look at where the blood goes from there, and how far it has to travel.', '', ''] }, q('Two?')] } })]);
  await page.goto('/lectures/w'); await page.getByRole('radio', { name: en.lectures.tabsView.quiz }).click();
  await page.getByRole('radio', { name: /Two because/ }).click(); await page.getByRole('button', { name: en.quiz.check, exact: true }).click();
  const sheet = page.locator('[data-round] ~ *, section').filter({ hasText: RETRY_TEXTS.en.oneMore }).last(); await expect(sheet).toBeVisible();
  await expect.poll(() => page.evaluate(() => {
    const all = [...document.querySelectorAll('[data-round] [role=radio]')];
    return all.filter((e) => { const r = e.getBoundingClientRect(); return !e.contains(document.elementFromPoint(r.left + r.width / 2, r.bottom - 4)); }).length;
  })).toBe(0);
});

test('when Wave leaves, the sheet of paper he worked on leaves with him', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' }); await page.setViewportSize({ width: 320, height: 568 });
  await page.route('**/api/ai/**', async (r) => { await new Promise((x) => setTimeout(x, 2000)); await r.fulfill({ json: { data: { cards: [1, 2, 3, 4, 5, 6, 7].map(card) } } }); });
  await onboard(page); await seed(page, [lecture({ source: 'text', flashcards: null, segments: [{ start: 0, text: 'There are eight planets. Jupiter is the largest of them.' }] })]);
  await page.goto('/lectures/w'); await page.getByRole('radio', { name: en.lectures.tabsView.cards }).click();
  await page.getByRole('button', { name: en.lectures.makeCards }).click();
  const paper = page.locator('.wave-item'); await expect(paper).toBeVisible();
  await expect(page.getByRole('button', { name: /Question 1\?/ })).toBeVisible();
  await expect(paper).toBeHidden({ timeout: 4000 });
});
