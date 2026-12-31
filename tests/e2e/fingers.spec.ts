import { expect, hasHorizontalOverflow, onboard, test } from './fixtures';
import { violations } from './axe';
import { LOCALES } from '../../shared/locales';
import { FINGER_TEXTS } from '../../src/features/game/fingerTexts';
import { EASY_FINGER_QUESTIONS, FINGER_QUESTIONS } from '../../src/features/game/fingerQuestions';
import { en as EN } from '../../src/i18n/en';
import type { Page } from '@playwright/test';

/** The right and a wrong answer of the question on the screen. */
const answers = async (page: Page, locale: keyof typeof FINGER_TEXTS) => {
  const said = await page.locator('main h2').first().innerText();
  const q = FINGER_QUESTIONS[locale].find((x) => x.prompt === said)!;
  return { right: page.getByRole('button', { name: q.options[0] }), wrong: page.getByRole('button', { name: q.options[1] }), q };
};

test('a round with friends: think alone, show together, talk, and the talk is what counts', async ({ page }) => {
  const en = FINGER_TEXTS.en;
  await onboard(page);
  await page.goto('/play');
  await page.getByRole('link', { name: /Fingers up/ }).first().click();
  await page.getByRole('button', { name: en.start, exact: true }).click();
  for (let n = 0; n < 5; n++) {
    await expect(page.getByText(en.step(n + 1, 5))).toBeVisible();
    // Before the show nobody can tap an answer, so nobody gives it away.
    await expect(page.locator('main ol button')).toHaveCount(0);
    await page.getByRole('button', { name: en.ready }).click();
    await page.getByRole('button', { name: n === 0 ? en.same : en.differ }).click();
    if (n) await expect(page.getByText(en.talk)).toBeVisible();
    const { right, wrong, q } = await answers(page, 'en');
    await (n === 4 ? wrong : right).click();
    await expect(page.getByText(n === 4 ? en.wrong : en.right)).toBeVisible();
    await expect(page.getByText(q.explanation)).toBeVisible();
    await page.getByRole('button', { name: n === 4 ? en.result : en.next }).click();
  }
  await expect(page.getByRole('heading', { name: en.title(3) })).toBeFocused();
  await expect(page.getByText(en.agreed(1))).toBeVisible();
  await expect(page.getByText(en.found(3))).toBeVisible();
  await expect(page.getByText(en.missed)).toBeVisible();
  await page.getByRole('button', { name: en.again }).click();
  await expect(page.getByText(en.step(1, 5))).toBeVisible();
});

test('a child in grade 2 gets questions for children', async ({ page }) => {
  await onboard(page);
  await page.evaluate(() => { for (const [k, v] of Object.entries(localStorage)) localStorage.setItem(k, v.replace(/"grade":"\w+"/, '"grade":"2"')); });
  await page.goto('/play/fingers');
  await page.getByRole('button', { name: FINGER_TEXTS.en.start, exact: true }).click();
  const said = await page.locator('main h2').first().innerText();
  expect(EASY_FINGER_QUESTIONS.en.map((q) => q.prompt)).toContain(said);
});

const quiz = (options: string[]) => ({ questions: Array.from({ length: 4 }, (_, i) => ({ kind: 'choice', prompt: `Fact number ${i + 1}?`, options, correctIndex: 1, answer: options[1], accepted: [], check: '', hint: 'Think.', explanation: 'It says so in the lecture.' })) });
const lecture = (options = ['red', 'blue', 'green', 'white']) => ({ id: 'fin1', title: 'Colours', source: 'text', status: 'ready', created_at: new Date().toISOString(), updated_at: new Date().toISOString(), folder_id: null, audio_path: null, error: null, segments: [{ id: 0, start: 0, end: 1, text: 'Colours.' }], notes: null, flashcards: null, quiz: quiz(options), audio_seconds: null });

test('it plays with the quiz of a lecture, from the lecture itself and from the game', async ({ page }) => {
  const en = FINGER_TEXTS.en;
  await onboard(page);
  await page.evaluate((l) => localStorage.setItem('bw.lectures', JSON.stringify([l])), lecture());
  await page.goto('/play/fingers');
  await page.getByRole('link', { name: 'Colours' }).click();
  await expect(page).toHaveURL(/lecture=fin1/);
  await page.getByRole('button', { name: en.start, exact: true }).click();
  await expect(page.getByText(en.step(1, 4))).toBeVisible();
  // Beside the notes, with the other tools: once the quiz begins it has the screen for itself.
  await page.goto('/lectures/fin1');
  await page.getByRole('link', { name: en.link }).click();
  await expect(page).toHaveURL(/play\/fingers\?lecture=fin1/);
  await page.goto('/play/fingers?lecture=gone');
  await expect(page.getByText(en.missing)).toBeVisible();
});

test('it plays with a quiz a classmate shared, and names the way back', async ({ page }) => {
  const en = FINGER_TEXTS.en;
  await onboard(page);
  await page.evaluate((l) => localStorage.setItem('bw.lectures', JSON.stringify([l])), lecture());
  const t = EN;
  await page.goto('/groups');
  await page.getByRole('button', { name: t.groups.create }).click();
  await page.getByRole('textbox', { name: t.groups.name }).fill('Crew');
  await page.getByRole('button', { name: t.groups.make }).click();
  await page.getByRole('button', { name: t.groups.shareLecture }).click();
  await page.getByRole('combobox', { name: t.groups.pickLecture }).selectOption('fin1');
  await page.getByRole('button', { name: t.groups.shareIt, exact: true }).click();
  await page.locator('main').getByRole('link', { name: `${t.groups.open}: Colours` }).click();
  await page.getByRole('link', { name: en.link }).click();
  await page.getByRole('button', { name: en.start, exact: true }).click();
  await expect(page.getByText(en.step(1, 4))).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/\/groups\/.*\/s\//);
});

for (const locale of LOCALES) {
  test(`fingers up on a narrow phone (${locale})`, async ({ page }) => {
    const tx = FINGER_TEXTS[locale];
    await page.setViewportSize({ width: 320, height: 640 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await onboard(page, { locale });
    await page.goto('/play/fingers');
    await page.getByRole('button', { name: tx.start, exact: true }).waitFor();
    expect(await violations(page)).toEqual([]);
    await page.getByRole('button', { name: tx.start, exact: true }).click();
    await page.getByRole('button', { name: tx.ready }).click();
    await page.getByRole('button', { name: tx.differ }).click();
    expect(await hasHorizontalOverflow(page)).toBe(false);
    expect(await violations(page)).toEqual([]);
    const { wrong } = await answers(page, locale);
    await wrong.click();
    await expect(page.getByText(tx.wrong)).toBeVisible();
    await expect(page.getByRole('button', { name: tx.next })).toBeInViewport();
    expect(await hasHorizontalOverflow(page)).toBe(false);
  });
}
