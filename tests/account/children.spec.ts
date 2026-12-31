// Children under 13: the date of birth, waiting for a parent, the parent's page, and what a child's account leaves out.
import type { Page } from '@playwright/test';
import { test, expect, maya, type Student } from './fixtures';
import { violations } from '../e2e/axe';
import { AGE_TEXTS } from '../../src/features/auth/ageTexts';
import { PARENT_TEXTS } from '../../src/features/parent/parentTexts';
import { PRIVACY } from '../../src/features/settings/privacyText';
import { en } from '../../src/i18n/en';
import { LOCALES, type Locale } from '../../shared/locales';

const tx = AGE_TEXTS.en, t = en, px = PARENT_TEXTS.en;
const GROWN = { asked: true, child: false, open: true }, NEW = { asked: false, child: false, open: true };
const UNTIL = '2027-01-01T10:00:00.000Z';
const WAITS = { asked: true, child: true, open: false, parent: 'mum@example.com', until: UNTIL, mailed: true };
const CHILD = { asked: true, child: true, open: true };
const YEAR = new Date().getUTCFullYear();

const born = async (page: Page, year: number, locale: Locale = 'en') => {
  const a = AGE_TEXTS[locale];
  await page.getByLabel(a.day, { exact: true }).fill('1');
  await page.getByLabel(a.month, { exact: true }).selectOption('1');
  await page.getByLabel(a.year, { exact: true }).fill(String(year));
};
const speak = (page: Page, locale: Locale) => page.addInitScript((l) => localStorage.setItem('bw.locale', l), locale);
const asked = async (student: Student, path: string) => (await student.saved()).writes.filter((w) => w.path === path).map((w) => w.body);
const fits = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

test.describe('a new account', () => {
  const start = async (page: Page) => { await page.goto('/signin#start'); await expect(page.getByText(tx.born)).toBeVisible(); };

  test('asks everybody for the date of birth first, without saying what it changes', async ({ page, request }) => {
    await start(page);
    await expect(page.locator('#start')).not.toContainText(/13|parent/i);
    await expect(page.getByLabel(t.auth.email, { exact: true })).toHaveCount(0);
    await expect(page.getByRole('button', { name: t.auth.google })).toHaveCount(0);
    await page.getByRole('button', { name: t.common.continue }).click();
    await expect(page.getByText(tx.check)).toBeVisible();
    await born(page, 1990);
    await expect(page.getByText(tx.age(YEAR - 1990))).toBeVisible();
    await page.getByRole('button', { name: t.common.continue }).click();
    await expect(page.getByLabel(tx.parentEmail)).toHaveCount(0);
    let toParent = 0;
    page.on('request', (r) => { if (r.url().includes('/api/account/')) toParent++; });
    const email = `${crypto.randomUUID()}@example.com`;
    await page.getByLabel(t.auth.email, { exact: true }).fill(email);
    await page.getByLabel(t.auth.password).fill('longenough');
    await page.locator('form').getByRole('button', { name: t.auth.signUp, exact: true }).click();
    await expect(page.getByText(t.auth.checkEmail)).toBeVisible();
    await expect(page.getByText(tx.asked)).toHaveCount(0);
    expect(toParent).toBe(0);
    // Only that they are 13 or older leaves the device.
    const { writes } = await (await request.get(`/__test/${email}`)).json() as { writes: { body: unknown }[] };
    expect(writes[0].body).toEqual({ grown: true });
  });

  test('a child gives a parent’s address, and can’t go back to be older', async ({ page, request }) => {
    await start(page);
    await born(page, YEAR - 10);
    await page.getByRole('button', { name: t.common.continue }).click();
    await expect(page.getByText(tx.parentBody)).toBeVisible();
    await page.reload();
    await expect(page.getByLabel(tx.parentEmail)).toBeVisible();
    await expect(page.getByText(tx.born)).toHaveCount(0);
    const email = `${crypto.randomUUID()}@example.com`, make = page.locator('form').getByRole('button', { name: t.auth.signUp, exact: true });
    await page.getByLabel(t.auth.email, { exact: true }).fill(email);
    await page.getByLabel(t.auth.password).fill('longenough');
    await make.click();
    await expect(page.getByText(tx.parentCheck)).toBeVisible();
    await page.getByLabel(tx.parentEmail).fill(email.toUpperCase());
    await make.click();
    await expect(page.getByText(tx.own)).toBeVisible();
    await page.getByLabel(tx.parentEmail).fill('Mum@example.com');
    const mail = page.waitForRequest('**/api/account/ask-parent');
    await make.click();
    await expect(page.getByText(t.auth.checkEmail)).toBeVisible();
    // The parent is written to right away; only the new account's id goes along.
    expect((await mail).postDataJSON()).toEqual({ user: expect.stringMatching(/^[0-9a-f-]{36}$/), locale: 'en' });
    await expect(page.getByText(tx.asked)).toBeVisible();
    const { writes } = await (await request.get(`/__test/${email}`)).json() as { writes: { body: unknown }[] };
    expect(writes.map((w) => w.body)).toEqual([{ turns_13_on: `${YEAR + 3}-01-01`, parent_email: 'mum@example.com' }]);
  });
});

