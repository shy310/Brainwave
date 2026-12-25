import type { Page } from '@playwright/test';
import { test, expect, onboard } from './fixtures';
import { en } from '../../src/i18n/en';
import { he } from '../../src/i18n/he';

const NOTES = { title: 'x', summary: 'S', sections: [{ heading: 'H', points: ['p'] }], keyTerms: [], reminders: [] };
const lecture = {
  id: 'lec1', title: 'Derivatives', source: 'text', language: 'auto', status: 'ready', duration_sec: 0,
  segments: [{ start: 0, text: 'x' }], slides_text: null, notes: NOTES, quiz: null, created_at: '2026-11-03T10:00:00.000Z', updated_at: '',
  flashcards: { cards: [{ front: 'Card one?', back: 'One.' }, { front: 'Card two?', back: 'Two.' }, { front: 'Card three?', back: 'Three.' }] },
};
const card = (page: Page) => page.getByRole('button', { name: /^(Card|One|Two|Three)/ });
const saved = (page: Page) => page.evaluate(() => Object.values(JSON.parse(localStorage.getItem('bw.cardReviews') ?? '{}')) as { box: number; due: number; reviews: number }[]);

/** Drag the card sideways by a share of its width. */
const swipe = async (page: Page, share: number) => {
  const box = (await card(page).boundingBox())!;
  const x = box.x + box.width / 2, y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  for (let i = 1; i <= 6; i++) await page.mouse.move(x + (box.width * share * i) / 6, y);
  await page.waitForTimeout(120); // held still: no flick, only the distance counts
  await page.mouse.up();
};
const open = async (page: Page, path: string, hebrew = false) => {
  await onboard(page, { hebrew });
  await page.evaluate((l) => localStorage.setItem('bw.lectures', JSON.stringify([l])), lecture);
  await page.goto(path);
};

for (const lang of ['en', 'he'] as const) {
  const t = lang === 'he' ? he : en, tr = t.lectures.review;
  const knew = lang === 'he' ? -1 : 1; // towards the "knew it" key

  test(`swipe a card towards the answer (${lang})`, async ({ page }) => {
    await open(page, '/lectures/review', lang === 'he');
    await expect(page.getByText('Card one?')).toBeVisible();

    // Before the answer shows, a swipe only turns the card.
    await swipe(page, 0.5 * knew);
    await expect(page.getByText('One.')).toBeVisible();
    expect(await saved(page)).toEqual([]);

    // Not far enough: it springs back and nothing is answered.
    await swipe(page, 0.15 * knew);
    await expect(page.getByText('One.')).toBeVisible();
    expect(await saved(page)).toEqual([]);

    await swipe(page, 0.5 * knew);
    await expect(page.getByText('Card two?')).toBeVisible();
    expect((await saved(page)).map((c) => c.box)).toEqual([1]);

    await card(page).click();
    await swipe(page, -0.5 * knew);
    await expect(page.getByText('Card three?')).toBeVisible();
    expect((await saved(page)).map((c) => c.box)).toEqual([1, 0]);
    await expect(page.getByText(tr.left(2))).toBeVisible(); // the missed one comes back
  });

  test(`take back a slip (${lang})`, async ({ page }) => {
    await open(page, '/lectures/review', lang === 'he');
    await expect(page.getByRole('button', { name: t.lectures.undoAnswer })).toHaveCount(0);
    await card(page).click();
    await page.getByRole('button', { name: new RegExp(`^${tr.easy} · `) }).click();
    await expect(page.getByText('Card two?')).toBeVisible();
    await page.getByRole('button', { name: t.lectures.undoAnswer }).click();
    await expect(page.getByText('One.')).toBeVisible(); // the answer, to choose again
    await expect(page.getByText(tr.left(3))).toBeVisible();
    // Left like this, the card is due and not three days away.
    const [undone] = await saved(page);
    expect(undone).toMatchObject({ box: 0, reviews: 0 });
    expect(undone.due).toBeLessThanOrEqual(Date.now());
    await page.getByRole('button', { name: new RegExp(`^${tr.again} · `) }).click();
    expect((await saved(page))[0]).toMatchObject({ box: 0, reviews: 1 });
    // One card studied, not two.
    expect(await page.evaluate(() => (JSON.parse(localStorage.getItem('bw.studyDays') ?? '[]') as { cards: number }[]).reduce((n, d) => n + d.cards, 0))).toBe(1);
  });
}

test('on a small phone the answer keys are in view, and dragging doesn’t widen the page', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  for (const [path, tab] of [['/lectures/review', ''], ['/lectures/lec1', en.lectures.tabsView.cards]] as const) {
    await open(page, path);
    if (tab) await page.getByRole('radio', { name: tab }).click();
    await card(page).click();
    const key = page.getByRole('button', { name: tab ? en.lectures.knewIt : /^Good/ });
    // Really on top at its middle, not under a bar.
    await expect.poll(() => key.evaluate((el) => { const r = el.getBoundingClientRect(); return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)); })).toBe(true);
    const box = (await card(page).boundingBox())!;
    const y = Math.max(box.y + 20, 90);
    await page.mouse.move(box.x + 60, y);
    await page.mouse.down();
    await page.mouse.move(box.x + 200, y, { steps: 5 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    await page.mouse.move(box.x + 65, y, { steps: 5 });
    await page.mouse.up();
  }
});

test('cards from the keyboard: turn, answer, undo', async ({ page }) => {
  await open(page, '/lectures/lec1');
  await page.getByRole('radio', { name: en.lectures.tabsView.cards }).click();
  await expect(page.getByText('Card one?')).toBeVisible();
  await page.evaluate(() => (document.activeElement as HTMLElement).blur());
  await page.keyboard.press('2'); // no answer before the answer shows
  await expect(page.getByText('Card one?')).toBeVisible();
  await page.keyboard.press('Space');
  await expect(page.getByText('One.')).toBeVisible();
  await page.keyboard.press('2');
  await expect(page.getByText('Card two?')).toBeVisible();
  await expect(card(page)).toBeFocused();
  await page.keyboard.press('Space');
  await expect(page.getByText('Two.')).toBeVisible();
  await page.keyboard.press('1');
  await expect(page.getByText('Card three?')).toBeVisible();
  await page.keyboard.press('Control+z');
  await expect(page.getByText('Two.')).toBeVisible();
});

test('sounds are off until turned on, and stay on', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { notes: number };
    w.notes = 0;
    const start = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (...a) { w.notes++; return start.apply(this, a); };
  });
  const notes = () => page.evaluate(() => (window as unknown as { notes: number }).notes);
  await open(page, '/lectures/review');
  const toggle = page.getByRole('button', { name: en.settings.sounds });
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await card(page).click();
  await page.getByRole('button', { name: /^Good/ }).click();
  await expect(page.getByText('Card two?')).toBeVisible();
  expect(await notes()).toBe(0);
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  const before = await notes();
  expect(before).toBeGreaterThan(0); // you hear what you turned on
  await card(page).click();
  await page.getByRole('button', { name: /^Good/ }).click();
  await expect.poll(notes).toBeGreaterThan(before);
  await page.goto('/settings');
  await page.getByRole('button', { name: new RegExp(en.settings.sounds) }).click();
  await expect(page.getByRole('radio', { name: en.settings.on, exact: true })).toBeChecked();
});
