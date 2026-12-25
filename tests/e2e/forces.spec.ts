import type { Page } from '@playwright/test';
import { prepareLesson, type LessonScript } from '../../shared/videoLesson';
import { LESSON_EXAMPLES, fullLesson } from '../../shared/examples/lessons';
import { expect, onboard, test } from './fixtures';

const lineOf = (page: Page, text: string) => page.locator('details p button').filter({ hasText: text }).first();
const stageOf = (page: Page) => page.getByTestId('stage');
const picture = (page: Page) => stageOf(page).getByTestId('forces');
/** How far the dots of the trail lie apart, oldest first. */
const gaps = async (page: Page) => {
  const xs = await stageOf(page).getByTestId('trail').evaluateAll((all) => all.map((c) => Number(c.getAttribute('cx'))).sort((a, b) => a - b));
  return xs.slice(1).map((x, i) => x - xs[i]);
};

test('physics: what moves needs no push, and the dots show it', async ({ page }) => {
  await onboard(page);
  await page.goto('/videos/example-push');
  await page.locator('summary').last().click();
  await lineOf(page, 'It gets faster and faster').click();
  await expect(stageOf(page).getByTestId('net')).toHaveText('60 − 20 = 40 N');
  await expect(picture(page)).toHaveAttribute('data-change', 'faster');
  const faster = await gaps(page);
  expect(faster.length).toBeGreaterThan(3);
  faster.slice(1).forEach((g, i) => expect(g).toBeGreaterThan(faster[i] + 0.3));

  // The idea nearly everyone brings along, answered before it is shown.
  await lineOf(page, 'What does the box do').click();
  await expect(stageOf(page).getByTestId('question-picture').getByTestId('forces')).toBeVisible();
  await stageOf(page).getByRole('button', { name: 'It gets slower and stops' }).click();
  await expect(stageOf(page).getByText('it would need a force left over that points backwards')).toBeVisible();
  await stageOf(page).getByRole('button', { name: 'It goes on at the same speed' }).click();

  await lineOf(page, 'The dots lie equally far apart').click();
  await expect(stageOf(page).getByTestId('net')).toHaveText('20 − 20 = 0 N');
  await expect(picture(page)).toHaveAttribute('data-change', 'steady');
  const steady = await gaps(page);
  steady.forEach((g) => expect(g).toBeCloseTo(steady[0], 3));

  await lineOf(page, 'Because friction is there').click();
  await expect(picture(page)).toHaveAttribute('data-change', 'slower');
  const slower = await gaps(page);
  expect(slower.at(-1)!).toBeLessThan(slower[0] - 1);
});

test('it moves while the lesson plays, waits while it is paused, and stops for good when friction has stopped it', async ({ page }) => {
  await onboard(page);
  await page.goto('/videos/example-push');
  await page.locator('summary').last().click();
  await lineOf(page, 'Because friction is there').click();
  const at = async () => Number(await picture(page).getAttribute('data-at'));
  const before = await at();
  await page.waitForTimeout(400);
  expect(await at()).toBe(before);
  await page.getByRole('button', { name: /^(Start the lesson|Play|Continue)/ }).first().click();
  await expect.poll(at).toBeGreaterThan(before + 1);
  // At rest nothing is left to hold back: the arrow is gone, and it doesn't slide the other way.
  await expect(stageOf(page).getByText('Friction', { exact: true })).toBeHidden({ timeout: 9000 });
});

test('a student who wants no motion sees the same picture, standing still', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await onboard(page);
  await page.goto('/videos/example-push');
  await page.locator('summary').last().click();
  await lineOf(page, 'It gets faster and faster').click();
  const faster = await gaps(page);
  expect(faster.at(-1)!).toBeGreaterThan(faster[0] + 1);
});

const HARD = [
  ['A book, and a hand on it', '2kg on floor at rest: weight "Сила тяжести" 20N down, hand "Рука сверху" 12N down, table "Опора" 32N up'],
  ['Everything at once', '5kg on floor moving left: push "Your push" 30N left, dog "The dog pulls" 25N left, friction "Friction" 10N right, wind "A strong wind" 12N right'],
  ['A ball on its way up', '1kg in air moving up 10 m/s: weight "Weight" 10N down, air "Air resistance" 3N down'],
  ['Thrown to the side', '1kg in air moving right 8 m/s: weight "Weight" 10N down'],
  ['A car brakes', '1200kg on floor moving right 20 m/s: brakes "Brakes" 6000N left, air "Air" 700N left'],
  ['A lift that starts', '600kg in air at rest: weight "Weight" 6000N down, rope "Rope" 6900N up'],
] as const;

for (const width of [320, 1280]) {
  test(`no two names of a difficult picture touch (${width}px)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    const { scenes } = LESSON_EXAMPLES.en;
    const script = fullLesson({ ...LESSON_EXAMPLES.en, scenes: [scenes[0], ...HARD.map(([heading, text], i) => ({ kind: 'forces' as const, heading, items: [{ id: `s${i}`, text }], say: `{s${i}} Look at this. {net} Together. {go} And off it goes.` })), ...scenes.slice(-2)] }) as LessonScript;
    const { lesson, problems } = prepareLesson(script, 'en');
    expect(problems.filter((p) => p.includes("can't be drawn"))).toEqual([]);
    await page.route('**/api/ai/videoScript', (route) => route.fulfill({ json: { data: lesson } }));
    await onboard(page);
    await page.goto('/videos');
    await page.getByLabel('What do you want to learn?').fill('forces');
    await page.getByRole('button', { name: 'Make the video' }).click();
    // The page before has something to unfold as well.
    await expect(stageOf(page)).toBeVisible();
    await page.locator('summary').last().click();
    const lines = page.locator('details p button').filter({ hasText: 'And off it goes' });
    await expect(lines).toHaveCount(HARD.length);
    for (let i = 0; i < HARD.length; i++) {
      await lines.nth(i).click();
      await expect(picture(page)).toHaveAttribute('data-forces', new RegExp(HARD[i][1].slice(0, 12)));
      await page.waitForTimeout(500);
      const clash = await stageOf(page).evaluate((el) => {
        const s = el.getBoundingClientRect(), names = [...el.querySelectorAll('h3, [data-testid="force-name"]')].map((x) => ({ text: x.textContent, r: x.getBoundingClientRect() }));
        return [
          ...names.filter(({ r }) => r.left < s.left - 1 || r.right > s.right + 1 || r.bottom > s.bottom + 1).map((x) => `${x.text} sticks out`),
          ...names.flatMap((a, k) => names.slice(k + 1).filter((b) => a.r.left < b.r.right - 1 && b.r.left < a.r.right - 1 && a.r.top < b.r.bottom - 2 && b.r.top < a.r.bottom - 2).map((b) => `${a.text} on ${b.text}`)),
        ];
      });
      expect(clash, HARD[i][0]).toEqual([]);
      if (process.env.SHOTS) await stageOf(page).screenshot({ path: `${process.env.SHOTS}-${width}-${i}.png` });
    }
  });
}