test.describe('before the app opens', () => {
  test('an account from before is asked once, and then goes on where it was', async ({ page, student }) => {
    await student.set({ age: NEW, api: { 'account/age': { body: { age: GROWN, mailed: false, slow: false } } } });
    await student.signIn(page);
    await page.goto('/lectures');
    await expect(page.getByRole('heading', { name: tx.title })).toBeVisible();
    await born(page, 1990);
    await page.getByRole('button', { name: t.common.continue }).click();
    await expect(page.getByRole('link', { name: /The living cell/ }).first()).toBeVisible();
    expect(await asked(student, 'account/age')).toEqual([{ birth: '1990-01-01', locale: 'en' }]);
    await page.reload();
    await expect(page.getByRole('link', { name: /The living cell/ }).first()).toBeVisible();
  });

  test('a child asks a parent, waits, and gets in when the parent says yes', async ({ page, student }) => {
    await student.set({ age: NEW, api: { 'account/age': { body: { age: WAITS, mailed: true, slow: false } } } });
    await student.signIn(page);
    await page.goto('/');
    await born(page, YEAR - 9);
    await page.getByRole('button', { name: t.common.continue }).click();
    await expect(page.getByRole('heading', { name: tx.parentTitle })).toBeVisible();
    await page.getByLabel(tx.parentEmail).fill('mum@example.com');
    await page.getByRole('button', { name: tx.send }).click();
    await expect(page.getByRole('heading', { name: tx.waitTitle })).toBeVisible();
    await expect(page.getByText('mum@example.com')).toBeVisible();
    await expect(page.getByText('1 January')).toBeVisible();
    for (const path of ['/lectures', '/play', '/tutor', '/onboarding', '/lectures/aaaaaaaa-0000-4000-8000-000000000001/print']) {
      await page.goto(path);
      await expect(page.getByRole('heading', { name: tx.waitTitle })).toBeVisible();
    }
    await page.getByRole('button', { name: tx.look }).click();
    await expect(page.getByText(tx.still)).toBeVisible();
    // The parent's address isn't left on a device others may use.
    expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain('mum@example.com');
    await student.set({ age: CHILD });
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Maya');
  });

  test('after signing up with an email address the parent is written to by itself, once', async ({ page, student }) => {
    await student.set({ age: { ...WAITS, mailed: false }, api: { 'account/age': { body: { age: WAITS, mailed: true, slow: false } } } });
    await student.signIn(page);
    await page.goto('/');
    await expect(page.getByText(tx.spam)).toBeVisible();
    await page.waitForTimeout(300);
    expect(await asked(student, 'account/age')).toEqual([{ parent: 'mum@example.com', locale: 'en' }]);
  });

  test('an email that couldn’t go out is said, and can be tried again or go elsewhere', async ({ page, student }) => {
    await student.set({ age: { ...WAITS, mailed: false }, api: { 'account/age': { body: { age: { ...WAITS, mailed: false }, mailed: false, slow: false } } } });
    await student.signIn(page);
    await page.goto('/');
    await expect(page.getByText('couldn’t be sent')).toBeVisible();
    await expect(page.getByText('We wrote to')).toHaveCount(0);
    await student.set({ api: { 'account/age': { body: { age: { ...WAITS, parent: 'dad@example.com' }, mailed: true, slow: false } } } });
    await page.getByRole('button', { name: tx.other }).click();
    await page.getByLabel(tx.parentEmail).fill('dad@example.com');
    await page.getByRole('button', { name: tx.send }).click();
    await expect(page.getByText('dad@example.com')).toBeVisible();
    await expect(page.getByText(tx.spam)).toBeVisible();
  });

  test('the email can be sent again with one tap, but not one after another', async ({ page, student }) => {
    await student.set({ age: WAITS, api: { 'account/age': { body: { age: WAITS, mailed: true, slow: false, later: false } } } });
    await student.signIn(page);
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Waiting for your parent to approve' })).toBeVisible();
    await page.getByRole('button', { name: tx.again }).click();
    await expect(page.getByText(tx.sentAgain)).toBeVisible();
    expect(await asked(student, 'account/age')).toEqual([{ parent: 'mum@example.com', locale: 'en' }]);
    await student.set({ api: { 'account/age': { body: { age: WAITS, mailed: false, slow: true, later: false } } } });
    await page.getByRole('button', { name: tx.again }).click();
    await expect(page.getByText(tx.slow)).toBeVisible();
    await expect(page.getByText(tx.sentAgain)).toHaveCount(0);
    await student.set({ api: { 'account/age': { body: { age: WAITS, mailed: false, slow: false, later: true } } } });
    await page.getByRole('button', { name: tx.again }).click();
    await expect(page.getByText(tx.later)).toBeVisible();
  });

  test('without an answer from the server nobody is told a wrong thing', async ({ page, student }) => {
    await student.set({ age: NEW, api: {} });
    await student.signIn(page);
    await page.goto('/');
    await born(page, 1990);
    await page.getByRole('button', { name: t.common.continue }).click();
    await expect(page.getByText(tx.failed)).toBeVisible();
    await expect(page.getByLabel(tx.year, { exact: true })).toHaveValue('1990');
  });

  test('without the migration nobody is asked', async ({ page, student }) => {
    await student.set({ age: null });
    await student.signIn(page);
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Maya');
  });
});

