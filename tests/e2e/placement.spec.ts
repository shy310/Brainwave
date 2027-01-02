import type { Page } from '@playwright/test';
import { test, expect, onboard } from './fixtures';
import { readFileSync } from 'node:fs';

// Nothing looks as if it was just put there (DESIGN.md, "Placement"): what stands together is equal, both edges are straight, nothing is left alone in a last row.
const student = JSON.parse(readFileSync(new URL('./old-student.json', import.meta.url), 'utf8')) as Record<string, unknown>;
const media = JSON.parse(student['bw.media'] as string) as { id: string; kind: string }[], group = (JSON.parse(student['bw.groups'] as string) as { groups: { id: string }[] }).groups[0].id;
const exam = { id: 'e1', title: 'Biology midterm', date: new Date(Date.now() + 864e5).toISOString().slice(0, 10), folderId: null, lectureIds: [], bestScore: 80, attempts: 1 };
const PAGES = ['/', '/lectures', '/study', '/explore', '/exams', '/exams/e1', '/calendar', '/lectures/schedule', '/words', '/grader', '/essays', '/tutor', '/tutor/math', '/tutor/code', '/learn/topic/sci-h2-t3', '/learn/topic/sci-h2-t3/quiz',
  '/videos', `/videos/${media.find((m) => m.kind === 'video')!.id}`, '/podcasts', `/podcasts/${media.find((m) => m.kind === 'podcast')!.id}`, '/groups', `/groups/${group}`, '/lectures/new', '/search?q=cell', '/settings'];

const open = async (page: Page, locale: string) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/privacy');
  await page.evaluate(([data, l, e]) => {
    for (const [k, v] of Object.entries(data as Record<string, unknown>)) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
    localStorage.setItem('bw.demoProfile', localStorage.getItem('bw.demoProfile')!.replace(/"locale":"\w+"/, `"locale":"${l as string}"`));
    localStorage.setItem('bw.locale', l as string);
    localStorage.setItem('bw.exams', JSON.stringify([e]));
  }, [student, locale, exam] as const);
};
const settled = async (page: Page, path: string) => { await page.goto(path); await expect(page.locator('main h1').first()).toBeVisible(); await page.waitForTimeout(250); };

/** What is not even on this page, in words. */
const uneven = (page: Page) => page.evaluate(() => {
  const main = document.querySelector('main')!, rtl = document.documentElement.dir === 'rtl', phone = innerWidth < 640, out: string[] = [];
  const seen = (e: Element) => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && !e.closest('.sr-only, [hidden], dialog:not([open])'); };
  const say = (e: Element) => (e.textContent || e.getAttribute('aria-label') || e.className.toString()).trim().replace(/\s+/g, ' ').slice(0, 30);
  const rows = (kids: Element[]) => { const all: DOMRect[][] = []; for (const k of kids) { const r = k.getBoundingClientRect(), row = all.find((x) => Math.abs(x[0].top - r.top) < 4); if (row) row.push(r); else all.push([r]); } return all; };
  for (const box of [...main.querySelectorAll('.even')].filter(seen)) {
    const kids = [...box.children].filter(seen), around = box.getBoundingClientRect();
    for (const k of kids) if (k.scrollWidth > k.clientWidth + 1) out.push(`"${say(k)}" is wider than its button`);
    for (const row of rows(kids)) {
      if (Math.max(...row.map((r) => r.height)) - Math.min(...row.map((r) => r.height)) > 1) out.push(`not one height: ${say(box)}`);
      if (!phone) continue;
      if (Math.max(...row.map((r) => r.width)) - Math.min(...row.map((r) => r.width)) > 1) out.push(`not one width: ${say(box)}`);
      if (Math.min(...row.map((r) => r.left)) - around.left > 1 || around.right - Math.max(...row.map((r) => r.right)) > 1) out.push(`a row that does not fill the line: ${say(box)}`);
    }
  }
  // Tiles: every line is full, and the names in a line start at one height.
  for (const box of [...main.querySelectorAll('section > div.grid')].filter((g) => g.querySelector(':scope > a.group'))) {
    const kids = [...box.children].filter(seen), around = box.getBoundingClientRect();
    for (const row of rows(kids)) if (around.right - Math.max(...row.map((r) => r.right)) > 1 || Math.min(...row.map((r) => r.left)) - around.left > 1) out.push(`a tile alone in its line: ${say(box)}`);
    for (const row of rows(kids)) { const tops = kids.filter((k) => Math.abs(k.getBoundingClientRect().top - row[0].top) < 4).map((k) => k.querySelector('span.block')!.getBoundingClientRect().top); if (Math.max(...tops) - Math.min(...tops) > 1) out.push(`names at different heights: ${say(box)}`); }
  }
  // The page's name, and the line under it, start at the same side.
  const words = (e: Element) => { const g = document.createRange(); g.selectNodeContents(e); return g.getBoundingClientRect(); };
  const h1 = main.querySelector('h1')!, next = h1.nextElementSibling;
  if (next?.matches('p') && seen(next)) { const a = words(h1), b = words(next), off = rtl ? a.right - b.right : a.left - b.left; if (Math.abs(off) > 3 && getComputedStyle(next).gridColumnStart !== '1' && getComputedStyle(next).gridColumnEnd !== 'span 2') out.push(`the name and the line under it stand ${Math.round(off)} px apart`); }
  // On a phone the button that does it fills the line, or half of it beside another.
  if (phone) for (const b of [...main.querySelectorAll('button[data-main], [data-main] button')].filter((e) => seen(e) && e.getBoundingClientRect().height >= 44)) { const r = b.getBoundingClientRect(); if (r.width < (innerWidth - 32) * 0.4) out.push(`a small button at the side: ${say(b)}`); }
  if (document.documentElement.scrollWidth > innerWidth + 1) out.push('the page moves sideways');
  return [...new Set(out)];
});

