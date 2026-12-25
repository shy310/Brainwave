import { test, expect, onboard, hasHorizontalOverflow } from './fixtures';
import { en } from '../../src/i18n/en';
import { he } from '../../src/i18n/he';
import { ar } from '../../src/i18n/ar';
import { ru } from '../../src/i18n/ru';
import { FIND_TEXTS } from '../../src/features/search/findTexts';

const DICT = { en, he, ar, ru };
const ASK = { en: ['circuits', 'lights', 'Electricity & Magnetism'], he: ['חשמל', 'lights', 'חשמל ומגנטיות'], ar: ['كهرباء', 'lights', 'الكهرباء والمغناطيسية'], ru: ['электричество', 'lights', 'Электричество и магнетизм'] } as const;

for (const locale of ['en', 'he', 'ar', 'ru'] as const) {
  test(`a student without a single lecture finds the tool and the topic (${locale})`, async ({ page }) => {
    await onboard(page, { locale });
    const t = DICT[locale], tf = FIND_TEXTS[locale], [word, tool, topic] = ASK[locale];
    // From anywhere: the study tools open with the search on top.
    await page.getByRole('button', { name: t.shell.studyTitle }).click();
    await page.getByRole('dialog').getByRole('link', { name: t.shell.findAnything }).click();
    await expect(page.getByRole('heading', { level: 1, name: t.search.title })).toBeVisible();
    await expect(page.getByRole('heading', { name: tf.missed })).toBeVisible();
    // The sheet is gone and the cursor is in the box: a student just types.
    await expect(page.getByRole('searchbox')).toBeFocused();
    await page.keyboard.type(word);
    await expect(page.getByRole('link', { name: topic })).toHaveAttribute('href', '/learn/topic/sci-h2-t3');
    expect(await hasHorizontalOverflow(page)).toBe(false);
    await page.getByRole('link', { name: tf.finds[tool][0] }).click();
    await expect(page).toHaveURL(/\/play\/lights$/);
    await page.goBack();
    await expect(page.getByRole('searchbox')).toHaveValue(word);
  });
}

test('a mistyped word still finds it, and nonsense is said plainly', async ({ page }) => {
  await onboard(page, { locale: 'en' });
  await page.goto('/search');
  await page.getByRole('searchbox').fill('derivitives');
  await expect(page.getByRole('link', { name: FIND_TEXTS.en.finds.derivatives[0] })).toBeVisible();
  await page.getByRole('searchbox').fill('zzqxv');
  await expect(page.getByText(FIND_TEXTS.en.nothing('zzqxv'))).toBeVisible();
  await expect(page.getByRole('link', { name: FIND_TEXTS.en.tryTutor })).toBeVisible();
});

test('Ctrl+K opens the search', async ({ page }) => {
  await onboard(page, { locale: 'en' });
  await page.goto('/learn');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.keyboard.press('Control+k');
  await expect(page).toHaveURL(/\/search$/);
  await expect(page.getByRole('searchbox')).toBeFocused();
});

test('a topic offers what is ready for it, and only then', async ({ page }) => {
  await onboard(page, { locale: 'en' });
  const tf = FIND_TEXTS.en;
  await page.goto('/learn/topic/math-elem-t4');
  await expect(page.getByRole('heading', { name: tf.tryNow })).toBeVisible();
  await page.getByRole('link', { name: tf.finds.fractions[0] }).click();
  // An exercise is waiting, and the address is clean, so a refresh doesn't bring another one.
  await expect(page.getByRole('heading', { level: 1, name: en.tutor.board.exercise })).toBeVisible();
  await expect(page).toHaveURL(/\/tutor\/math$/);
  await page.goto('/learn/topic/econ-h2-t1');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('heading', { name: tf.tryNow })).toBeHidden();
});

test('a link never throws away an exercise or a program that is not finished', async ({ page }) => {
  await onboard(page, { locale: 'en' });
  const tf = FIND_TEXTS.en, board = { problem: '3x+2=11', rows: [{ text: '3x=9' }], slips: [], missed: false, helped: false, closed: false };
  await page.evaluate((b) => localStorage.setItem('bw.mathBoard', JSON.stringify(b)), board);
  await page.goto('/tutor/math?give=fractions');
  await expect(page.getByText(tf.stillMath)).toBeVisible();
  await page.getByRole('button', { name: tf.keep }).click();
  await expect(page.getByText(tf.stillMath)).toBeHidden();
  expect(JSON.parse((await page.evaluate(() => localStorage.getItem('bw.mathBoard')))!).problem).toBe('3x+2=11');
  await page.goto('/tutor/math?give=fractions');
  await page.getByRole('button', { name: tf.instead(en.tutor.board.kinds.fractions) }).click();
  await expect(page).toHaveURL(/\/tutor\/math$/);
  await expect.poll(async () => JSON.parse((await page.evaluate(() => localStorage.getItem('bw.mathBoard')))!).kind).toBe('fractions');

  await page.goto('/tutor/code');
  await page.getByRole('textbox').first().fill('mine = 7\nprint(mine)');
  await page.goto('/tutor/code?give=itself');
  await expect(page.getByText(tf.stillCode)).toBeVisible();
  await expect(page.getByRole('textbox').first()).toHaveValue(/mine = 7/);
});

test('a very long search word never pushes the page sideways', async ({ page }) => {
  await onboard(page);
  await page.setViewportSize({ width: 320, height: 700 });
  await page.evaluate(() => localStorage.setItem('bw.lectures', JSON.stringify(Array.from({ length: 8 }, (_, i) => ({ id: `l${i}`, title: `Lecture ${i}`, source: 'text', language: 'en', status: 'ready', duration_sec: 0, segments: [], slides_text: null, notes: null, quiz: null, flashcards: null, folder_id: null, created_at: '2026-11-03T10:00:00.000Z', updated_at: '' })))));
  await page.goto('/lectures');
  await page.locator('input[type=search]:visible').first().fill('a'.repeat(400));
  await expect(page.getByText('a'.repeat(400)).first()).toBeVisible();
  expect(await hasHorizontalOverflow(page)).toBe(false);
});

for (const [locale, typed, meant, tool] of [['he', 'jank', 'חשמל', 'lights'], ['ru', "'ktrnhbxtcndj", 'электричество', 'lights'], ['ar', ';ivfhx', 'كهرباء', 'lights'], ['he', 'קךקבארןבןאט', 'electricity', 'lights']] as const) {
  test(`typed with the keyboard in another language, it is found all the same (${locale}, ${meant})`, async ({ page }) => {
    await onboard(page, { locale });
    await page.goto('/search');
    await page.getByRole('searchbox').fill(typed);
    const tf = FIND_TEXTS[locale];
    await expect(page.getByText(tf.keyboard(meant), { exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: tf.finds[tool][0] })).toBeVisible();
    expect(await hasHorizontalOverflow(page)).toBe(false);
    if (process.env.SHOTS) await page.waitForTimeout(900);
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/kb-${locale}-${typed.length}.png` });
    // Typed right: nothing to explain.
    await page.getByRole('searchbox').fill(meant);
    await expect(page.getByRole('link', { name: tf.finds[tool][0] })).toBeVisible();
    await expect(page.getByText(tf.keyboard(meant), { exact: true })).toHaveCount(0);
  });
}
