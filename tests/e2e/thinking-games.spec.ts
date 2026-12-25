import type { Page } from '@playwright/test';
import { dailyReactions, solutionOf } from '../../shared/sides';
import { REACTION_TEXTS } from '../../src/features/game/reactionTexts';
import { test, expect, onboard, hasHorizontalOverflow } from './fixtures';
import { en } from '../../src/i18n/en';
import { he } from '../../src/i18n/he';
import { dailyPuzzles, solve, type Puzzle } from '../../shared/numbers';
import { areaView, cityName, dailyPlaces, placeOf, toBoard, turn, worldView } from '../../shared/places';

const CARDS: Record<string, string> = { 'Capital of France?': 'Paris', 'Capital of Japan?': 'Tokyo', 'Capital of Italy?': 'Rome', 'Capital of Peru?': 'Lima', 'Capital of Kenya?': 'Nairobi' };
const lecture = { id: 'geo', title: 'Geography', source: 'text', language: 'auto', status: 'ready', duration_sec: 0, folder_id: null,
  segments: [{ start: 0, text: 'x' }], slides_text: null, notes: null, quiz: null, created_at: '2026-11-03T10:00:00.000Z', updated_at: '',
  flashcards: { cards: Object.entries(CARDS).map(([front, back]) => ({ front, back })) } };

for (const lang of ['en', 'he'] as const) {
  const t = lang === 'he' ? he : en, td = t.game.dive;
  test(`Dive: say how sure you are first, then see the answers (${lang})`, async ({ page }) => {
    await onboard(page, { hebrew: lang === 'he' });
    await page.evaluate((l) => localStorage.setItem('bw.lectures', JSON.stringify([l])), lecture);
    await page.goto('/play?folder=all');
    await page.getByRole('link', { name: new RegExp(td.name) }).click();
    await page.getByRole('button', { name: td.go }).click();
    const answer = async (sure: 'unsure' | 'certain', right: boolean) => {
      const q = (await page.getByRole('heading', { level: 1 }).textContent())!.trim();
      // The options stay hidden until you've thought about it.
      await expect(page.getByRole('button', { name: CARDS[q], exact: false })).toHaveCount(0);
      await page.getByRole('button', { name: new RegExp(`^${td.sure[sure]}`) }).click();
      const options = page.locator('main button').filter({ hasText: /^\d/ });
      await (right ? options.filter({ hasText: CARDS[q] }) : options.filter({ hasNotText: CARDS[q] }).first()).click();
    };
    await answer('certain', true);
    await expect(page.getByText(td.down(300))).toBeVisible();
    await expect(page.getByText(td.sights.twilight[1])).toBeVisible();
    await page.getByRole('button', { name: td.next }).click();
    await answer('certain', false);
    await expect(page.getByText(td.up(300))).toBeVisible();
    await expect(page.getByText(td.surprise)).toBeVisible();
    await page.getByRole('button', { name: td.next }).click();
    await answer('unsure', false);
    await expect(page.getByText(td.up(0))).toBeVisible();
    await page.getByRole('button', { name: td.next }).click();
    // The keyboard does it all: 3 = certain, then the number of the answer.
    const q = (await page.getByRole('heading', { level: 1 }).textContent())!.trim();
    await page.keyboard.press('3');
    const options = await page.locator('main button').filter({ hasText: /^\d/ }).allTextContents();
    await page.keyboard.press(String(options.findIndex((o) => o.includes(CARDS[q])) + 1));
    await page.getByRole('button', { name: td.next }).click();
    await answer('unsure', true);
    await page.getByRole('button', { name: td.surface }).click();
    await expect(page.getByRole('heading', { level: 1, name: td.done(400) })).toBeVisible();
    await expect(page.getByText(td.ofSaid(2, 3))).toBeVisible();
    expect(await hasHorizontalOverflow(page)).toBe(false);
    // Missed cards are back in Review.
    const lapses = await page.evaluate(() => (Object.values(JSON.parse(localStorage.getItem('bw.cardReviews') ?? '{}')) as { lapses: number }[]).length);
    expect(lapses).toBe(2);
  });
}

