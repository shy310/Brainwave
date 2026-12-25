import { expect, test } from '@playwright/test';

/** The three designs to choose from (docs/redesign). Goes away together with src/design. */
const start = async (page: import('@playwright/test').Page, path: string, locale = 'en') => {
  await page.addInitScript((l) => { localStorage.setItem('bw.locale', l); }, locale);
  await page.goto(path);
};

for (const locale of ['en', 'he']) {
  test(`every design opens without an account and fits the screen (${locale})`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    for (const n of [1, 2, 3]) {
      for (const p of ['home', 'lecture', 'games']) {
        await start(page, `/design/${n}/${p}`, locale);
        await expect(page.locator(`.d${n} main`)).toBeVisible();
        await expect(page.locator('.design')).toHaveAttribute('dir', locale === 'he' ? 'rtl' : 'ltr');
        const { wide, words } = await page.evaluate(() => ({ wide: document.documentElement.scrollWidth - innerWidth, words: document.body.innerText.length }));
        expect(wide, `${n}/${p} is wider than the screen`).toBeLessThanOrEqual(0);
        expect(words).toBeGreaterThan(100);
        expect(await page.locator(`.d${n} svg[viewBox^="330"]`).count(), 'Wave at most once').toBeLessThanOrEqual(1);
      }
    }
    expect(errors).toEqual([]);
  });
}

test('the button switches between the designs and stays on the same page', async ({ page }) => {
  await start(page, '/design/1/games');
  const bar = page.getByRole('navigation', { name: 'Switch design' });
  await bar.getByRole('link', { name: '2' }).click();
  await expect(page).toHaveURL(/\/design\/2\/games$/);
  await expect(page.locator('.d2 h1')).toHaveText('Games');
  await bar.getByRole('link', { name: 'Lecture' }).click();
  await expect(page.locator('.d2 h1')).toHaveText('Why we forget, and what helps');
  await bar.getByRole('button', { name: 'עב' }).click();
  await expect(page.locator('.d2 h1')).toHaveText('למה אנחנו שוכחים, ומה עוזר לזכור');
});

test('design 3: a card turns, a small push brings it back, a throw takes it off, and Wave comes at the end', async ({ page }) => {
  await start(page, '/design/3/home');
  const card = page.locator('.card:not([disabled])');
  await card.click();
  await expect(card).toHaveClass(/turned/);
  const box = (await card.boundingBox())!, x = box.x + box.width / 2, y = box.y + box.height / 2;
  await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + 30, y, { steps: 6 }); await page.waitForTimeout(150); await page.mouse.move(x + 31, y); await page.waitForTimeout(150); await page.mouse.move(x + 32, y); await page.mouse.up();
  await expect(page.getByText('1 of 7')).toBeVisible();
  await expect(card).toHaveClass(/turned/);
  await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + 220, y, { steps: 8 }); await page.mouse.up();
  await expect(page.getByText('2 of 7')).toBeVisible();
  for (let i = 2; i <= 7; i++) await page.getByRole('button', { name: 'I knew it' }).press('Enter');
  await expect(page.getByRole('heading', { name: 'That’s all seven.' })).toBeVisible();
});

test('design 3: the bars follow the chosen time', async ({ page }) => {
  await start(page, '/design/3/lecture');
  await page.getByRole('button', { name: 'After a week' }).click();
  await expect(page.locator('.cols b')).toHaveText(['40%', '61%']);
});
