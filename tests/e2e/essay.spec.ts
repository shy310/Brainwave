import { expect, hasHorizontalOverflow, onboard, test } from './fixtures';
import { violations } from './axe';
import { ESSAY_TEXTS } from '../../src/features/essay/essayTexts';

const QUESTION = 'To what extent should cities ban cars?';
const graded = { score: 78, verdict: 'partial', feedback: 'Clear.', criteria: [{ name: 'Reasoning', score: 8, comment: 'Good.' }], strengths: [], improvements: [], improved: '' };

test('an essay goes from the question to a text and on to feedback', async ({ page }) => {
  await onboard(page);
  const sent: { question?: string; answer?: string }[] = [];
  await page.route('**/api/ai/gradeAnswer', async (r) => { sent.push((r.request().postDataJSON() as { input: object }).input); await r.fulfill({ json: { data: graded } }); });
  await page.goto('/tutor');
  await page.getByRole('link', { name: /Plan an essay/ }).click();
  await page.getByRole('button', { name: 'New essay' }).click();

  await page.getByLabel('The question').fill(QUESTION);
  await expect(page.getByText('asks how much')).toBeVisible();
  // The next step leads to its field, one after the other.
  await page.getByRole('button', { name: 'Answer it in one sentence' }).click();
  await expect(page.getByLabel('Your answer in one sentence')).toBeFocused();
  await page.keyboard.type('Quite far in the centre of a city');
  await expect(page.getByText('Can you say why in the same sentence?')).toBeVisible();
  await page.keyboard.type(', because streets belong to people.');
  await expect(page.getByText('Can you say why in the same sentence?')).toBeHidden();

  await page.getByRole('button', { name: 'Point 1: say what it is' }).click();
  await page.keyboard.type('Air gets cleaner');
  await page.getByLabel('What shows that?').fill('Measurements in my town');
  await page.getByLabel('And why does that support your answer?').fill('People breathe it');
  await page.getByRole('button', { name: 'Find a second point' }).click();
  await expect(page.getByLabel('What do you want to say?').and(page.locator(':focus'))).toBeVisible();
  await page.keyboard.type('Shops get more visitors');

  // Points are moved where the plan is read, and the keyboard stays on the button.
  await page.getByRole('button', { name: 'Move point 2 up' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('region', { name: 'The plan in one go' }).getByRole('listitem').first()).toContainText('Shops get more visitors');
  await expect(page.getByRole('button', { name: 'Move point 1 down' })).toBeFocused();

  await page.getByRole('button', { name: 'Start writing already' }).click();
  await expect(page.getByRole('heading', { name: 'Write it' })).toBeFocused();
  await page.getByLabel('Text: Opening').fill('Cars fill our streets.');
  await page.getByLabel('Text: Point 1').fill('Shops win.');
  await page.getByLabel('Text: Ending').fill('So, quite far.');
  await expect(page.getByText('9 words written')).toBeVisible();

  await page.reload();
  await expect(page.getByLabel('Text: Point 1')).toHaveValue('Shops win.');
  await page.getByRole('button', { name: 'Get feedback on it' }).click();
  await expect(page).toHaveURL(/\/grader$/);
  await expect(page.locator('textarea').nth(1)).toHaveValue('Cars fill our streets.\n\nShops win.\n\nSo, quite far.');
  await page.locator('form button[type="submit"]').click();
  await expect(page.locator('#grade-result')).toContainText('78');
  expect(sent[0]).toMatchObject({ question: QUESTION, answer: 'Cars fill our streets.\n\nShops win.\n\nSo, quite far.' });
  // The essay is still there, and the back button leads to it.
  await page.goBack();
  await expect(page.getByLabel('Text: Opening')).toHaveValue('Cars fill our streets.');
});

test('a removed point comes back with everything in it', async ({ page }) => {
  await onboard(page);
  await page.goto('/essays');
  await page.getByRole('button', { name: 'Look at a finished plan' }).click();
  await expect(page.getByText('Everything has its place')).toBeVisible();
  await page.getByRole('button', { name: /^Point 2/ }).click();
  await page.getByRole('button', { name: 'Remove point 2' }).click();
  await expect(page.getByRole('button', { name: /Wages really did go up/ })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Put it back' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByLabel('What shows that?').and(page.locator(':visible'))).toHaveValue(/Statute of Labourers/);
  await expect(page.getByText('Everything has its place')).toBeVisible();

  // The example is not made twice, and deleting asks first.
  await page.getByRole('link', { name: 'Essays', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Look at a finished plan' })).toHaveCount(0);
  const essay = page.getByRole('link', { name: /Black Death/ });
  await essay.click();
  await page.getByRole('button', { name: 'Delete' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Delete' }).click();
  await expect(page).toHaveURL(/\/essays$/);
  await expect(essay).toHaveCount(0);
});

test('a text that waits in the grader is not replaced without asking', async ({ page }) => {
  await onboard(page);
  await page.goto('/grader');
  await page.locator('textarea').first().fill('My other question');
  await page.locator('textarea').nth(1).fill('My other answer');
  await page.waitForTimeout(600); // the draft is kept after a pause
  await page.goto('/essays');
  await page.getByRole('button', { name: 'Look at a finished plan' }).click();
  await page.getByRole('button', { name: 'Write it' }).click();
  await page.getByLabel('Text: Opening').fill('The new text.');
  await page.getByRole('button', { name: 'Get feedback on it' }).click();
  const ask = page.getByRole('alertdialog');
  await expect(ask).toContainText('Replace it');
  await ask.getByRole('button', { name: 'Cancel' }).click();
  await expect(page.locator('textarea').nth(1)).toHaveValue('My other answer');
  await page.goBack();
  await page.getByRole('button', { name: 'Get feedback on it' }).click();
  await ask.getByRole('button', { name: 'Replace' }).click();
  await expect(page.locator('textarea').nth(1)).toHaveValue('The new text.');
});

test('Wave sees the plan as it is now', async ({ page }) => {
  await onboard(page);
  let essay: { question?: string; answer?: string } | undefined;
  await page.route('**/api/ai/tutor', async (r) => { essay = (r.request().postDataJSON() as { input: { essay?: object } }).input.essay; await r.fulfill({ headers: { 'Content-Type': 'text/event-stream' }, body: 'data: {"text":"What surprised you most?"}\n\ndata: [DONE]\n\n' }); });
  await page.goto('/essays');
  await page.getByRole('button', { name: 'New essay' }).click();
  await page.getByLabel('The question').fill(QUESTION);
  await page.getByRole('button', { name: 'Think it over with Wave' }).click();
  await page.getByLabel('Your answer in one sentence').fill('Fully');
  await page.getByRole('button', { name: 'I don’t know what my answer is' }).click();
  await expect(page.getByText('What surprised you most?')).toBeVisible();
  expect(essay).toMatchObject({ question: QUESTION, answer: 'Fully' });
});

test('an essay that is gone says so', async ({ page }) => {
  await onboard(page);
  await page.goto('/essays/11111111-1111-4111-8111-111111111111');
  await expect(page.getByRole('heading', { name: 'This essay isn’t here any more.' })).toBeVisible();
});

for (const locale of ['en', 'he', 'ar', 'ru'] as const) {
  test(`the planner fits and can be used by everyone (${locale})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await onboard(page, { locale });
    await page.goto('/essays');
    expect(await violations(page)).toEqual([]);
    await page.locator('main button').nth(1).click();
    await expect(page.locator('#f-question')).toHaveValue(/.+/);
    await page.locator('ol h3 button').first().click();
    expect(await hasHorizontalOverflow(page)).toBe(false);
    await page.evaluate(() => window.scrollTo(0, 0));
    expect(await violations(page)).toEqual([]);
    await page.goto(`${page.url()}?write=1`);
    await expect(page.locator('main textarea').first()).toBeVisible();
    expect(await hasHorizontalOverflow(page)).toBe(false);
    expect(await violations(page)).toEqual([]);
  });
}

for (const locale of ['en', 'he', 'ar', 'ru'] as const) {
  test(`the first essay starts on the first page, with the question (${locale})`, async ({ page }) => {
    await onboard(page, { locale });
    await page.goto('/essays');
    const tx = ESSAY_TEXTS[locale];
    await expect(page.getByText(tx.sample.points[2].text)).toBeVisible();
    expect(await hasHorizontalOverflow(page)).toBe(false);
    if (process.env.SHOTS) await page.waitForTimeout(900);
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/es-${locale}.png` });
    await page.getByLabel(tx.question).fill('Why did Rome fall?');
    await page.getByRole('button', { name: tx.make }).click();
    await expect(page).toHaveURL(/\/essays\/.+/);
    await expect(page.getByText('Why did Rome fall?').first()).toBeVisible();
  });
}
