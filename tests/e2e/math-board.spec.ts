import { expect, test, type Page } from '@playwright/test';
import { hasHorizontalOverflow, onboard } from './fixtures';

const open = async (page: Page, problem: string) => {
  await onboard(page);
  await page.goto('/tutor/math');
  await page.getByLabel('What are you solving?').fill(problem);
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Exercise' })).toBeVisible();
};
const write = async (page: Page, line: string) => { await page.getByLabel('Your next line').fill(line); await page.keyboard.press('Enter'); };

test('a wrong line is found where it happens, named only when asked, and fixed', async ({ page }) => {
  await open(page, '2(x + 3) = 10');
  await write(page, '2x + 3 = 10');
  await expect(page.getByText('Something changed between the exercise and this line.')).toBeVisible();
  await expect(page.getByText('The number outside multiplies everything')).toHaveCount(0);
  await page.getByRole('button', { name: 'Tell me' }).click();
  await expect(page.getByText('The number outside multiplies everything')).toBeVisible();
  await page.getByRole('button', { name: 'Fix it' }).click();
  await page.getByLabel('Change line 1').fill('2x + 6 = 10');
  await page.keyboard.press('Enter');
  await expect(page.getByText('Line 1: Right')).toBeVisible();
  await write(page, 'x = 2');
  await expect(page.getByRole('heading', { name: 'Solved.' })).toBeVisible();
  await expect(page.getByText('You found the mistake and fixed it.')).toBeVisible();
  // It comes back in the weak spots, with the right answer.
  await page.goto('/practice');
  await expect(page.getByText('1 question you missed')).toBeVisible();
  const saved = await page.evaluate(() => Object.values(JSON.parse(localStorage.getItem('bw.mistakes') ?? '{}')) as { question: { answer: string } }[]);
  expect(saved.map((m) => m.question.answer)).toEqual(['2']);
});

test('hints go one step at a time, and the tutor never has to refuse', async ({ page }) => {
  await open(page, '3x + 6 = 12');
  await page.getByRole('button', { name: 'Hint' }).click();
  await expect(page.getByText('What is still standing next to the x part?')).toBeVisible();
  await page.getByRole('button', { name: 'More help' }).click();
  await expect(page.getByText(/away from both sides/)).toBeVisible();
  await page.getByRole('button', { name: 'Write this step for me' }).click();
  await expect(page.getByText('With help')).toBeVisible();
  await write(page, 'x = 2');
  await expect(page.getByRole('heading', { name: 'Solved.' })).toBeVisible();
  await expect(page.getByText('Every line right, no help.')).toHaveCount(0);
});

test('the tutor gets the checked lines and what went wrong lately', async ({ page }) => {
  let sent: { workspace?: unknown; misses?: string[] } = {};
  let reply = 'data: {"text":"What did you do with the 6?"}\n\ndata: [DONE]\n\n';
  await page.route('**/api/ai/tutor', async (route) => { sent = (route.request().postDataJSON() as { input: typeof sent }).input; await route.fulfill({ contentType: 'text/event-stream', body: reply }); });
  await open(page, '2x + 6 = 10');
  await write(page, '2x = 16');
  await page.getByRole('button', { name: 'Ask Wave', exact: true }).click();
  await page.getByRole('button', { name: 'Why is this line wrong?' }).click();
  await expect.poll(() => sent.workspace).toEqual({ problem: '2x + 6 = 10', lines: [{ text: '2x = 16', status: 'wrong', slip: 'signMove' }] });
  expect(sent.misses?.length).toBe(1);
  await expect(page.getByText('What did you do with the 6?')).toBeVisible();

  // An empty reply is an error the student can see, not a wait without end.
  reply = 'data: [DONE]\n\n';
  await page.getByRole('textbox', { name: 'Ask a question…' }).fill('And now?');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('alert')).toBeVisible();

  // The question isn't lost: one press sends it again, once.
  reply = 'data: {"text":"Look at the sign."}\n\ndata: [DONE]\n\n';
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByText('Look at the sign.')).toBeVisible();
  await expect(page.getByText('And now?')).toHaveCount(1);
  await expect(page.getByRole('alert')).toHaveCount(0);
});

test('the work is still there after a refresh, and keys type into the box', async ({ page }) => {
  await open(page, 'x² = 9');
  await page.getByLabel('Your next line').fill('x = ');
  await page.getByRole('button', { name: '±' }).click();
  await page.keyboard.type('3');
  await expect(page.getByLabel('Your next line')).toHaveValue('x = ±3');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Solved.' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Solved.' })).toBeVisible();
});