test('a child’s account has no sharing, no groups and a name that stays', async ({ page, student }) => {
  await student.set({ age: CHILD });
  await student.signIn(page);
  await page.goto('/lectures/aaaaaaaa-0000-4000-8000-000000000001');
  await expect(page.getByRole('button', { name: t.lectures.actions.copy })).toBeVisible();
  await expect(page.getByRole('button', { name: t.lectures.share.share })).toHaveCount(0);
  // Every page that leads to the tools, once it is there: none of them leads to groups.
  for (const [path, there] of [['/lectures', '/lectures/new'], ['/study', '/exams'], ['/explore', '/learn']]) {
    await page.goto(path);
    await expect(page.locator(`main a[href="${there}"]`).first()).toBeVisible();
    await expect(page.locator('a[href="/groups"]')).toHaveCount(0);
  }
  for (const path of ['/groups', '/groups/x', '/groups/x/s/y', '/join/ABCDEFGHIJKL']) {
    await page.goto(path);
    await expect(page.getByRole('heading', { name: tx.groupsTitle })).toBeVisible();
  }
  await page.goto('/search?q=groups');
  await expect(page.getByRole('main')).toBeVisible();
  await expect(page.locator('a[href="/groups"]')).toHaveCount(0);
  await page.goto('/videos/example-moon');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Send to a friend' })).toHaveCount(0);
  await page.goto('/settings');
  await page.getByRole('button', { name: t.settings.editProfile }).click();
  await expect(page.getByLabel(t.onboarding.name)).toBeDisabled();
  await expect(page.getByText(tx.nameStays)).toBeVisible();
  await page.getByLabel(t.onboarding.grade).selectOption('5');
  await page.getByRole('button', { name: t.common.save, exact: true }).click();
  await expect.poll(async () => (await student.saved()).tables.profiles[0].grade).toBe('5');
  expect((await student.saved()).writes.filter((w) => w.path === 'profiles').some((w) => 'display_name' in w.body)).toBe(false);
});

