import type { Page } from '@playwright/test';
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
  // A page that is none of the five places has no mark.
  await page.goto('/settings');
  await expect(mark).toHaveCSS('opacity', '0');
});

/** Every sign of the menu, how it is pressed, and the movements that belong to it alone. */
const signs = (page: Page) => {
  const bar = page.getByRole('banner'), nav = page.getByRole('navigation', { name: en.nav.main }), place = (name: string) => nav.getByRole('link', { name });
  const theme = bar.getByRole('switch');
  return [
    ['home', place(en.nav.home), ['sign-door', 'sign-house']], ['lectures', place(en.nav.lectures), ['sign-leans', 'sign-stands']], ['study', place(en.nav.study), ['sign-bar', 'sign-plate']],
    ['tutor', place(en.nav.ask), ['sign-bubble', 'sign-dot']], ['explore', place(en.nav.explore), ['sign-needle']],
    ['drop', bar.getByRole('link', { name: en.nav.home }).first(), ['sign-drop']], ['search', bar.getByRole('link', { name: en.nav.find }), ['sign-search']],
    ['theme', theme, ['sign-core', 'sign-rays']], ['theme back', theme, ['sign-moon', 'sign-star']],
    ['language', bar.getByRole('button', { name: en.onboarding.language }), ['sign-talk']], ['focus', bar.getByRole('button', { name: en.focus.title }), ['sign-button', 'sign-hand']],
    ['new', nav.getByRole('button', { name: en.shell.create }), ['sign-new']],
  ] as const;
};
/** Notes each movement of a sign that starts, and gives what started since the last time it was asked. */
const watchSigns = async (page: Page) => {
  await page.evaluate(() => { const w = window as unknown as { signs: string[] }; w.signs = []; document.addEventListener('animationstart', (e) => { if (e.animationName.startsWith('sign-')) w.signs.push(e.animationName); }); });
  return () => page.evaluate(() => [...new Set((window as unknown as { signs: string[] }).signs.splice(0))].sort());
};

test('every sign of the menu has its own movement, once per click, and never under the pointer', async ({ page }) => {
  await onboard(page);
  const started = await watchSigns(page);
  for (const [name, key, moves] of signs(page)) {
    await page.mouse.move(700, 300); await key.hover(); await page.waitForTimeout(120);
    expect(await started(), `${name}, only pointed at`).toEqual([]);
    await key.click();
    await expect.poll(() => page.evaluate(() => (window as unknown as { signs: string[] }).signs.length), { message: name }).toBeGreaterThan(0);
    // Until it is over: then the sign is as it was, and nothing goes on moving.
    await expect(page.locator('[data-plays]'), name).toHaveCount(0);
    expect(await started(), name).toEqual([...moves]);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
  }
});

test('on a phone a tap right on a sign opens its place and plays its movement', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' });
  const page = await context.newPage();
  await onboard(page);
  const started = await watchSigns(page), nav = page.getByRole('navigation', { name: en.nav.main });
  for (const [sign, key, path, move] of [
    ['lectures', nav.getByRole('link', { name: en.nav.lectures }), /\/lectures$/, 'sign-leans'], ['study', nav.getByRole('link', { name: en.nav.study }), /\/study$/, 'sign-bar'],
    ['explore', nav.getByRole('link', { name: en.nav.explore }), /\/explore$/, 'sign-needle'], ['tutor', page.getByRole('banner').getByRole('link', { name: en.nav.ask }), /\/tutor$/, 'sign-bubble'],
    ['search', page.getByRole('banner').getByRole('link', { name: en.nav.find }), /\/search$/, 'sign-search'], ['home', nav.getByRole('link', { name: en.nav.home }), /\/$/, 'sign-door'],
  ] as const) {
    await key.locator('svg').tap();
    await expect(page, sign).toHaveURL(path);
    await expect(page.locator('[data-plays]'), sign).toHaveCount(0);
    expect(await started(), sign).toContain(move);
  }
  await context.close();
});

test('with less movement no sign moves', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await onboard(page);
  const started = await watchSigns(page);
  for (const [name, key] of signs(page)) {
    await key.click(); await page.waitForTimeout(150);
    expect(await started(), name).toEqual([]);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
  }
});

test('with less movement nothing slides or jumps', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await onboard(page);
  const nav = page.getByRole('navigation', { name: en.nav.main });
  await nav.getByRole('link', { name: en.nav.study }).click();
  await expect(nav.getByRole('link', { name: en.nav.study })).toHaveAttribute('aria-current', 'page');
  // "Less movement" makes every change take 0.01 ms (src/styles.css): only what takes longer can be seen to move.
  expect(await nav.evaluate((el) => el.getAnimations({ subtree: true }).filter((a) => a.playState === 'running' && Number(a.effect!.getTiming().duration) > 1 && !/color/.test((a as CSSTransition).transitionProperty ?? '')).length)).toBe(0);
});
