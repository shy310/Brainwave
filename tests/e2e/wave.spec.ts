import type { Page } from '@playwright/test';
import { test, expect, onboard } from './fixtures';
import { en } from '../../src/i18n/en';
import { WAVE_TEXTS } from '../../src/features/settings/waveTexts';

// Wave, the only character (src/wave): when he comes, what he never does, and the app without him.
const tx = WAVE_TEXTS.en;
const wave = (page: Page) => page.locator('.wave-self');
const LAPTOP = { width: 1440, height: 900 }, PHONE = { width: 390, height: 844 };
const q = (prompt: string, options: string[]) => ({ kind: 'choice', prompt, options, correctIndex: 0, answer: options[0], accepted: [], check: '', hint: '', explanation: 'That is what the lecture said about it.' });
const lecture = { id: 'w', title: 'Planets', source: 'record', language: 'auto', status: 'ready', duration_sec: 60, folder_id: null, segments: [{ start: 0, text: 'x' }], slides_text: null,
  notes: { title: 'Planets', summary: 'Eight of them.', sections: [{ heading: 'Sizes', points: ['Jupiter is the largest.'] }], keyTerms: [], reminders: [] },
  flashcards: { cards: [{ front: 'Largest?', back: 'Jupiter' }] }, created_at: new Date().toISOString(), updated_at: '',
  quiz: { questions: [q('Which planet is the largest?', ['Jupiter', 'Mars', 'Venus']), q('Which one has rings you can see?', ['Saturn', 'Earth', 'Mercury'])] } };
const withLecture = async (page: Page) => { await onboard(page); await page.evaluate((l) => localStorage.setItem('bw.lectures', JSON.stringify([l])), lecture); };
const openQuiz = async (page: Page) => { await page.goto('/lectures/w'); await page.getByRole('radio', { name: en.lectures.tabsView.quiz }).click(); await expect(page.getByRole('radiogroup', { name: en.quiz.yourAnswer })).toBeVisible(); };
/** Which words of the page Wave's body or his speech bubble lies on, right now; and which buttons the bubble covers. */
const covered = (page: Page) => page.evaluate(() => {
  const says = document.querySelector<HTMLElement>('.wave-says'), said = says?.getBoundingClientRect(), talks = !!says && !says.hidden && says.style.opacity !== '0' && !!said?.width;
  const self = document.querySelector<HTMLElement>('.wave-self'), body = self?.querySelector('[data-p=body]')?.getBoundingClientRect(); if (!self || !body?.width || self.style.display === 'none') return [];
  const cut = Number(self.querySelector('[data-p=edge]')?.getBoundingClientRect().bottom ?? body.bottom), box = { l: body.left + 8, r: body.right - 8, t: body.top + 14, b: Math.min(body.bottom, cut) - 4 }, hit: string[] = [];
  const boxes = [box, ...(talks ? [{ l: said.left, r: said.right, t: said.top, b: said.bottom }] : [])], on = (r: DOMRect, x: typeof box) => r.width > 1 && r.height > 1 && r.left < x.r && r.right > x.l && r.top < x.b && r.bottom > x.t;
  if (talks) for (const el of document.querySelectorAll('a,button,input')) if (el.checkVisibility() && on(el.getBoundingClientRect(), boxes[1])) hit.push(`presses ${el.textContent || el.getAttribute('aria-label')}`);
  const walk = document.createTreeWalker(document.querySelector('main')!, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    if (!walk.currentNode.parentElement?.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || walk.currentNode.parentElement.closest('.sr-only')) continue;
    const range = document.createRange(); range.selectNodeContents(walk.currentNode);
    for (const r of range.getClientRects()) if (boxes.some((x) => on(r, x))) hit.push(walk.currentNode.textContent!.trim());
  }
  return hit;
});

for (const size of [LAPTOP, PHONE]) {
  test(`he stands on no words and takes no clicks (${size.width})`, async ({ page }) => {
    await page.setViewportSize(size); await withLecture(page);
    await page.goto('/'); await expect(wave(page)).toBeVisible(); await page.waitForTimeout(2500);
    expect(await covered(page)).toEqual([]); await expect(wave(page)).toHaveCount(1);
    expect(await page.evaluate(() => { const r = document.querySelector('.wave-self [data-p=body]')!.getBoundingClientRect(); return !!document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest('.wave-layer'); })).toBe(false);
    await openQuiz(page); await expect(wave(page)).toBeVisible(); await page.waitForTimeout(1500); expect(await covered(page)).toEqual([]);
    // A wrong answer: he comes down to the explanation, beside the words.
    await page.getByRole('radio', { name: /Mars/ }).click(); await page.getByRole('button', { name: en.quiz.check, exact: true }).click();
    await page.waitForTimeout(3500); expect(await covered(page)).toEqual([]);
  });
}

test('on the way to an account he covers no words of the form, and greets when there is room', async ({ page }) => {
  await page.setViewportSize(PHONE); await page.goto('/signin#start');
  await page.waitForTimeout(3500); expect(await covered(page)).toEqual([]);
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await expect(wave(page)).toBeVisible(); await page.waitForTimeout(2500); expect(await covered(page)).toEqual([]);
  await page.evaluate(() => scrollTo({ top: document.querySelector('#start')!.getBoundingClientRect().top + scrollY, behavior: 'instant' })); await page.waitForTimeout(3500); expect(await covered(page)).toEqual([]);
});

test('he leaves while the student reads', async ({ page }) => {
  await withLecture(page); await page.goto('/lectures/w'); await expect(page.getByText('Eight of them.')).toBeVisible();
  await page.waitForTimeout(1500); await expect(wave(page)).toBeHidden();
});

