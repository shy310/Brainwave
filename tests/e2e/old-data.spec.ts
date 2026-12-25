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

test('names without a space, like those of files, never push a narrow page sideways', async ({ page }) => {
  test.slow();
  const LONG = 'Thermodynamics_and_Statistical_Mechanics_Lecture_Number_Seventeen_final_v2.m4a';
  const NAMES = new Set(['title', 'name', 'topic', 'label', 'question', 'front', 'term', 'course']);
  const rename = (x: unknown): unknown => Array.isArray(x) ? x.map(rename) : x && typeof x === 'object'
    ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, NAMES.has(k) && typeof v === 'string' && v ? LONG : rename(v)])) : x;
  const all = Object.fromEntries(Object.entries(OLD).map(([k, v]) => { try { return [k, KEPT.includes(k) ? JSON.stringify(rename(JSON.parse(v))) : v]; } catch { return [k, v]; } }));
  await page.setViewportSize({ width: 320, height: 700 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/api/health');
  await page.evaluate((s) => { for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v); }, all);
  for (const to of ['/', '/lectures', '/lectures/study', '/lectures/review', '/videos', '/podcasts', '/grader', '/exams', '/calendar', '/groups', '/search?q=Thermodynamics',
    ...lectures.slice(0, 6).map((l) => `/lectures/${l.id}`), ...['map', 'cheatsheet', 'recall', 'print'].map((v) => `/lectures/${lectures[0].id}/${v}`),
    ...media.slice(0, 4).map((m) => `/${m.kind}s/${m.id}`), ...exams.slice(0, 3).map((e) => `/exams/${e.id}`)]) {
    await page.goto(to);
    await expect(page.locator('h1').first(), to).toBeVisible();
    if (/[?]q=/.test(to)) await expect(page.locator('main li').filter({ hasText: LONG }).first()).toBeVisible();
    expect(await hasHorizontalOverflow(page), to).toBe(false);
  }
});