test('from 13 on everything is there as before', async ({ page, student }) => {
  await student.signIn(page);
  await page.goto('/lectures/aaaaaaaa-0000-4000-8000-000000000001');
  await expect(page.getByRole('button', { name: t.lectures.share.share })).toBeVisible();
  await page.goto('/study');
  await expect(page.locator('a[href="/groups"]').first()).toBeVisible();
  await page.goto('/groups');
  await expect(page.getByRole('heading', { name: tx.groupsTitle })).toHaveCount(0);
});

const LOOK = { status: 'waiting', account: 'm•••@example.com', name: 'Maya', until: UNTIL, approvedAt: null };
const OPEN = { ...LOOK, status: 'open', until: null, approvedAt: '2026-12-01T10:00:00.000Z' };

test.describe('the parent’s page', () => {
  test('opening the link doesn’t say yes; the button does', async ({ page, student }) => {
    await student.set({ api: { 'parent/look': { body: LOOK }, 'parent/approve': { body: { ...OPEN, approvedAt: new Date().toISOString(), token: 'another-link', mailed: true } } } });
    await page.goto(`/parent#${student.id}`);
    await expect(page.getByRole('heading', { name: px.askTitle })).toBeVisible();
    for (const line of px.what) await expect(page.getByText(line)).toBeVisible();
    expect(await asked(student, 'parent/approve')).toEqual([]);
    await page.getByRole('button', { name: px.yes }).click();
    await expect(page.getByText(`${px.thanks} ${px.mailed}`)).toBeVisible();
    expect(await asked(student, 'parent/approve')).toHaveLength(1);
    // The used link is replaced, also for whoever loads the page again.
    expect(new URL(page.url()).hash).toBe('#another-link');
    const next = page.waitForRequest('**/api/parent/recordings');
    await page.getByRole('button', { name: px.show }).click();
    expect((await next).postDataJSON()).toEqual({ token: 'another-link' });
  });

  test('a yes that was already given with this link leads to a new one', async ({ page, student }) => {
    await student.set({ api: { 'parent/look': { body: LOOK }, 'parent/approve': { status: 404, body: { error: 'x' } } } });
    await page.goto(`/parent#${student.id}`);
    await page.getByRole('button', { name: px.yes }).click();
    await expect(page.getByRole('heading', { name: px.lost })).toBeVisible();
    await expect(page.getByRole('button', { name: px.sendLink })).toBeVisible();
  });

  test('a parent sees and downloads the data, and deletes the account in two steps', async ({ page, student }) => {
    await student.set({ api: {
      'parent/look': { body: OPEN }, 'parent/data': { body: { rows: [{ ...maya('x'), id: 'l1', title: 'Volcanoes', created_at: '2026-12-02T10:00:00Z', notes: null, segments: [{ start: 0, end: 1, text: 'Hot.' }], grade: '4', data: {} }], more: false } },
      'parent/recordings': { body: { recordings: [{ lecture: 'l1', url: 'https://example.com/a.webm' }] } }, 'parent/delete': { body: { ok: true } },
    } });
    await page.goto(`/parent#${student.id}`);
    await page.getByRole('button', { name: px.show }).click();
    await expect(page.getByText('Volcanoes').first()).toBeVisible();
    await expect(page.getByText(t.grades['4'])).toBeVisible();
    await expect(page.getByRole('link', { name: 'Volcanoes' })).toHaveAttribute('href', 'https://example.com/a.webm');
    const file = page.waitForEvent('download');
    await page.getByRole('button', { name: px.download }).click();
    expect((await file).suggestedFilename()).toMatch(/^BrainWave .*\.zip$/);
    await page.getByRole('button', { name: px.remove }).click();
    await expect(page.getByText(px.removeBody)).toBeVisible();
    expect(await asked(student, 'parent/delete')).toEqual([]);
    await page.getByRole('button', { name: px.sure }).click();
    await expect(page.getByRole('heading', { name: px.removed })).toBeVisible();
    expect(await asked(student, 'parent/delete')).toEqual([{ token: student.id, confirm: 'DELETE' }]);
  });

  test('a part that couldn’t be read is said, not shown as empty', async ({ page, student }) => {
    await student.set({ api: { 'parent/look': { body: OPEN }, 'parent/recordings': { body: { recordings: [] } } } });
    await page.goto(`/parent#${student.id}`);
    await page.getByRole('button', { name: px.show }).click();
    await expect(page.getByText(px.failed)).toBeVisible();
    await expect(page.getByText(px.none)).toHaveCount(0);
  });

  test('an old link leads to a new one', async ({ page, student }) => {
    await student.set({ api: { 'parent/look': { status: 404, body: { error: 'x' } } } });
    await page.goto(`/parent#${student.id}`);
    await expect(page.getByRole('heading', { name: px.lost })).toBeVisible();
    await page.getByRole('button', { name: px.sendLink }).click();
    await expect(page.getByText(px.check)).toBeVisible();
    await page.route('**/api/parent/link', (r) => r.fulfill({ json: { ok: true } }));
    await page.getByLabel(px.email).fill('mum@example.com');
    await page.getByRole('button', { name: px.sendLink }).click();
    await expect(page.getByText(px.linkSent)).toBeVisible();
  });
});

