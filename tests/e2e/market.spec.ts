import { expect, hasHorizontalOverflow, onboard, test } from './fixtures';
import { violations } from './axe';
import { PRICE_TEXTS } from '../../src/features/game/priceTexts';
import { LOCALES } from '../../shared/locales';
import { EFFECTS, GOODS, PRICE_ROUNDS, priceRound, type Effect, type Good } from '../../shared/priceGame';
import type { Page } from '@playwright/test';

test('the lesson about the tickets: the price moves with the voice, the line only when minds change, and the game comes next', async ({ page }) => {
  await onboard(page);
  await page.goto('/videos/example-tickets');
  const stage = page.getByTestId('stage'), market = stage.getByTestId('market');
  await stage.waitFor();
  await page.locator('summary').last().click();
  const line = (text: string) => page.locator('details p button').filter({ hasText: text }).first();
  await line('That’s fine for all eight').click();
  await expect(market).toHaveAttribute('data-price', '3');
  await expect(market).toHaveAttribute('data-gap', '4');
  // Beside the question the old price stays, not the answer.
  await line('How many fans want a seat').click();
  await expect(stage.getByTestId('question-picture').getByTestId('market')).toHaveAttribute('data-price', '3');
  await stage.getByRole('button', { name: '4', exact: true }).click();
  await expect(stage.getByText('That was at three coins')).toBeVisible();
  await stage.getByRole('button', { name: '2', exact: true }).click();
  await expect(stage.getByText('two go without')).toBeVisible();

  await line('Four fans, four seats').click();
  await expect(market).toHaveAttribute('data-price', '7');
  await expect(market).toHaveAttribute('data-fits', '');
  await expect(market.locator('[data-was]')).toHaveCount(0);
  await line('This time the faces really moved').click();
  await expect(market.locator('[data-was="buyers"]')).toHaveCount(1);
  await expect(market.locator('[data-was="sellers"]')).toHaveCount(0);
});

/** Which story is on the screen, found by its own words. */
const roundOn = async (page: Page, locale: keyof typeof PRICE_TEXTS): Promise<{ good: Good; effect: Effect }> => {
  const tx = PRICE_TEXTS[locale], said = await page.locator('main h2').first().innerText();
  for (const good of GOODS) for (const effect of EFFECTS) {
    if (effect === 'same') { for (const off of [-1, 0, 1]) for (const up of [true, false]) { const r = priceRound(good, 'same', off, up); if (tx.same[good](r.old, r.next) === said) return { good, effect }; } }
    else if (tx.story[good][effect] === said) return { good, effect };
  }
  throw new Error(said);
};

test('a whole game: say whose minds changed, then find the price that fits', async ({ page }) => {
  const en = PRICE_TEXTS.en;
  await onboard(page);
  await page.goto('/play/price');
  const market = page.getByTestId('market');
  for (let n = 0; n < PRICE_ROUNDS; n++) {
    await expect(page.getByText(en.step(n + 1, PRICE_ROUNDS))).toBeVisible();
    const { effect } = await roundOn(page, 'en');
    if (n === 0) {
      // The wrong side first: a hint, and the answer can be given again.
      await page.locator(`[data-effect=${effect.startsWith('want') ? 'sellMore' : 'wantMore'}]`).click();
      await expect(page.getByText(en.mix.side)).toBeVisible();
    }
    await page.locator(`[data-effect=${effect}]`).click();
    if (effect === 'same') {
      await expect(market.locator('[data-was]')).toHaveCount(0);
      await expect(page.getByText('Both lines stay where they are')).toBeVisible();
    } else {
      await expect(market.locator('[data-was=buyers]')).toHaveCount(1);
      // While the student looks for the price, the numbers beside the picture are gone.
      await expect(market.getByTestId('verdict')).toHaveCount(0);
      const slide = page.getByRole('slider', { name: en.price });
      await expect(slide).toBeFocused();
      const up = effect === 'wantMore' || effect === 'sellLess';
      if (n === 0) {
        await page.getByRole('button', { name: up ? en.lower : en.higher }).click();
        await page.getByRole('button', { name: en.tryIt }).click();
        await expect(page.getByText('Should it cost more or less?')).toBeVisible();
        await page.getByRole('button', { name: up ? en.higher : en.lower }).click();
        await slide.focus();
      }
      for (let k = 0; k < 2; k++) await page.keyboard.press(up ? 'ArrowUp' : 'ArrowDown');
      await page.getByRole('button', { name: en.tryIt }).click();
      await expect(page.getByText('as many are wanted as are for sale')).toBeVisible();
      await expect(market).toHaveAttribute('data-fits', '');
    }
    const on = page.getByRole('button', { name: n + 1 === PRICE_ROUNDS ? en.result : en.next, exact: true });
    await expect(on).toBeFocused();
    await on.click();
  }
  await expect(page.getByRole('heading', { name: en.done(PRICE_ROUNDS - 1, PRICE_ROUNDS) })).toBeFocused();
  await expect(page.getByRole('link', { name: en.lesson })).toHaveAttribute('href', '/videos/example-tickets');
  await page.getByRole('button', { name: en.again }).click();
  await expect(page.getByText(en.step(1, PRICE_ROUNDS))).toBeVisible();
});

test('after three wrong answers the picture shows it, and after three wrong prices it can be shown', async ({ page }) => {
  const en = PRICE_TEXTS.en;
  await onboard(page);
  await page.goto('/play/price');
  const { effect } = await roundOn(page, 'en');
  for (const e of EFFECTS.filter((x) => x !== effect).slice(0, 3)) await page.locator(`[data-effect=${e}]`).click();
  await expect(page.getByText(en.shown)).toBeVisible();
  const slide = page.getByRole('slider', { name: en.price });
  for (const at of ['0', '1', '3']) { await slide.fill(at); await page.getByRole('button', { name: en.tryIt }).click(); }
  await page.getByRole('button', { name: en.show }).click();
  await expect(page.getByTestId('market')).toHaveAttribute('data-fits', '');
  await expect(page.getByRole('button', { name: en.next, exact: true })).toBeFocused();
});

for (const locale of LOCALES) test(`the game fits a small phone and a screen reader can play it (${locale})`, async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await onboard(page, { locale } as never);
  await page.goto('/play/price');
  const { effect } = await roundOn(page, locale);
  expect(await violations(page)).toEqual([]);
  await page.locator(`[data-effect=${effect}]`).click();
  await expect(page.getByRole('slider')).toBeVisible();
  expect(await hasHorizontalOverflow(page)).toBe(false);
  await page.evaluate(() => scrollTo(0, 0));
  expect(await violations(page)).toEqual([]);
  // Nothing readable sticks out of the picture.
  expect(await page.getByTestId('market').evaluate((el) => { const s = el.parentElement!.parentElement!.getBoundingClientRect(); return [...el.querySelectorAll('p')].filter((x) => { const r = x.getBoundingClientRect(); return r.left < s.left || r.right > s.right || r.top < s.top || r.bottom > s.bottom; }).map((x) => x.textContent); })).toEqual([]);
});