/** Make the target the short way, the way a student would tap it. */
const play = async (page: Page, p: Puzzle, t: typeof en) => {
  const tn = t.game.numbers;
  for (const m of solve(p.numbers, p.target)!) {
    const tile = (n: number) => page.getByRole('group', { name: tn.numbers }).getByRole('button', { name: String(n), exact: true });
    if (await page.getByRole('group', { name: tn.numbers }).locator('[aria-pressed=true]').count()) {
      const on = page.getByRole('group', { name: tn.numbers }).locator('[aria-pressed=true]');
      if ((await on.textContent()) !== String(m.a)) await on.click(); // put the last result down first
    }
    if (!(await page.getByRole('group', { name: tn.numbers }).locator('[aria-pressed=true]').count())) await tile(m.a).first().click();
    await page.getByRole('button', { name: tn.sign[m.op], exact: true }).click();
    await page.getByRole('group', { name: tn.numbers }).locator('[aria-pressed=false]').filter({ hasText: new RegExp(`^${m.b}$`) }).first().click();
  }
};

test('Make the number: a new student without lectures has something to play', async ({ page }) => {
  const tn = en.game.numbers;
  await onboard(page);
  await page.goto('/play');
  await page.getByRole('link', { name: new RegExp(tn.name) }).click();
  await page.getByRole('radio', { name: tn.levels.medium }).click();
  const day = await page.evaluate(() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; });
  const puzzles = dailyPuzzles(day, 'medium');

  // A hint names a real first step.
  await page.getByRole('button', { name: tn.hint }).click();
  await expect(page.getByRole('status').filter({ hasText: /^Try/ })).toBeVisible();

  for (const [i, p] of puzzles.entries()) {
    await expect(page.getByText(String(p.target), { exact: true }).first()).toBeVisible();
    await play(page, p, en);
    await expect(page.getByRole('heading', { name: tn.solved })).toBeVisible();
    await expect(page.getByText(tn.shortest)).toBeVisible();
    await expect(page.getByRole('button', { name: tn.solvedOne(i + 1) })).toBeVisible();
    if (i === 0) { await page.reload(); await expect(page.getByRole('button', { name: tn.solvedOne(1) })).toBeVisible(); } // kept, and on to the next one
    else await page.getByRole('button', { name: tn.next }).click();
  }
  await expect(page.getByRole('heading', { name: tn.allDone })).toBeVisible();
  await page.getByRole('button', { name: tn.more }).click();
  await expect(page.getByRole('group', { name: tn.numbers })).toBeVisible();
});

test('Make the number: a move that can’t be made is explained, and undo works', async ({ page }) => {
  const tn = en.game.numbers;
  await onboard(page);
  await page.goto('/play/numbers');
  await page.getByRole('radio', { name: tn.levels.easy }).click();
  const tiles = page.getByRole('group', { name: tn.numbers }).getByRole('button');
  const ns = (await tiles.allTextContents()).map(Number);
  const low = ns.indexOf(Math.min(...ns)), high = ns.indexOf(Math.max(...ns));
  await tiles.nth(low).click();
  await page.getByRole('button', { name: 'minus' }).click();
  await tiles.nth(high).click();
  await expect(page.getByText('doesn’t stay above zero')).toBeVisible();
  await expect(tiles).toHaveCount(3);
  await page.getByRole('button', { name: 'plus' }).click();
  await tiles.nth(high).click();
  await expect(tiles).toHaveCount(2);
  if (await page.getByRole('button', { name: tn.undo }).count()) {
    await page.getByRole('button', { name: tn.undo }).click();
    await expect(tiles).toHaveCount(3);
  }
});

// ── Where is it? ───────────────────────────────────────────────────────────

const today = (page: Page) => page.evaluate(() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; });
/** Puts the pin on a spot: one tap to come closer, one for the pin. */
const putPin = async (page: Page, spot: { x: number; y: number }) => {
  const map = page.getByTestId('pin-map'), box = (await map.boundingBox())!, height = box.width / box.height < 1.7 ? 67 : 50;
  const tap = async (view: number[]) => { const p = toBoard(view, height, spot), r = (await map.boundingBox())!; await page.mouse.click(r.x + (p.x / 100) * r.width, r.y + (p.y / height) * r.height); };
  await tap(worldView());
  await expect(map).toHaveAttribute('data-near', 'true');
  await page.waitForTimeout(700); // the map is still gliding there
  await tap(areaView(spot, height));
  await expect(page.getByTestId('my-pin')).toBeVisible();
};

