import { expect, test } from '@playwright/test';

/** The designs to choose from (docs/redesign). Goes away together with src/design. */
const start = async (page: import('@playwright/test').Page, path: string, locale = 'en') => {
  await page.addInitScript((l) => { localStorage.setItem('bw.locale', l); }, locale);
  await page.goto(path);
};

for (const locale of ['en', 'he']) {
  test(`every design opens without an account and fits the screen (${locale})`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    for (const n of [1, 2, 3, 4]) {
      for (const p of ['home', 'lecture', 'games']) {
        await start(page, `/design/${n}/${p}`, locale);
        await expect(page.locator(`.d${n} main`)).toBeVisible();
        await expect(page.locator('.design')).toHaveAttribute('dir', locale === 'he' ? 'rtl' : 'ltr');
        const { wide, words } = await page.evaluate(() => ({ wide: document.documentElement.scrollWidth - innerWidth, words: document.body.innerText.length }));
        expect(wide, `${n}/${p} is wider than the screen`).toBeLessThanOrEqual(0);
        expect(words).toBeGreaterThan(100);
        expect(await page.locator(`.d${n} :is(svg[viewBox^="330"], .who-wave)`).count(), 'Wave at most once').toBeLessThanOrEqual(1);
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

test('design 4: Wave sits on the cards and answers every answer; the number and the week follow', async ({ page }) => {
  await start(page, '/design/4/home');
  const wave = page.locator('.who-wave'), turn = page.getByRole('button', { name: 'Turn the card' }), number = page.locator('.sky h1 strong');
  await expect(number).toHaveText('7');
  await turn.press('Enter');
  await expect(page.locator('.flash').first()).toHaveClass(/turned/);
  await page.getByRole('button', { name: 'Not yet' }).click();
  await expect(wave).toHaveClass(/is-near/);
  await expect(page.getByText('This one comes back sooner.')).toBeVisible();
  await expect(number).toHaveText('6');
  for (let i = 0; i < 6; i++) { await turn.click(); await page.getByRole('button', { name: 'I knew it' }).click(); }
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('All seven are back in your head');
  await expect(wave).toHaveCount(1);
  await expect(wave).toHaveClass(/is-cheer/);
  await expect(page.locator('.days .now b')).toHaveText('13 minutes');
  await expect(page.locator('.days .now .spark')).toBeVisible();
});

test('design 4: a card can be thrown, and a small push brings it back', async ({ page }) => {
  await start(page, '/design/4/home');
  const card = page.locator('.flash:not([disabled])');
  await card.click();
  await expect(card).toHaveClass(/turned/);
  const box = (await card.boundingBox())!, x = box.x + box.width / 2, y = box.y + box.height * 0.8;
  await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + 30, y, { steps: 6 }); await page.waitForTimeout(150); await page.mouse.move(x + 31, y); await page.waitForTimeout(150); await page.mouse.move(x + 32, y); await page.mouse.up();
  await expect(card).toHaveClass(/turned/);
  await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + 170, y, { steps: 8 }); await page.mouse.up();
  await expect(page.locator('.sky h1 strong')).toHaveText('6');
});

test('design 4: Wave listens while recording, and is still only once on the screen', async ({ page }) => {
  await start(page, '/design/4/home');
  await page.getByRole('button', { name: 'Record a lecture' }).click();
  await expect(page.getByRole('dialog', { name: 'Wave is listening' })).toBeVisible();
  await expect(page.locator('.who-wave')).toHaveCount(1);
  await expect(page.locator('.who-wave')).toHaveClass(/is-listen/);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator('.pile .who-wave')).toBeVisible();
});

test('design 4: a wrong answer gets a hint, a right one its reason, and the spark lands at the end', async ({ page }) => {
  await start(page, '/design/4/lecture');
  const quiz = page.locator('.recall'), options = quiz.locator('li button');
  await expect(quiz.locator('.who-wave')).toHaveClass(/is-think/);
  await options.nth(1).click();
  await expect(quiz.locator('.who-wave')).toHaveClass(/is-near/);
  await expect(quiz.getByText('Here’s a thought:')).toBeVisible();
  for (let q = 0; q < 4; q++) {
    for (let i = 0; i < 4 && !(await quiz.locator('.yes').count()); i++) { const o = options.nth(i); if (await o.isEnabled()) await o.click(); }
    await quiz.locator('.reply .drop').click();
  }
  await expect(quiz.getByRole('heading', { name: 'That’s the whole lecture' })).toBeVisible();
  await expect(page.locator('h1 .spark')).toHaveCount(1);
});

test('design 4 stands still for people who prefer less movement', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const p of ['home', 'lecture', 'games']) {
    await start(page, `/design/4/${p}`);
    await expect(page.locator('.d4 main')).toBeVisible();
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length), p).toBe(0);
  }
});