for (const locale of ['en', 'he', 'ar', 'ru']) {
  test(`what stands together is even on every page (${locale})`, async ({ page }) => {
    test.setTimeout(120_000);
    await open(page, locale);
    for (const path of PAGES) { await settled(page, path); expect.soft(await uneven(page), path).toEqual([]); }
  });
}

test('on a computer the tools stand in one column: the way from one to the other moves nothing sideways', async ({ page, isMobile }) => {
  test.skip(isMobile, 'a phone has one width');
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page, 'en');
  const edges: Record<string, string> = {};
  for (const path of ['/exams', '/lectures/schedule', '/words', '/grader', '/essays', '/tutor/math', '/tutor/code', '/groups', '/videos', '/podcasts', '/search']) {
    await settled(page, path);
    edges[path] = await page.evaluate(() => { const r = document.querySelector('main header')!.getBoundingClientRect(); return `${Math.round(r.left)} ${Math.round(r.right)}`; });
  }
  expect(new Set(Object.values(edges)).size, JSON.stringify(edges)).toBe(1);
});

/** Hears every movement that starts from now on. */
const movements = async (page: Page) => {
  await page.evaluate(() => { const w = window as unknown as { moved: string[] }; w.moved = []; document.addEventListener('animationstart', (e) => { if (e.animationName.startsWith('sign-')) w.moved.push(e.animationName); }); });
  return () => page.evaluate(() => [...new Set((window as unknown as { moved: string[] }).moved.splice(0))].sort());
};

test('every sign of the app answers a click once, each with its own movement, and is then as it was', async ({ page, isMobile }) => {
  await onboard(page);
  await page.goto('/settings');
  const moved = await movements(page);
  const bell = page.locator('main button:has(svg[data-icon="Bell"])').first(), sign = bell.locator('svg[data-icon="Bell"]');
  const before = await sign.innerHTML();
  if (!isMobile) { await bell.hover(); await page.waitForTimeout(150); expect(await moved(), 'only pointed at').toEqual([]); }
  await bell.click();
  await expect(sign.locator('[data-cut]')).toHaveCount(2);
  await expect(page.locator('[data-plays]')).toHaveCount(0);
  expect(await moved()).toEqual(['sign-clapper', 'sign-rings']);
  expect((await sign.innerHTML()).replace(' style=""', '')).toBe(before);
  // From the keyboard too.
  await page.locator('main button:has(svg[data-icon="Palette"])').first().focus();
  await page.keyboard.press('Enter');
  await expect.poll(moved).toEqual(['sign-paints']);
});

test('a tool goes on moving on its own page when it was clicked, but not when the page is opened by itself', async ({ page }) => {
  await onboard(page);
  await page.goto('/study');
  const moved = await movements(page);
  await page.locator('main a[href="/grader"]').click();
  await expect(page).toHaveURL(/\/grader$/);
  await expect(page.locator('main header [data-cut]').first()).toBeAttached();
  await expect(page.locator('[data-plays]')).toHaveCount(0);
  expect(await moved()).toEqual(['sign-nod', 'sign-stamp']);
  await page.addInitScript(() => { const w = window as unknown as { moved: string[] }; w.moved = []; document.addEventListener('animationstart', (e) => { if (e.animationName.startsWith('sign-')) w.moved.push(e.animationName); }); });
  await page.reload();
  await expect(page.locator('main h1')).toBeVisible();
  await page.waitForTimeout(400);
  expect(await moved()).toEqual([]);
});

test('with less movement no sign of the app moves', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await onboard(page);
  await page.goto('/study');
  const moved = await movements(page);
  await page.locator('main a[href="/grader"]').click();
  await expect(page).toHaveURL(/\/grader$/);
  await page.waitForTimeout(300);
  await expect(page.locator('[data-plays]')).toHaveCount(0);
  expect(await moved()).toEqual([]);
});