for (const locale of LOCALES) {
  test(`every page fits a small phone and can be read by everybody (${locale})`, async ({ page, student }) => {
    const a = AGE_TEXTS[locale], p = PARENT_TEXTS[locale];
    await page.setViewportSize({ width: 320, height: 640 });
    await speak(page, locale);
    await page.goto('/signin#start');
    await expect(page.getByText(a.born)).toBeVisible();
    expect(await fits(page)).toBeLessThanOrEqual(0);
    await page.goto('/privacy#children');
    await expect(page.locator('#children h2')).toHaveText(PRIVACY[locale].sections.find((s) => s.child)!.q);
    await expect(page.locator('#children p')).toHaveCount(6);
    await expect(page.locator('#children')).not.toContainText('PARENTS');
    await student.set({ api: { 'parent/look': { body: LOOK } } });
    await page.goto(`/parent#${student.id}`);
    await expect(page.getByRole('heading', { name: p.askTitle })).toBeVisible();
    expect(await fits(page)).toBeLessThanOrEqual(0);
    expect(await violations(page)).toEqual([]);
    await student.set({ age: WAITS, tables: { profiles: [{ ...maya(student.id), locale, onboarded: false }] } });
    await student.signIn(page);
    await page.goto('/');
    await page.reload();
    await expect(page.getByRole('heading', { name: a.waitTitle })).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('dir', locale === 'he' || locale === 'ar' ? 'rtl' : 'ltr');
    expect(await fits(page)).toBeLessThanOrEqual(0);
    expect(await violations(page)).toEqual([]);
  });
}
