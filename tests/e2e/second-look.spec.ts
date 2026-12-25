import { expect, hasHorizontalOverflow, onboard, test } from './fixtures';
import { violations } from './axe';
import { RETRY_TEXTS } from '../../src/features/learn/retryTexts';
import { en } from '../../src/i18n/en';
import { he } from '../../src/i18n/he';
import { ar } from '../../src/i18n/ar';
import { ru } from '../../src/i18n/ru';

const DICT = { en, he, ar, ru } as Record<string, typeof en>;
const base = { kind: 'choice', prompt: 'Which one makes four different cells?', options: ['Meiosis', 'Mitosis', 'Budding', 'Fusion'], correctIndex: 0, answer: 'Meiosis', accepted: [], check: '',
  hint: 'Four cells means dividing twice.', whyNot: ['', 'That one divides once, so it makes two.', 'Not this: meiosis is the one with four.', 'That one joins cells.'], explanation: 'Two divisions, four cells.' };
const typed = { kind: 'input', prompt: 'What is 3 times 4?', options: [], correctIndex: 0, answer: '12', accepted: [], check: '', hint: 'Add 4 three times.', explanation: 'Three fours are twelve.' };
const lecture = (questions: unknown[]) => ({ id: 'bio', title: 'Cells', source: 'text', language: 'auto', status: 'ready', duration_sec: 0, folder_id: null, segments: [{ start: 0, text: 'Cells divide.' }],
  slides_text: null, notes: null, quiz: { questions }, flashcards: null, created_at: '2026-11-03T10:00:00.000Z', updated_at: '' });
const open = async (page: import('@playwright/test').Page, questions: unknown[], locale: 'en' | 'he' | 'ar' | 'ru' = 'en') => {
  await onboard(page, { locale });
  await page.evaluate((l) => localStorage.setItem('bw.lectures', JSON.stringify([l])), lecture(questions));
  await page.goto('/lectures/bio');
  await page.getByRole('radio', { name: DICT[locale].lectures.tabsView.quiz }).click();
};
const tr = RETRY_TEXTS.en;

test('a wrong answer gets a reason and one more look; the first answer is the one that counts', async ({ page }) => {
  await open(page, [base, { ...base, prompt: 'Again?' }]);
  await page.getByRole('radio', { name: 'Mitosis' }).click();
  await page.getByRole('button', { name: en.quiz.check }).click();
  // The reason, not the answer; what was tried can't be picked again.
  await expect(page.getByText(tr.oneMore)).toBeFocused();
  await expect(page.getByText('That one divides once, so it makes two.')).toBeVisible();
  await expect(page.getByText(en.quiz.answerWas)).toBeHidden();
  await expect(page.getByText('Two divisions, four cells.')).toBeHidden();
  await expect(page.getByRole('radio', { name: 'Mitosis' })).toBeDisabled();
  await expect(page.getByRole('button', { name: en.quiz.check })).toBeDisabled();
  await page.getByRole('radio', { name: 'Meiosis' }).click();
  await page.getByRole('button', { name: en.quiz.check }).click();
  await expect(page.getByText(tr.fixed)).toBeVisible();
  await expect(page.getByText('Two divisions, four cells.')).toBeVisible();
  await page.getByRole('button', { name: en.quiz.next }).click();

  // A reason that says the answer is left out; the hint takes its place.
  await page.getByRole('radio', { name: 'Budding' }).click();
  await page.getByRole('button', { name: en.quiz.check }).click();
  await expect(page.getByText(base.hint)).toHaveCount(1);
  await expect(page.getByText(base.whyNot[2])).toBeHidden();
  // Wrong again: now everything is told.
  await page.getByRole('radio', { name: 'Fusion' }).click();
  await page.getByRole('button', { name: en.quiz.check }).click();
  await expect(page.getByText(en.quiz.answerWas)).toBeVisible();
  await page.getByRole('button', { name: en.quiz.finish }).click();
  await expect(page.getByText('0%')).toBeVisible();

  // The second round comes after the answers were read, so there a wrong answer is explained at once.
  await page.getByRole('button', { name: tr.again(2) }).click();
  await page.getByRole('radio', { name: 'Mitosis' }).click();
  await page.getByRole('button', { name: en.quiz.check }).click();
  await expect(page.getByText(en.quiz.answerWas)).toBeVisible();
});

test('the answer is one tap away, and a typed answer can be corrected', async ({ page }) => {
  await open(page, [base, typed, { ...base, options: ['True', 'False'], answer: 'True', whyNot: undefined }]);
  await page.getByRole('radio', { name: 'Mitosis' }).click();
  await page.getByRole('button', { name: en.quiz.check }).click();
  await page.getByRole('button', { name: tr.show }).click();
  await expect(page.getByText(en.quiz.answerWas)).toBeVisible();
  await page.getByRole('button', { name: en.quiz.next }).click();

  await page.getByRole('textbox').first().fill('7');
  await page.getByRole('button', { name: en.quiz.check }).click();
  await expect(page.getByText(typed.hint)).toBeVisible();
  await expect(page.getByRole('button', { name: en.quiz.check })).toBeDisabled(); // the same answer again
  await page.getByRole('textbox').first().fill('12');
  await page.keyboard.press('Enter');
  await expect(page.getByText(tr.fixed)).toBeVisible();
  await page.getByRole('button', { name: en.quiz.next }).click();

  // With two answers nothing is left to think about.
  await page.getByRole('radio', { name: 'False' }).click();
  await page.getByRole('button', { name: en.quiz.check }).click();
  await expect(page.getByText(en.quiz.answerWas)).toBeVisible();
});

