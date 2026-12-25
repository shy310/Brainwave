import type { Page } from '@playwright/test';
import { GUESSES, change, outcomeOf } from '../../shared/bench';
import { circuitText } from '../../shared/circuit';
import { en } from '../../src/i18n/en';
import { he } from '../../src/i18n/he';
import { LIGHTS_TEXTS } from '../../src/features/game/lightsTexts';
import { violations } from './axe';
import { expect, hasHorizontalOverflow, onboard, test } from './fixtures';

const tx = LIGHTS_TEXTS.en;
const board = (page: Page) => page.getByTestId('board');
const light = (page: Page, name: string) => board(page).locator(`[data-testid="bulb"][data-part="${name}"]`);

/** The guess on the board, found by what the student reads. */
const asked = async (page: Page) => {
  const before = await board(page).getAttribute('data-circuit'), says = await page.getByRole('heading', { level: 2 }).innerText();
  return Object.values(GUESSES).find((g) => {
    const o = outcomeOf(g);
    return circuitText(o.before) === before && says === `${tx.happens[g.change.do as 'out'](g.change.part, o.fresh ?? '')} ${g.ask === 'battery' ? tx.askBattery : tx.askBulb(g.ask)}`;
  })!;
};

test('Light it up: guess first, then the circuit shows what happens', async ({ page }) => {
  await onboard(page);
  await page.goto('/play');
  await page.getByRole('link', { name: new RegExp(en.game.lights.name) }).click();
  await page.getByRole('radio', { name: en.game.numbers.levels.medium }).click();
  let missed = '';
  for (let i = 0; i < 5; i++) {
    await expect(page.getByText(tx.step(i + 1, 5))).toBeVisible();
    const g = await asked(page), o = outcomeOf(g), words = g.ask === 'battery' ? tx.battery : tx.bulb;
    await expect(board(page).getByTestId('battery-amps')).toHaveCount(0);
    if (!i) { await page.getByRole('button', { name: tx.numbers }).click(); await expect(board(page).getByTestId('battery-amps')).toBeVisible(); }
    // The first one wrong, the others right.
    const pick = i ? o.answer : o.answer === 'more' ? 'less' : 'more';
    await page.getByRole('button', { name: words[pick], exact: true }).click();
    if (!i) missed = await board(page).getAttribute('data-circuit') ?? '';
    await expect(board(page)).toHaveAttribute('data-circuit', circuitText(o.after));
    await expect(page.getByText(`${i ? tx.right : tx.wrong} ${g.ask === 'battery' ? tx.batteryDoes[o.answer] : tx.bulbDoes[o.answer](g.ask)}`)).toBeVisible();
    if (i === 1) {
      await page.getByRole('button', { name: tx.again }).click();
      await expect(board(page)).toHaveAttribute('data-circuit', circuitText(o.before));
      await expect(board(page)).toHaveAttribute('data-circuit', circuitText(o.after));
    }
    await page.getByRole('button', { name: i < 4 ? tx.next : tx.finish }).click();
  }
  expect(missed).not.toBe('');
  await expect(page.getByRole('heading', { name: tx.over(4, 5) })).toBeVisible();
  expect((await page.evaluate(() => JSON.parse(localStorage.getItem('bw.lights')!).right)).length).toBe(4);
  await expect(page.getByRole('link', { name: tx.lesson })).toHaveAttribute('href', '/videos/example-lights');
  await page.getByRole('button', { name: tx.more }).click();
  await expect(page.getByText(tx.step(1, 5))).toBeVisible();
});

test('Light it up: build a circuit, take it back, and find it again after a reload', async ({ page }) => {
  await onboard(page);
  await page.goto('/play/lights');
  await page.getByRole('radio', { name: tx.modes.build }).click();
  await expect(light(page, 'A')).toHaveAttribute('data-light', '1.00');
  await page.getByRole('button', { name: tx.acts.side, exact: true }).click();
  await expect(page.getByText(tx.gives('1.2 A'))).toBeVisible();
  await expect(page.locator('[data-dare="full"]')).toContainText(tx.done.full);
  // B: tap it on the board, and hang another one behind it.
  await board(page).getByRole('button', { name: /^Bulb B/ }).click();
  await expect(page.getByTestId('chosen')).toHaveText('Bulb B');
  await page.getByRole('button', { name: tx.acts.row, exact: true }).click();
  await expect(light(page, 'B')).toHaveAttribute('data-light', '0.50');
  await expect(light(page, 'A')).toHaveAttribute('data-light', '1.00');
  await page.getByRole('button', { name: tx.acts.out, exact: true }).click();
  await expect(light(page, 'C')).toHaveAttribute('data-light', '0.00');
  await page.getByRole('button', { name: tx.undo }).click();
  await expect(light(page, 'C')).toHaveAttribute('data-light', '0.50');
  // A bare wire around A is a short circuit, and it is said so.
  await board(page).getByRole('button', { name: /^Bulb A/ }).click();
  await page.getByRole('button', { name: tx.acts.wire, exact: true }).click();
  await expect(page.getByText(/Short circuit!/)).toBeVisible();
  await expect(light(page, 'A')).toHaveAttribute('data-light', '0.00');
  await board(page).getByRole('button', { name: tx.kind.wire }).click();
  await page.getByRole('button', { name: tx.acts.away, exact: true }).click();
  await page.getByRole('button', { name: tx.cellsLess }).click();
  await expect(page.getByText(tx.cellCount(3, '4.5 V'))).toBeVisible();
  const now = await board(page).getAttribute('data-circuit');
  await page.reload();
  await expect(board(page)).toHaveAttribute('data-circuit', now!);
  await expect(page.locator('[data-dare="full"]')).toContainText(tx.done.full);
  await page.getByRole('button', { name: tx.restart }).click();
  await expect(board(page)).toHaveAttribute('data-circuit', '6V: A=10');
  // The last part can't be taken out.
  await expect(page.getByRole('button', { name: tx.acts.away, exact: true })).toBeDisabled();
  expect(change({ volts: 6, net: { part: { id: 'a', name: 'A', kind: 'bulb', ohms: 10, open: false } } }, { do: 'away', part: 'A' })).toBeNull();
});

for (const [mode, theme] of [['guess', 'light'], ['build', 'dark']] as const) test(`Light it up fits a small phone and can be read by everyone (he, ${mode})`, async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: theme });
  await onboard(page, { locale: 'he' });
  await page.goto('/play/lights');
  const words = LIGHTS_TEXTS.he;
  await expect(page.getByRole('heading', { level: 1, name: he.game.lights.name })).toBeVisible();
  if (mode === 'build') {
    await page.getByRole('radio', { name: words.modes.build }).click();
    // The unit stands behind its number, also inside a Hebrew sentence.
    const [number, unit] = await page.locator('p[role="status"]').evaluate((p) => ['0.6', 'A'].map((x) => { const node = p.firstChild!, at = node.textContent!.indexOf(x), r = document.createRange(); r.setStart(node, at); r.setEnd(node, at + x.length); return r.getBoundingClientRect().left; }));
    expect(unit).toBeGreaterThan(number);
    for (const a of [words.acts.side, words.acts.row, words.acts.switch]) await page.getByRole('button', { name: a, exact: true }).click();
  } else await page.locator('main .grid button').first().click();
  expect(await hasHorizontalOverflow(page)).toBe(false);
  expect(await violations(page)).toEqual([]);
});
