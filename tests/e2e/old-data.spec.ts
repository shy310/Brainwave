import { readFileSync } from 'node:fs';
import path from 'node:path';
import { expect, hasHorizontalOverflow, test } from './fixtures';

/**
 * A student from the version before the big upgrade: what its own browser tests left behind (made-up names and lectures),
 * one of every shape. Don't change this file to make a test pass: students' saved things look like this.
 */
const OLD = JSON.parse(readFileSync(path.resolve('tests/e2e/old-student.json'), 'utf8')) as Record<string, string>;
const lectures = JSON.parse(OLD['bw.lectures']) as { id: string }[];
const media = JSON.parse(OLD['bw.media']) as { id: string; kind: string; title: string }[];
const exams = JSON.parse(OLD['bw.exams']) as { id: string }[];
const KEPT = ['bw.lectures', 'bw.media', 'bw.exams', 'bw.deadlines', 'bw.classSlots', 'bw.lectureFolders', 'bw.cardReviews', 'bw.mistakes', 'bw.progress', 'bw.groups', 'bw.grader.history'];

test('everything an older version saved opens, and nothing of it is lost', async ({ page }) => {
  test.slow();
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(`${page.url()}: ${e.message}`));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/api/health');
  await page.evaluate((all) => { for (const [k, v] of Object.entries(all)) localStorage.setItem(k, v); }, OLD);

  const paths = ['/', '/lectures', '/lectures/study', '/lectures/review', '/lectures/schedule', '/learn', '/videos', '/podcasts', '/grader', '/practice', '/exams', '/calendar', '/play', '/groups', '/settings',
    ...lectures.map((l) => `/lectures/${l.id}`), ...media.map((m) => `/${m.kind}s/${m.id}`), ...exams.map((e) => `/exams/${e.id}`)];
  for (const to of paths) {
    await page.goto(to);
    await expect(page.locator('h1').first(), to).toBeVisible();
    expect(await page.locator('[data-route-error]').count(), to).toBe(0);
    if (/^\/lectures\/[^/]+$/.test(to)) for (const view of await page.locator('main input[type=radio]').all()) await view.check({ force: true });
    await expect(page.locator('main'), to).not.toContainText(/undefined|NaN|\[object Object\]/);
    expect(await hasHorizontalOverflow(page), to).toBe(false);
  }
  expect(errors).toEqual([]);

  // Lists may have grown by a field, but every id and title is still there.
  const now = await page.evaluate(() => ({ ...localStorage }) as Record<string, string>);
  const words = (json: string) => [...json.matchAll(/"(?:id|key|title|name|front|back|question|prompt)":"((?:[^"\\]|\\.)*)"/g)].map((m) => m[1]);
  for (const k of KEPT) for (const w of words(OLD[k])) expect(words(now[k]), `${k}: ${w}`).toContain(w);
});

test('an old video lesson and an old podcast still play', async ({ page }) => {
  await page.goto('/api/health');
  await page.evaluate((all) => { for (const [k, v] of Object.entries(all)) localStorage.setItem(k, v); }, OLD);
  for (const m of media) {
    await page.goto(`/${m.kind}s/${m.id}`);
    await expect(page.getByRole('heading', { name: m.title }).first()).toBeVisible();
    await page.getByRole('button', { name: /^Play/ }).first().click();
    await expect(page.getByRole('button', { name: /^Pause/ }).first()).toBeVisible();
  }
});
