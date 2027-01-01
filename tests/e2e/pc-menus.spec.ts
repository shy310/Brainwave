import { test, expect, onboard } from './fixtures';
import { en } from '../../src/i18n/en';
import { he } from '../../src/i18n/he';

const LECTURE = { id: 'w', title: 'Planets', source: 'record', language: 'auto', status: 'ready', duration_sec: 60, folder_id: null, segments: [{ start: 0, text: 'x' }], slides_text: null, notes: null, flashcards: { cards: [{ front: 'Biggest?', back: 'Jupiter' }] }, quiz: null, created_at: '2026-11-03T10:00:00.000Z', updated_at: '' };
test.skip(({ isMobile }) => isMobile, 'the menu at the side is for computers');

// What is left of the screen of common laptops and PCs under the bars of the browser.
for (const [locale, t] of [['en', en], ['he', he]] as const) {
  test(`what opens from the menu stands whole at its own button (${locale})`, async ({ page }) => {
    test.setTimeout(120_000);
    await onboard(page, { locale });
    await page.evaluate((l) => localStorage.setItem('bw.lectures', JSON.stringify([l])), LECTURE);
    for (const [width, height] of [[1280, 590], [1366, 650], [1920, 950]]) {
      await page.setViewportSize({ width, height });
      // The wide menu, and the narrow one of a lecture.
      for (const path of ['/', '/lectures/w']) {
        await page.goto(path);
        for (const [name, role] of [[t.onboarding.language, 'menu'], [t.nav.account, 'menu'], [t.focus.title, 'dialog']] as const) {
          const where = `${name} on ${path} at ${width}x${height}`;
          const button = page.getByRole('banner').getByRole('button', { name });
          await button.click();
          const pop = page.getByRole(role);
          await expect(pop, where).toBeVisible();
          // It has grown to its full size.
          await pop.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
          const b = (await button.boundingBox())!, p = (await pop.boundingBox())!;
          expect(p.x, where).toBeGreaterThanOrEqual(0); expect(p.y, where).toBeGreaterThanOrEqual(0);
          expect(p.x + p.width, where).toBeLessThanOrEqual(width); expect(p.y + p.height, where).toBeLessThanOrEqual(height);
          const apart = Math.max(b.x - p.x - p.width, p.x - b.x - b.width, b.y - p.y - p.height, p.y - b.y - b.height);
          expect(apart, where).toBeGreaterThanOrEqual(0); expect(apart, where).toBeLessThanOrEqual(12);
          expect(p.width, where).toBeLessThanOrEqual(330);
          // Nothing lies over it and nothing cuts it off: what one sees at each key is that key.
          const hidden = await pop.evaluate((el) => [...el.querySelectorAll<HTMLElement>('button, a, input')].filter((x) => x.offsetParent).filter((x) => {
            const r = x.getBoundingClientRect(), top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
            return !top || !(x.contains(top) || top.contains(x));
          }).map((x) => x.textContent));
          expect(hidden, where).toEqual([]);
          await page.keyboard.press('Escape');
          await expect(pop, where).toHaveCount(0);
          await expect(button, where).toBeFocused();
        }
      }
    }
  });
}

test('with the keyboard: the arrows move in the menu, and Tab goes on from its button', async ({ page }) => {
  await onboard(page);
  const account = page.getByRole('banner').getByRole('button', { name: en.nav.account });
  await account.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('menuitem', { name: en.nav.settings })).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('menuitem', { name: en.nav.signOut })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('menu')).toHaveCount(0);
  // Out of the menu at the side and into the page, not back to its start.
  expect(await page.evaluate(() => Boolean(document.activeElement?.closest('main')))).toBe(true);
});

test('the mark in the menu slides to the place that was clicked', async ({ page }) => {
  await onboard(page);
  const nav = page.getByRole('navigation', { name: en.nav.main }), mark = nav.locator('.nav-mark');
  const onPlace = async (name: string) => {
    const link = nav.getByRole('link', { name });
    await expect(link).toHaveAttribute('aria-current', 'page');
    await expect.poll(async () => { const a = (await mark.boundingBox())!, b = (await link.boundingBox())!; return Math.round(Math.abs(a.x - b.x) + Math.abs(a.y - b.y) + Math.abs(a.width - b.width)); }).toBe(0);
  };
  await onPlace(en.nav.home);
  await page.evaluate(() => { const w = window as unknown as { moved: string[] }; w.moved = []; for (const kind of ['transitionrun', 'animationstart']) document.addEventListener(kind, (e) => w.moved.push((e as AnimationEvent).animationName ?? (e.target as HTMLElement).className)); });
  await nav.getByRole('link', { name: en.nav.study }).click();
  await onPlace(en.nav.study);
  const moved = await page.evaluate(() => (window as unknown as { moved: string[] }).moved.join(' '));
  expect(moved).toContain('nav-mark');
  expect(moved).toContain('nav-jump');
  // A page that is none of the five places has no mark.
  await page.goto('/settings');
  await expect(mark).toHaveCSS('opacity', '0');
});

test('with less movement nothing slides or jumps', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await onboard(page);
  const nav = page.getByRole('navigation', { name: en.nav.main });
  await nav.getByRole('link', { name: en.nav.study }).click();
  await expect(nav.getByRole('link', { name: en.nav.study })).toHaveAttribute('aria-current', 'page');
  expect(await nav.evaluate((el) => el.getAnimations({ subtree: true }).filter((a) => a.playState === 'running' && !/color/.test((a as CSSTransition).transitionProperty ?? '')).length)).toBe(0);
});
