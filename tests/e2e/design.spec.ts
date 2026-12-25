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
    for (const n of [1, 2, 3, 5]) {
      const mine = n === 5 ? '.five' : `.d${n}`;
      for (const p of n === 5 ? ['home', 'lecture', 'quiz', 'wave'] : ['home', 'lecture', 'games']) {
        await start(page, `/design/${n}/${p}`, locale);
        await expect(page.locator(`${mine} main`)).toBeVisible();
        await expect(page.locator('.design')).toHaveAttribute('dir', locale === 'he' ? 'rtl' : 'ltr');
        const { wide, words } = await page.evaluate(() => ({ wide: document.documentElement.scrollWidth - innerWidth, words: document.body.innerText.length }));
        expect(wide, `${n}/${p} is wider than the screen`).toBeLessThanOrEqual(0);
        expect(words).toBeGreaterThan(100);
        expect(await page.locator(`${mine} :is(svg[viewBox^="330"], .wave-self)`).count(), 'Wave at most once').toBeLessThanOrEqual(1);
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

test.describe('design 5', () => {
  type Page = import('@playwright/test').Page;
  const wave = (page: Page) => page.locator('.wave-self');
  /** Which words of the page Wave's body lies on, right now. */
  const covered = (page: Page) => page.evaluate(() => {
    const body = document.querySelector('.wave-self [data-p=body]')?.getBoundingClientRect(); if (!body?.width) return ['no Wave'];
    const cut = Number(document.querySelector('.wave-self [data-p=edge]')!.getBoundingClientRect().bottom), box = { l: body.left + 8, r: body.right - 8, t: body.top + 14, b: Math.min(body.bottom, cut) - 4 }, hit: string[] = [];
    const walk = document.createTreeWalker(document.querySelector('.five main')!, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) { const range = document.createRange(); range.selectNodeContents(walk.currentNode); for (const r of range.getClientRects()) if (r.width > 1 && r.height > 1 && r.left < box.r && r.right > box.l && r.top < box.b && r.bottom > box.t) hit.push(walk.currentNode.textContent!); }
    return hit;
  });

  test('home shows adding, today and the material at once on a laptop, and the first two on a phone', async ({ page }) => {
    const ends = () => page.evaluate(() => ['.add', '.today', '.mine .group:last-child'].map((q) => document.querySelector(q)!.getBoundingClientRect().bottom));
    await page.setViewportSize({ width: 1440, height: 900 }); await start(page, '/design/5/home');
    await expect(page.locator('.five h1')).toBeVisible(); expect(Math.max(...await ends())).toBeLessThanOrEqual(900);
    await page.setViewportSize({ width: 390, height: 844 }); const [add, today] = await ends(); expect(add).toBeLessThan(400); expect(today).toBeLessThanOrEqual(844);
    // One tap and the student is studying.
    await page.getByRole('button', { name: 'Show the answer' }).click(); await expect(page.getByRole('button', { name: 'I knew it' })).toBeFocused();
    await page.getByRole('button', { name: 'I knew it' }).click(); await expect(page.getByRole('heading', { name: 'Today' })).toContainText('6');
  });

  test('Wave catches a file, works on it and puts the notes in their place; without him it goes on too', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 }); await start(page, '/design/5/home'); await expect(wave(page)).toBeVisible();
    await page.getByRole('button', { name: 'Upload a file' }).click(); await expect(page.locator('.wave-item')).toBeVisible();
    await expect(page.locator('.making')).toContainText('Making notes from'); await expect(page.locator('.making')).toContainText('Your notes are ready', { timeout: 20_000 });
    await expect(page.locator('li.new.put')).toContainText('Cell division', { timeout: 12_000 });
    await page.getByRole('radio', { name: 'Off' }).first().check(); await expect(wave(page)).toHaveCount(0); await page.reload();
    await page.getByRole('button', { name: 'Upload a file' }).click(); await expect(page.locator('li.new.put')).toBeVisible({ timeout: 20_000 }); await expect(wave(page)).toHaveCount(0);
  });

  test('a file is never lost, however early it comes and whatever else happens', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    for (const wait of [0, 120, 400]) { await start(page, '/design/5/home'); await expect(wave(page)).toHaveCount(1); await page.waitForTimeout(wait); await page.getByRole('button', { name: 'Upload a file' }).click(); await expect(page.locator('.making')).toBeVisible({ timeout: 4_500 }); }
    // Turned off while the file is still in the air.
    await start(page, '/design/5/home'); await expect(wave(page)).toBeVisible(); await page.getByRole('button', { name: 'Upload a file' }).click(); await page.waitForTimeout(300);
    await page.getByRole('radio', { name: 'Off' }).first().check(); await expect(page.locator('.making')).toBeVisible({ timeout: 500 });
  });

  test('a wrong answer is explained and comes back at the end, a hint waits to be asked for', async ({ page }) => {
    await page.clock.install(); await page.addInitScript(() => localStorage.setItem('bw.wave', 'off')); await start(page, '/design/5/quiz');
    await page.clock.runFor(19_000); await page.getByRole('button', { name: 'Show it' }).click(); await expect(page.locator('.slip')).toContainText('Hint:');
    const pick = async (i: number) => { await page.locator('.options button').nth(i).click(); await page.clock.runFor(200); };
    await pick(2); await expect(page.locator('.verdict')).toContainText('Not quite'); await expect(page.locator('.options .yes')).toHaveCount(1); await expect(page.locator('.options .no')).toHaveCount(1);
    for (const i of [1, 2, 3, 0]) { await page.getByRole('button', { name: 'Next question' }).click(); await page.clock.runFor(200); await pick(i); await expect(page.locator('.verdict')).toContainText('Right'); }
    await page.getByRole('button', { name: 'See how it went' }).click(); await expect(page.locator('.result h1')).toHaveText('3 of 4 at the first try.');
  });

  for (const size of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    test(`Wave stands on no words and takes no clicks (${size.width})`, async ({ page }) => {
      await page.setViewportSize(size); await start(page, '/design/5/home'); await expect(wave(page)).toBeVisible(); await page.waitForTimeout(2500);
      expect(await covered(page)).toEqual([]);
      expect(await page.evaluate(() => { const r = document.querySelector('.wave-self [data-p=body]')!.getBoundingClientRect(); return !!document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest('.wave-layer'); })).toBe(false);
      await start(page, '/design/5/quiz'); await expect(wave(page)).toBeVisible(); await page.waitForTimeout(1200); expect(await covered(page)).toEqual([]);
      await page.locator('.options button').nth(2).click(); await page.waitForTimeout(4200); expect(await covered(page)).toEqual([]);
      // He leaves when there is something to read.
      await start(page, '/design/5/lecture'); await page.waitForTimeout(1200); await expect(wave(page)).toBeHidden();
    });
  }

  test('every moment and feeling plays, also right after another one, and there is one Wave, without a mouth or arms', async ({ page }) => {
    const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.setViewportSize({ width: 1440, height: 900 }); await start(page, '/design/5/wave'); await expect(wave(page)).toBeVisible();
    const buttons = page.locator('.panel li button'); expect(await buttons.count()).toBeGreaterThan(30);
    for (let i = 0; i < await buttons.count(); i++) { await buttons.nth(i).click(); await page.waitForTimeout(i % 3 ? 380 : 90); }
    await expect(wave(page)).toHaveCount(1); await expect(page.locator('.wave-self :is([data-p=mouth], [data-p=rL], [data-p=lL])')).toHaveCount(0);
    expect(await page.evaluate(() => [...document.querySelectorAll('.wave-self path')].some((p) => /NaN|undefined/.test(p.getAttribute('d') ?? '')))).toBe(false); expect(errors).toEqual([]);
  });

  test('for people who prefer less movement he changes his pose and stays where he is', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' }); await page.setViewportSize({ width: 1440, height: 900 }); await start(page, '/design/5/quiz'); await expect(wave(page)).toBeVisible(); await page.waitForTimeout(900);
    await page.locator('.options button').first().click(); const tops: number[] = []; for (let i = 0; i < 14; i++) { tops.push(await page.evaluate(() => new DOMMatrix(getComputedStyle(document.querySelector('.wave-self')!).transform).m42)); await page.waitForTimeout(60); }
    expect(new Set(tops.map((t) => Math.round(t / 40))).size).toBeLessThanOrEqual(2); await expect(page.locator('.wave-drops circle[r]:not([r="0"])')).toHaveCount(0);
  });
});