for (const locale of ['en', 'he', 'ar', 'ru'] as const) {
  test(`the second look fits a small phone in the dark (${locale})`, async ({ page }) => {
    const t = DICT[locale];
    await page.setViewportSize({ width: 320, height: 720 });
    await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'dark' });
    await open(page, [base], locale);
    await page.getByRole('radio', { name: 'Mitosis' }).click();
    await page.getByRole('button', { name: t.quiz.check }).click();
    await expect(page.getByRole('button', { name: RETRY_TEXTS[locale].show })).toBeVisible();
    expect(await hasHorizontalOverflow(page)).toBe(false);
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/look-${locale}.png` });
    await page.evaluate(() => scrollTo(0, 0));
    expect(await violations(page)).toEqual([]);
  });
}

test('a young child hears the hint, and not the answer, before the second look', async ({ page }) => {
  await page.addInitScript(() => {
    const said: string[] = []; (window as unknown as { said: string[] }).said = said;
    const voice = { lang: 'en-US', name: 'Test', localService: true, default: true, voiceURI: 'Test' };
    window.SpeechSynthesisUtterance = class { text: string; onend: (() => void) | null = null; constructor(x: string) { this.text = x; } } as never;
    Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => [voice], addEventListener() {}, removeEventListener() {}, cancel() {}, pause() {}, resume() {},
      speak(u: { text: string; onend: (() => void) | null }) { said.push(u.text); setTimeout(() => u.onend?.(), 5); } } });
  });
  await open(page, [base]);
  await page.evaluate(() => { localStorage.setItem('bw.sayQuestions', '1'); });
  await page.getByRole('radio', { name: 'Mitosis' }).click();
  await page.getByRole('button', { name: en.quiz.check }).click();
  const said = () => page.evaluate(() => (window as unknown as { said: string[] }).said.join(' '));
  await expect.poll(said).toContain('That one divides once, so it makes two.');
  expect(await said()).toContain('Not quite. Have another look.');
  expect(await said()).not.toContain('Two divisions');
});

// A right answer that couldn't be checked used to be marked wrong.
for (const lang of ['en', 'he', 'ar', 'ru'] as const) {
  test(`no connection while an answer is checked: it is never marked wrong (${lang})`, async ({ page }) => {
    const t = DICT[lang], r = RETRY_TEXTS[lang];
    const worded = { ...typed, prompt: 'What do plants take in from the air?', answer: 'carbon dioxide', accepted: [], hint: 'A gas.', check: '' };
    await open(page, [worded, { ...worded, prompt: 'And what do they give off?', answer: 'oxygen' }, base], lang);
    let calls = 0;
    await page.route('**/api/ai/grade', (route) => { calls += 1; return calls === 2 ? route.fulfill({ status: 503, json: { error: 'down' } }) : route.abort(); });
    await page.getByRole('textbox').first().fill('the gas we breathe out');
    await page.getByRole('button', { name: t.quiz.check }).click();
    await expect(page.getByRole('alert')).toContainText(t.quiz.gradeFailed);
    await expect(page.getByText(r.oneMore)).toHaveCount(0);
    await expect(page.getByText('carbon dioxide')).toHaveCount(0);
    // Trying again is still possible; so is deciding with the answer in view.
    await page.getByRole('button', { name: t.quiz.check }).click();
    await expect.poll(() => calls).toBe(2);
    await page.getByRole('button', { name: r.compare }).click();
    await expect(page.getByText('carbon dioxide')).toBeVisible();
    await expect(page.getByText(r.compareAsk)).toBeFocused();
    expect(await hasHorizontalOverflow(page)).toBe(false);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    expect(await violations(page)).toEqual([]);
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/cmp-${lang}.png` });
    await page.getByRole('button', { name: r.same }).click();
    await expect(page.getByText(t.quiz.correct, { exact: true })).toBeVisible();
    await page.getByRole('button', { name: t.quiz.next }).click();

    await page.getByRole('textbox').first().fill('water');
    await page.getByRole('button', { name: t.quiz.check }).click();
    await page.getByRole('button', { name: r.compare }).click();
    await page.getByRole('button', { name: r.notSame }).click();
    await expect(page.getByText(t.quiz.incorrect, { exact: true })).toBeVisible();
    await page.getByRole('button', { name: t.quiz.next }).click();
    await expect(page.getByRole('radio', { name: 'Mitosis' })).toBeVisible();
  });
}
