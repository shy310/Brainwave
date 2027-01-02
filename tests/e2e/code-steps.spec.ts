import { expect, test, type Page } from '@playwright/test';
import { LOCALES } from '../../shared/locales';
import { CODE_TEXTS } from '../../src/features/tutor/codeTexts';
import { violations } from './axe';
import { hasHorizontalOverflow, onboard } from './fixtures';

const en = CODE_TEXTS.en;
const box = (page: Page) => page.getByLabel(en.label);
const press = (page: Page, name: string) => page.getByRole('button', { name, exact: true }).click();
const guess = async (page: Page, text: string) => { await page.getByLabel(new RegExp(`^${en.answer}`)).fill(text); await page.keyboard.press('Enter'); };
const told = (page: Page) => page.getByTestId('told');

test.beforeEach(async ({ page }, info) => { if (!info.title.includes('[')) { await onboard(page); await page.goto('/tutor/code'); } });

test('a program that doesn’t swap: steps, a wrong guess, the end, and the repair', async ({ page }) => {
  await page.goto('/tutor');
  await page.getByRole('link', { name: /Code/ }).click();
  await press(page, `${en.samples.swap.title}`);
  await expect(page.getByText(en.ready)).toBeVisible();
  await press(page, en.next); await press(page, en.next); await press(page, en.next);
  // "a = b" and "b = a" have to be worked out, so they are asked before they run.
  await expect(page.getByText('What is a after line 3?')).toBeVisible();
  await guess(page, '2');
  await expect(told(page)).toContainText(en.right);
  await expect(told(page)).toContainText('a goes from 1 to 2.');
  await press(page, en.next);
  await guess(page, '1');
  await expect(told(page)).toContainText('Not quite. It’s 2.');
  await press(page, en.next); await guess(page, '2 2');
  await expect(page.getByText(en.end)).toBeVisible();
  await expect(page.getByText('You guessed 2 of 3 right.')).toBeVisible();
  // The repair.
  await press(page, en.change);
  await box(page).fill('a = 1\nb = 2\nc = a\na = b\nb = c\nprint(a, b)');
  await press(page, en.run); await press(page, en.toEnd);
  await expect(told(page)).toContainText('2 1');
});

test('nothing is lost when the page is opened again, and it goes both ways', async ({ page }) => {
  await box(page).fill('x = 5\ny = x * 2\nprint(y)');
  await press(page, en.run); await press(page, en.next); await press(page, en.next);
  await guess(page, '10');
  await page.reload();
  await expect(page.getByText('Step 2 of 3')).toBeVisible();
  await expect(told(page)).toContainText('y is now 10.');
  await press(page, en.back);
  await expect(told(page)).toContainText('x is now 5.');
  // What was answered once isn't asked again.
  await press(page, en.next);
  await expect(page.getByText('Step 2 of 3')).toBeVisible();
  await page.getByRole('slider', { name: en.position }).fill('0');
  await expect(page.getByText(en.ready)).toBeVisible();
});

test('without guessing, it only shows; "Show me" isn’t counted', async ({ page }) => {
  await box(page).fill('x = 5\ny = x * 2\nprint(y)');
  await press(page, en.run); await press(page, en.next); await press(page, en.next); await press(page, en.show);
  await expect(told(page)).toContainText('y is now 10.');
  await page.getByLabel(en.guessFirst).uncheck();
  await press(page, en.next);
  await expect(page.getByText(en.end)).toBeVisible();
  await expect(page.getByText(/You guessed/)).toHaveCount(0);
});

test('a missing colon is found in its line, and fixing it is enough', async ({ page }) => {
  await box(page).fill('total = 0\nfor i in range(3)\n    total += i\nprint(total)');
  await press(page, en.run);
  await expect(page.getByRole('alert')).toContainText('Python can’t read line 2.');
  await expect(page.getByRole('alert')).toContainText('ends with a colon');
  await expect(box(page)).toHaveAttribute('aria-invalid', 'true');
  await press(page, en.goTo(2));
  await expect(box(page)).toBeFocused();
  await page.keyboard.press('ArrowRight'); await page.keyboard.type(':');
  await expect(page.getByRole('alert')).toHaveCount(0);
  await press(page, en.run); await press(page, en.toEnd);
  await expect(told(page)).toContainText('3');
});

test('what isn’t known here is never called wrong, and endless loops stop', async ({ page }) => {
  await box(page).fill('import random\nprint(random.random())');
  await press(page, en.run);
  await expect(page.getByRole('alert')).toContainText('Your program may be fine');
  await box(page).fill('n = 5\nwhile n > 0:\n    print(n)');
  await press(page, en.run); await press(page, en.toEnd);
  await expect(page.getByText(/Does the loop ever end/)).toBeVisible();
});

test('an error says where, and what it means', async ({ page }) => {
  await press(page, en.samples.broken.title);
  await press(page, en.toEnd);
  await expect(told(page)).toContainText('The program stops in line 4.');
  await expect(told(page)).toContainText('Counting starts at 0');
  await expect(told(page)).toContainText('IndexError: list index out of range');
});