test('Where is it?: five cities, how far off, and the far ones again', async ({ page }) => {
  const tw = en.game.where;
  await onboard(page);
  await page.goto('/play');
  await page.getByRole('link', { name: new RegExp(tw.name.replace('?', '\\?')) }).click();
  await page.getByRole('radio', { name: en.game.numbers.levels.easy }).click();
  const five = dailyPlaces(await today(page), 'easy').map((id) => placeOf(id)!);
  for (const [i, p] of five.entries()) {
    await expect(page.getByRole('heading', { level: 2, name: cityName(p, 'en') })).toBeVisible();
    await expect(page.getByRole('button', { name: tw.check })).toBeDisabled();
    // The first one goes to the wrong side of the world, the others are right.
    await putPin(page, i ? p : { x: turn(0, p.x + 150), y: 10 });
    await page.getByRole('button', { name: tw.check }).click();
    await expect(page.getByTestId('real-place')).toBeVisible();
    await expect(page.getByRole('heading', { name: i ? tw.spotOn : tw.nowYouKnow })).toBeVisible();
    if (!i) await expect(page.getByText(/^Your pin is [\d,]+ km too far (north|south|east|west)/)).toBeVisible();
    if (i === 1) { await page.reload(); await expect(page.getByText(tw.step(3, 5))).toBeVisible(); } // kept, and on to the next one
    else await page.getByRole('button', { name: i < 4 ? tw.next : tw.finish }).click();
  }
  await expect(page.getByRole('heading', { name: tw.allDone })).toBeVisible();
  await expect(page.getByText(/^4\d\d of 500 points$/)).toBeVisible();
  // What went wrong is asked once more, and is gone from the list when it goes well.
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('bw.where')!).missed)).toEqual([five[0].id]);
  await page.getByRole('button', { name: tw.tryFar }).click();
  await expect(page.getByRole('heading', { level: 2, name: cityName(five[0], 'en') })).toBeVisible();
  await putPin(page, five[0]);
  await page.getByRole('button', { name: tw.check }).click();
  await expect(page.getByRole('heading', { name: tw.spotOn })).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('bw.where')!).missed)).toEqual([]);
  await page.getByRole('button', { name: tw.finish }).click();
  await page.getByRole('button', { name: tw.playMore }).click();
  await expect(page.getByText(tw.step(1, 5))).toBeVisible();
});

test('Where is it?: with the keyboard only, in Hebrew, and with a hint', async ({ page }) => {
  const tw = he.game.where;
  await onboard(page, { locale: 'he' });
  await page.goto('/play/where');
  const map = page.getByRole('application', { name: tw.map });
  await map.focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByText(tw.at(13, 5))).toBeAttached();
  await page.keyboard.press('Enter');
  await expect(map).toHaveAttribute('data-near', 'true');
  await page.keyboard.press('Escape');
  await expect(map).not.toHaveAttribute('data-near', 'true');
  await page.getByRole('button', { name: tw.hint }).click();
  await expect(map).toHaveAttribute('data-near', 'true');
  await page.waitForTimeout(700);
  await map.focus();
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('my-pin')).toBeVisible();
  await page.getByRole('button', { name: tw.check }).click();
  // Enter goes on, without looking for the button.
  await expect(page.getByRole('button', { name: tw.next })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByText(tw.step(2, 5))).toBeVisible();
  expect(await hasHorizontalOverflow(page)).toBe(false);
});

test('Where is it?: dragging moves the map and puts no pin', async ({ page }) => {
  await onboard(page);
  await page.goto('/play/where');
  const map = page.getByTestId('pin-map');
  await map.click();
  await expect(map).toHaveAttribute('data-near', 'true');
  await page.waitForTimeout(700);
  const land = map.locator('g').first(), before = await land.getAttribute('transform'), r = (await map.boundingBox())!;
  await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
  await page.mouse.down();
  await page.mouse.move(r.x + r.width / 2 + 60, r.y + r.height / 2 + 20, { steps: 5 });
  await page.mouse.up();
  expect(await land.getAttribute('transform')).not.toBe(before);
  await expect(page.getByTestId('my-pin')).toHaveCount(0);
});

/** Tap + until the numbers in front are these. */
const setNumbers = async (page: Page, to: number[]) => {
  for (const [i, n] of to.entries()) {
    const box = page.locator('fieldset [role="group"]').nth(i), now = Number(await box.locator('output').textContent());
    for (let k = now; k < n; k++) await box.getByRole('button').nth(1).click();
    for (let k = now; k > n; k--) await box.getByRole('button').nth(0).click();
  }
};