test('Settings show every feeling, and he is always the same: no mouth, no arms, one of him', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await onboard(page); await page.goto('/settings'); await page.getByRole('button', { name: /^Wave/ }).click();
  const feelings = page.getByRole('group', { name: tx.feel }).getByRole('button'); await expect(feelings).toHaveCount(8);
  for (let i = 0; i < 16; i++) { await feelings.nth(i % 8).click(); await page.waitForTimeout(i % 3 ? 350 : 80); }
  await expect(wave(page)).toBeVisible(); await expect(wave(page)).toHaveCount(1); await expect(page.locator('.wave-self :is([data-p=mouth], [data-p=rL], [data-p=lL])')).toHaveCount(0);
  expect(await page.evaluate(() => [...document.querySelectorAll('.wave-self path')].some((p) => /NaN|undefined/.test(p.getAttribute('d') ?? '')))).toBe(false); expect(errors).toEqual([]);
});

test('a feeling pressed while his place is above the screen brings him into sight', async ({ page }) => {
  await onboard(page); await page.goto('/settings'); await page.getByRole('button', { name: /^Wave/ }).click();
  const happy = page.getByRole('group', { name: tx.feel }).getByRole('button').first(); await expect(happy).toBeVisible();
  await happy.evaluate((b) => window.scrollBy({ top: b.getBoundingClientRect().top - 70, behavior: 'instant' }));
  await happy.dispatchEvent('click');
  await expect(wave(page)).toBeVisible();
  const place = await page.locator('[data-wave=ledge]').evaluate((e) => e.getBoundingClientRect().top); expect(place).toBeGreaterThan(90); expect(place).toBeLessThan(page.viewportSize()!.height);
});

test('turned off he is gone, stays gone, and a quiz works the same', async ({ page }) => {
  await withLecture(page); await page.goto('/settings'); await page.getByRole('button', { name: /^Wave/ }).click();
  await page.getByRole('radiogroup', { name: tx.how }).getByRole('radio', { name: tx.modes.off }).click(); await expect(wave(page)).toHaveCount(0);
  await openQuiz(page); await expect(wave(page)).toHaveCount(0);
  await page.getByRole('radio', { name: /Jupiter/ }).click(); await page.getByRole('button', { name: en.quiz.check, exact: true }).click();
  await expect(page.getByText('That is what the lecture said about it.')).toBeVisible(); await expect(wave(page)).toHaveCount(0);
});

test('while notes are made he works on them, and the notes arrive with or without him', async ({ page }) => {
  await page.route('**/api/webpage**', (r) => r.fulfill({ json: { url: 'https://example.edu/a', title: 'Cells', text: 'Cells are the basic unit of life. '.repeat(20), cut: false } }));
  await page.route('**/api/ai/lectureNotes', async (r) => { await new Promise((ok) => setTimeout(ok, 4000)); await r.fulfill({ json: { data: { title: 'Cells', summary: 'Cells are the unit of life.', sections: [{ heading: 'Cells', points: ['Basic unit'] }], keyTerms: [], reminders: [] } } }).catch(() => {}); });
  for (const mode of ['lively', 'off']) {
    await onboard(page); await page.evaluate((m) => localStorage.setItem('bw.wave', m), mode); await page.goto('/lectures/new');
    await page.getByRole('radio', { name: en.lectures.modes.document }).click(); await page.getByRole('textbox', { name: en.lectures.doc.link }).fill('https://example.edu/a'); await page.getByRole('button', { name: en.lectures.doc.read }).click();
    await expect(page).toHaveURL(/\/lectures\/[\w-]+$/);
    if (mode === 'lively') await expect(wave(page)).toBeVisible(); else await expect(wave(page)).toHaveCount(0);
    await expect(page.getByText('Cells are the unit of life.')).toBeVisible({ timeout: 15_000 });
  }
});

test('with less movement he changes his pose and stays where he is', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); await page.setViewportSize(LAPTOP); await withLecture(page); await openQuiz(page); await expect(wave(page)).toBeVisible(); await page.waitForTimeout(900);
  await page.getByRole('radio', { name: /Jupiter/ }).click(); await page.getByRole('button', { name: en.quiz.check, exact: true }).click();
  const tops: number[] = []; for (let i = 0; i < 14; i++) { tops.push(await page.evaluate(() => new DOMMatrix(getComputedStyle(document.querySelector('.wave-self')!).transform).m42)); await page.waitForTimeout(120); }
  expect(new Set(tops.map((t) => Math.round(t / 40))).size).toBeLessThanOrEqual(2); await expect(page.locator('.wave-drops circle[r]:not([r="0"])')).toHaveCount(0);
});

test('home shows adding, today and the material: all on a laptop, the first two on a phone', async ({ page }) => {
  await page.setViewportSize(LAPTOP); await withLecture(page); await page.goto('/');
  const add = page.getByRole('navigation', { name: en.home.quick.title }), today = page.getByRole('heading', { name: en.home.today, level: 2, exact: true }), mine = page.getByRole('region', { name: en.home.recent }).getByRole('link', { name: /Planets/ }).first();
  await expect(mine).toBeVisible();
  for (const x of [add, today, mine]) { const b = (await x.boundingBox())!; expect(b.y + b.height).toBeLessThanOrEqual(900); }
  await page.setViewportSize(PHONE); for (const x of [add, today]) { const b = (await x.boundingBox())!; expect(b.y + b.height).toBeLessThanOrEqual(844); }
});

test('on a page that is not there he looks around, also when it is the first page opened', async ({ page }) => {
  await onboard(page); await page.goto('/no-such-page'); await expect(page.getByRole('heading', { level: 1 })).toBeVisible(); await expect(wave(page)).toBeVisible();
});