test('what can’t be read is said kindly, not marked wrong', async ({ page }) => {
  await onboard(page);
  await page.goto('/tutor');
  await page.getByRole('link', { name: /Maths workspace/ }).click();
  await page.getByLabel('What are you solving?').fill('hello there');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('alert')).toContainText('I can’t read this yet');
  await page.getByRole('button', { name: 'Fractions' }).click();
  await write(page, 'no idea what');
  await expect(page.getByText('Line 1: I can’t read this')).toBeVisible();
});

for (const [lang, width] of [['en', 1440], ['he', 390], ['ar', 320], ['ru', 820]] as const) {
  test(`the workspace fits (${lang}, ${width}px)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await onboard(page);
    await page.evaluate((l) => {
      localStorage.setItem('bw.locale', l);
      localStorage.setItem('bw.demoProfile', JSON.stringify({ ...JSON.parse(localStorage.getItem('bw.demoProfile')!), locale: l }));
      localStorage.setItem('bw.mathBoard', JSON.stringify({ problem: '(x + 12)/3 - 5(x - 7) = 2(x + 1)/5 + 110', rows: [{ text: 'x + 12 - 15(x - 7) = 2(x + 1)/5 + 110 + 220 + 330' }] }));
    }, lang);
    await page.goto('/tutor/math');
    await expect(page.locator('ol .katex').first()).toBeVisible();
    expect(await hasHorizontalOverflow(page)).toBe(false);
  });
}

test('a rule for f(x) can be differentiated: hints name the rule, and a broken one is explained', async ({ page }) => {
  await onboard(page);
  await page.goto('/tutor/math');
  await page.getByLabel('What are you solving?').fill('f(x) = x² sin x');
  await page.getByRole('button', { name: 'Take its derivative' }).click();
  await write(page, '2x cos x');
  await page.getByRole('button', { name: 'Tell me' }).click();
  await expect(page.getByText('The derivative of a product isn’t the product of the derivatives.')).toBeVisible();
  await page.getByRole('button', { name: 'Fix it' }).click();
  await page.getByLabel('Change line 1').fill("(x²)' sin x + x² (sin x)'");
  await page.keyboard.press('Enter');
  await expect(page.getByText('Line 1: Right')).toBeVisible();
  await page.getByRole('button', { name: 'Hint' }).click();
  await expect(page.getByText('What does a derivative do to a power of x')).toBeVisible();
  await write(page, "f'(x) = 2x sin x + x² cos x");
  await expect(page.getByRole('heading', { name: 'Solved.' })).toBeVisible();
  // One more practises the rule that was broken.
  await page.getByRole('button', { name: 'One more like this' }).click();
  await expect(page.getByLabel('Your next line')).toBeVisible();
  expect(await page.evaluate(() => (JSON.parse(localStorage.getItem('bw.mathBoard')!) as { kind: string }).kind)).toBe('product');
});

test('two equations: one letter at a time, with hints to the end', async ({ page }) => {
  await open(page, '2x + y = 7, x - y = 2');
  await page.getByRole('button', { name: 'Hint' }).click();
  await expect(page.getByText('What happens if you add the two equations?')).toBeVisible();
  await write(page, '3x = 9');
  await write(page, 'x = 3');
  await expect(page.getByRole('heading', { name: 'Solved.' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Hint' }).click();
  await expect(page.getByText('You know one of the two.')).toBeVisible();
  await page.getByRole('button', { name: 'y', exact: true }).click();
  await page.keyboard.type(' = 1');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Solved.' })).toBeVisible();
});

test('more keys open on request and leave the cursor inside the bracket', async ({ page }) => {
  await onboard(page);
  await page.goto('/tutor/math');
  const box = page.getByLabel('What are you solving?');
  await expect(page.getByRole('button', { name: 'sin', exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'More keys' }).click();
  await expect(box).toBeFocused();
  await page.getByRole('button', { name: 'sin', exact: true }).click();
  await page.keyboard.type('x');
  await expect(box).toHaveValue('sin(x');
});

test('typing straight after a key, on a phone too slow to draw in between, loses nothing', async ({ page }) => {
  await onboard(page);
  await page.goto('/tutor/math');
  const box = page.getByLabel('What are you solving?');
  await box.fill('2 = 7');
  await box.evaluate((el: HTMLInputElement) => el.setSelectionRange(1, 1));
  // A frame that comes late: the next letter is there before it.
  await page.evaluate(() => { window.requestAnimationFrame = (f) => window.setTimeout(() => f(0), 600); });
  await page.getByRole('button', { name: 'x', exact: true }).click();
  await page.keyboard.type('+1');
  await page.waitForTimeout(700);
  await page.keyboard.type('0');
  await expect(box).toHaveValue('2x+10 = 7');
});
