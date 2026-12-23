import { test, expect, cellLecture, type Student } from './fixtures';
import type { BrowserContext, Page } from '@playwright/test';
import { en } from '../../src/i18n/en';

const lecture = `/lectures/${cellLecture.id}`;
/** Visit once with internet, until the app and the lecture are stored on the device. */
const visit = async (page: Page, student: Student) => {
  await student.signIn(page);
  await page.goto(lecture);
  await expect(page.getByText('Ribosomes build proteins from amino acids.')).toBeVisible();
  await expect.poll(() => page.evaluate(async () => Boolean(await (await caches.open('bw-app-1')).match('/index.html'))), { timeout: 20_000 }).toBe(true);
  // The library and the newest lectures are stored without opening them.
  await expect.poll(() => copies(page), { timeout: 20_000 }).toEqual(expect.arrayContaining(['lectures', 'folders', 'study:all', 'reviews', `lecture:${cellLecture.id}`]));
};
const waiting = (page: Page, id: string) => page.evaluate((user) => localStorage.getItem(`bw.outbox.${user}`), id);
/** The browser's own "offline" can let a request through while a page changes, so the server goes down too. */
const offline = async (context: BrowserContext, student: Student, on: boolean) => {
  await student.set({ down: on });
  await context.setOffline(on);
};
const copies = (page: Page) => page.evaluate(() => new Promise<string[]>((resolve) => {
  const open = indexedDB.open('bw-copies', 1);
  open.onupgradeneeded = () => open.result.createObjectStore('copies');
  open.onsuccess = () => { const all = open.result.transaction('copies').objectStore('copies').getAllKeys(); all.onsuccess = () => { open.result.close(); resolve(all.result.map((k) => String(k).split('|')[1])); }; };
}));

test('without internet the app opens, and a lecture opened before can be read', async ({ page, context, student }) => {
  await visit(page, student);
  await offline(context, student, true);
  await page.goto(lecture);
  await expect(page.getByText('Ribosomes build proteins from amino acids.')).toBeVisible();
  await expect(page.getByText(en.errors.offlineBar)).toBeVisible();
  await page.goto('/lectures');
  await expect(page.getByText('The living cell').first()).toBeVisible();

  // A lecture that was never opened here says so, instead of "not found".
  await page.goto('/lectures/bbbbbbbb-0000-4000-8000-000000000002');
  await expect(page.getByRole('alert')).toContainText(en.errors.lectureNotHere);
});

test('without internet a sign-in that ran out still opens the app', async ({ page, context, student }) => {
  await visit(page, student);
  await page.evaluate(() => {
    const key = 'sb-localhost-auth-token';
    localStorage.setItem(key, JSON.stringify({ ...JSON.parse(localStorage.getItem(key)!), expires_at: 1 }));
  });
  await offline(context, student, true);
  await page.goto('/lectures');
  await expect(page.getByText('The living cell').first()).toBeVisible();
  await offline(context, student, false);
});

test('a page never opened before says it needs internet, and opens when there is some', async ({ page, context, student }) => {
  await visit(page, student);
  await offline(context, student, true);
  await page.goto('/solve');
  await expect(page.getByRole('alert')).toContainText(en.errors.pageNotHere);
  await offline(context, student, false);
  await page.getByRole('button', { name: en.common.tryAgain }).click();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('alert')).toHaveCount(0);
});

test('cards reviewed without internet are kept, and saved when the connection is back', async ({ page, context, student }) => {
  await visit(page, student);
  await page.goto('/lectures/review');
  await expect(page.getByRole('button', { name: en.lectures.flip })).toBeVisible();
  await offline(context, student, true);
  for (let i = 0; i < 2; i++) {
    await page.getByRole('button', { name: en.lectures.flip }).click();
    await page.getByRole('button', { name: new RegExp(`^${en.lectures.review.good}`) }).click();
  }
  await expect.poll(() => waiting(page, student.id)).toContain('card_reviews');
  // Closing and opening the app loses nothing.
  await page.goto('/lectures/review');
  await expect(page.getByRole('button', { name: en.lectures.flip })).toBeVisible();
  expect((await student.saved()).tables.card_reviews ?? []).toHaveLength(0);

  await offline(context, student, false);
  await expect.poll(async () => (await student.saved()).tables.card_reviews?.length, { timeout: 15_000 }).toBe(2);
  await expect.poll(() => waiting(page, student.id)).toBeNull();
});

test('an answer from another device that is newer is not overwritten', async ({ page, context, student }) => {
  await visit(page, student);
  const row = (box: number, last: string) => ({ card_key: 'k1', lecture_id: cellLecture.id, box, due_at: last, reviews: box, lapses: 0, last_at: last, first_at: '2026-05-01T10:00:00.000Z' });
  await offline(context, student, true);
  await page.evaluate(([id, mine]) => localStorage.setItem(`bw.outbox.${id}`, JSON.stringify({ rows: { 'card_reviews|k1': { table: 'card_reviews', row: mine, at: 1 } } })), [student.id, row(1, '2026-05-05T10:00:00.000Z')] as const);
  await student.set({ tables: { ...(await student.saved()).tables, card_reviews: [row(4, '2026-05-06T10:00:00.000Z')] } });
  await offline(context, student, false);
  await expect.poll(() => waiting(page, student.id), { timeout: 15_000 }).toBeNull();
  expect((await student.saved()).tables.card_reviews).toEqual([row(4, '2026-05-06T10:00:00.000Z')]);
});

test('a change to a lecture made without internet is shown, kept and sent later', async ({ page, context, student }) => {
  await visit(page, student);
  await page.goto('/lectures');
  await expect(page.getByText('The living cell').first()).toBeVisible();
  await offline(context, student, true);
  await page.getByText('The living cell').first().click({ button: 'right' });
  await page.getByRole('menuitem', { name: en.lectures.library.favorite, exact: true }).click();
  await expect.poll(() => waiting(page, student.id)).toContain('favorite');
  await expect(page.getByRole('alert')).toHaveCount(0);
  await offline(context, student, false);
  await expect.poll(async () => (await student.saved()).tables.lectures[0].favorite, { timeout: 15_000 }).toBe(true);
});

test('signing out removes the copies from the device', async ({ page, student }) => {
  await visit(page, student);
  await page.goto('/settings');
  await page.getByRole('button', { name: en.nav.signOut }).first().click();
  await expect(page).toHaveURL(/signin/);
  expect(await copies(page)).toEqual([]);
  expect(await page.evaluate(() => localStorage.getItem('bw.account'))).toBeNull();
});

test('an update replaces the stored app, and files of the old version go away', async ({ page, student }) => {
  await visit(page, student);
  await page.evaluate(async () => {
    const cache = await caches.open('bw-app-1');
    await cache.put('/index.html', new Response('<!doctype html><title>Old version</title>', { headers: { 'content-type': 'text/html' } }));
    await cache.put('/assets/old-version.js', new Response('old', { headers: { 'content-type': 'text/javascript' } }));
  });
  await page.reload();
  await expect(page).toHaveTitle(/BrainWave/); // the new version right away, not on the next visit
  const stored = () => page.evaluate(async () => {
    const cache = await caches.open('bw-app-1');
    return { page: await (await cache.match('/index.html'))!.text(), old: Boolean(await cache.match('/assets/old-version.js')), files: (await cache.keys()).length };
  });
  await expect.poll(async () => { const s = await stored(); return !s.page.includes('Old version') && !s.old && s.files > 20; }, { timeout: 20_000 }).toBe(true);
});