test('Both sides: a wrong try says what is missing, a right one reacts, and the day is kept', async ({ page }) => {
  const ts = en.game.sides;
  await onboard(page);
  await page.goto('/play');
  await page.getByRole('link', { name: new RegExp(ts.name) }).click();
  await page.getByRole('radio', { name: en.game.numbers.levels.easy }).click();
  const three = dailyReactions(await today(page), 'easy');
  for (const [i, id] of three.entries()) {
    await expect(page.getByRole('heading', { level: 2, name: REACTION_TEXTS.en[id][0] })).toBeVisible();
    await page.getByRole('button', { name: ts.react }).click();
    await expect(page.getByText(/^Not yet\. [A-Z][a-z]?: \d+ in, \d+ out\.$/)).toBeVisible();
    await expect(page.getByTestId('moved')).toHaveCount(0);
    if (!i) {
      // Right, but twice as big.
      await setNumbers(page, solutionOf(id).map((n) => n * 2));
      await page.getByRole('button', { name: ts.react }).click();
      await expect(page.getByText(ts.smaller(2))).toBeVisible();
      await page.getByRole('button', { name: en.game.numbers.hint }).click();
      await expect(page.locator('p[role="status"]')).toContainText('Now make the numbers');
    }
    await setNumbers(page, solutionOf(id));
    await expect(page.getByTestId('count').getByLabel('≠')).toHaveCount(0);
    await page.getByRole('button', { name: ts.react }).click();
    await expect(page.getByText(REACTION_TEXTS.en[id][1])).toBeVisible();
    await expect(page.getByTestId('moved').first()).toBeVisible();
    if (i === 1) { await page.reload(); await expect(page.getByText(ts.step(3, 3))).toBeVisible(); }
    else await page.getByRole('button', { name: i < 2 ? ts.next : ts.finish }).click();
  }
  await expect(page.getByRole('heading', { name: ts.allDone })).toBeVisible();
  await expect(page.getByText(ts.alone(2, 3))).toBeVisible();
  await page.getByRole('button', { name: ts.tryAgain }).click();
  await expect(page.getByRole('heading', { level: 2, name: REACTION_TEXTS.en[three[0]][0] })).toBeVisible();
  await setNumbers(page, solutionOf(three[0]));
  await page.getByRole('button', { name: ts.react }).click();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('bw.sides')!).helped)).toEqual([]);
  await page.getByRole('button', { name: ts.finish }).click();
  await page.getByRole('button', { name: ts.playMore }).click();
  await expect(page.getByText(ts.step(1, 3))).toBeVisible();
});

test('Both sides: the hard ones start without a picture, and hints lead to the answer (he, 320px)', async ({ page }) => {
  const ts = he.game.sides;
  await page.setViewportSize({ width: 320, height: 700 });
  await onboard(page, { locale: 'he' });
  await page.goto('/play/sides');
  await page.getByRole('radio', { name: he.game.numbers.levels.hard }).click();
  const id = dailyReactions(await today(page), 'hard')[0], hint = page.getByRole('button', { name: he.game.numbers.hint });
  await expect(page.getByTestId('atoms')).toHaveCount(0);
  await hint.click();
  await expect(page.getByTestId('atoms')).toBeVisible();
  await expect(page.getByTestId('count')).toHaveCount(0);
  await hint.click();
  await expect(page.getByTestId('count')).toBeVisible();
  await hint.click();
  await expect(page.locator('p[role="status"]')).toContainText('כדאי להתחיל עם');
  await hint.click();
  await expect(page.locator('p[role="status"]')).toContainText(/^שמים \d+ לפני/);
  // Far too many: said in words instead of drawing a cloud of dots.
  await setNumbers(page, solutionOf(id).map(() => 12));
  await expect(page.getByText(ts.tooMany)).toBeVisible();
  await setNumbers(page, solutionOf(id));
  expect(await hasHorizontalOverflow(page)).toBe(false);
  await page.getByRole('button', { name: ts.react }).click();
  // Enter goes on, without looking for the button.
  await expect(page.getByRole('button', { name: ts.next })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByText(ts.step(2, 3))).toBeVisible();
  // The answer with help comes back another day.
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('bw.sides')!).helped)).toEqual([id]);
});