test('input() waits for an answer, which is a text', async ({ page }) => {
  await press(page, en.samples.typed.title);
  await page.getByLabel(/The program asks: “Age:”/).fill('14');
  await press(page, en.send);
  await expect(told(page)).toContainText("age is now '14'.");
  await press(page, en.next); await guess(page, '28');
  await expect(told(page)).toContainText('Not quite. It’s 1414.');
});

test('writing code with the keyboard: indentation by itself, Tab, and a way out', async ({ page }) => {
  await box(page).click();
  await page.keyboard.type('if True:\nx = 1\nprint(x)');
  await expect(box(page)).toHaveValue('if True:\n    x = 1\n    print(x)');
  await page.keyboard.press('Shift+Tab');
  await expect(box(page)).toHaveValue('if True:\n    x = 1\nprint(x)');
  await page.keyboard.press('Tab');
  await expect(box(page)).toHaveValue('if True:\n    x = 1\n    print(x)');
  await page.keyboard.press('ControlOrMeta+z');
  await expect(box(page)).toHaveValue('if True:\n    x = 1\nprint(x)');
  await page.keyboard.press('Escape'); await page.keyboard.press('Tab');
  await expect(box(page)).not.toBeFocused();
});

test('the tutor sees the step and the wrong guess', async ({ page }) => {
  let sent: { program?: Record<string, unknown> } = {};
  await page.route('**/api/ai/tutor', async (route) => { sent = (route.request().postDataJSON() as { input: typeof sent }).input; await route.fulfill({ contentType: 'text/event-stream', body: 'data: {"text":"What does line 1 give to x?"}\n\ndata: [DONE]\n\n' }); });
  await box(page).fill('x = "5"\ny = x * 2\nprint(y)');
  await press(page, en.run); await press(page, en.next); await press(page, en.next); await guess(page, '10');
  await press(page, en.tutor);
  await press(page, en.starters[0]);
  await expect(page.getByText('What does line 1 give to x?')).toBeVisible();
  expect(sent.program).toMatchObject({ line: 2, next: 3, vars: ["x = '5'", "y = '55'"], guess: { said: '10', right: "'55'" } });
});

for (const [locale, colorScheme] of [['en', 'dark'], ['ar', 'light']] as const)
  test(`[${locale}, ${colorScheme}] no accessibility violations while a question is open and at the end`, async ({ page }) => {
    const tx = CODE_TEXTS[locale];
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await onboard(page, { locale });
    await page.goto('/tutor/code');
    await press(page, tx.samples.broken.title);
    for (let i = 0; i < 3; i++) await press(page, tx.next);
    await expect(page.getByTestId('guess')).toBeVisible();
    expect(await violations(page)).toEqual([]);
    await press(page, tx.toEnd);
    expect(await violations(page)).toEqual([]);
  });

test('Python in an answer of the tutor can be run slowly', async ({ page }) => {
  await page.route('**/api/ai/tutor', (route) => route.fulfill({ contentType: 'text/event-stream', body: `data: ${JSON.stringify({ text: 'Try this:\n\n```python\nfor i in range(2):\n    print(i)\n```\n' })}\n\ndata: [DONE]\n\n` }));
  await page.goto('/tutor');
  await page.getByRole('textbox', { name: 'Ask a question…' }).fill('What is a loop?');
  await page.keyboard.press('Enter');
  await page.getByRole('link', { name: en.run, exact: true }).click();
  await expect(page).toHaveURL(/\/tutor\/code$/);
  await expect(page.getByTestId('program')).toContainText('for i in range(2):');
  await press(page, en.next);
  await expect(page.getByTestId('guess')).toBeVisible();
});

for (const locale of LOCALES) for (const width of [320, 820])
  test(`[${locale}, ${width}px] writing, asking and the end fit the screen`, async ({ page }) => {
    const tx = CODE_TEXTS[locale];
    await page.setViewportSize({ width, height: 740 });
    await onboard(page, { locale });
    await page.goto('/tutor/code');
    await expect(page.getByRole('heading', { name: tx.title })).toBeVisible();
    expect(await hasHorizontalOverflow(page)).toBe(false);
    await page.getByRole('button', { name: tx.samples.downToOne.title }).click();
    for (let i = 0; i < 3; i++) await page.getByRole('button', { name: tx.next, exact: true }).click();
    await expect(page.getByTestId('guess')).toBeVisible();
    expect(await hasHorizontalOverflow(page)).toBe(false);
    // Code reads from the left in every language.
    expect(await page.getByTestId('program').evaluate((el) => getComputedStyle(el).direction)).toBe('ltr');
    await page.getByRole('button', { name: tx.toEnd }).click();
    await expect(page.getByText(tx.end)).toBeVisible();
    expect(await hasHorizontalOverflow(page)).toBe(false);
  });
