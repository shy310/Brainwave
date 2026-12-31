import type { Page } from '@playwright/test';
import { en } from '../../src/i18n/en';
import { PASSWORD_TEXTS } from '../../src/features/auth/passwordTexts';
import { cellLecture, expect, maya, test } from './fixtures';

const tx = PASSWORD_TEXTS.en;
/** A real-looking token: the sign-in library reads when it ends. */
const token = (id: string) => [{ alg: 'HS256', typ: 'JWT' }, { sub: id, exp: Math.floor(Date.now() / 1000) + 3600 }].map((x) => Buffer.from(JSON.stringify(x)).toString('base64url')).concat('c2ln').join('.');
const link = (id: string) => `/settings#access_token=${token(id)}&expires_in=3600&refresh_token=${id}&token_type=bearer&type=recovery`;
const signOut = async (page: Page) => {
  await page.goto('/settings');
  await page.getByRole('button', { name: en.nav.signOut }).first().click();
  await expect(page).toHaveURL(/signin/, { timeout: 20_000 });
};

test('the link in the "forgot password" email asks for a new password, saves it and opens the app', async ({ page, student }) => {
  await page.goto(link(student.id));
  await expect(page.getByRole('heading', { name: tx.title })).toBeVisible();
  // A reload doesn't lose it.
  await page.reload();
  await expect(page.getByRole('heading', { name: tx.title })).toBeVisible();
  const field = page.getByLabel(tx.label);
  await field.fill('short');
  await page.getByRole('button', { name: tx.save }).click();
  await expect(page.getByText(en.auth.errors.weakPassword)).toBeVisible();
  await field.fill(' '.repeat(12));
  await page.getByRole('button', { name: tx.save }).click();
  await expect(page.getByText(tx.notSpaces)).toBeVisible();
  await field.fill(student.id.slice(0, 8));
  await page.getByRole('button', { name: tx.save }).click();
  await expect(page.getByText(tx.same)).toBeVisible();
  await field.fill('a brand new one');
  await page.getByRole('button', { name: tx.save }).click();
  await expect(page.getByText(tx.saved)).toBeVisible();
  const writes = (await student.saved()).writes.filter((w) => w.path === 'user' || w.path === 'logout');
  expect(writes.filter((w) => w.path === 'user').map((w) => w.body.password)).toEqual([student.id.slice(0, 8), 'a brand new one']);
  await expect.poll(async () => (await student.saved()).writes.filter((w) => w.path === 'logout').map((w) => w.body.scope)).toEqual(['others']);
  await page.getByRole('button', { name: tx.go }).click();
  await expect(page).toHaveURL(/localhost:\d+\/$/);
  await expect(page.getByRole('heading', { name: tx.title })).toHaveCount(0);
});

test('an old or used link says what to do', async ({ page }) => {
  await page.goto('/settings#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired');
  await expect(page).toHaveURL(/signin/);
  await expect(page.getByText(tx.badLink)).toBeVisible();
});

test('"Forgot password?" says when the email is missing or wrong, and signing in says what is missing', async ({ page, request }) => {
  await page.goto('/signin');
  await page.getByRole('button', { name: en.landing.signIn, exact: true }).or(page.getByRole('button', { name: en.landing.haveAccount })).last().click();
  await page.getByRole('button', { name: en.auth.forgot }).click();
  await expect(page.getByText(tx.emailFirst)).toBeVisible();
  await expect(page.getByLabel(en.auth.email)).toBeFocused();
  await page.getByLabel(en.auth.email).fill('maya@school');
  await page.getByRole('button', { name: en.auth.forgot }).click();
  await expect(page.getByText(tx.emailCheck)).toBeVisible();
  const email = `${crypto.randomUUID()}@example.com`;
  await page.getByLabel(en.auth.email).fill(email);
  await page.getByRole('button', { name: en.auth.signIn, exact: true }).last().click();
  await expect(page.getByText(tx.passwordFirst)).toBeVisible();
  await page.getByRole('button', { name: en.auth.forgot }).click();
  await expect(page.getByText(en.auth.resetSent)).toBeVisible();
  expect((await (await request.get(`/__test/${email}`)).json()).writes).toHaveLength(1);
});

test('the password can be changed from the settings, by email', async ({ page, student, request }) => {
  await student.signIn(page);
  await page.goto('/settings');
  await page.getByRole('button', { name: tx.row }).click();
  await page.getByRole('button', { name: tx.send }).click();
  await expect(page.getByText(tx.sent('student@example.com'))).toBeVisible();
  expect((await (await request.get('/__test/student@example.com')).json()).writes.some((w: { path: string }) => w.path === 'recover')).toBe(true);
});

const PRIVATE = { 'bw.grader.draft': '{"task":"My diary"}', 'bw.grader.history': '[]', 'bw.codeBoard': '"secret"', 'bw.mathBoard': '"secret"', 'bw.practised': '["q"]', 'bw.recall': '[]', 'bw.focus': 'null', 'bw.somethingNew': 'x' };
test('after signing out the next person finds nothing, and scores come back with their owner', async ({ page, student }) => {
  await student.signIn(page);
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
  await page.evaluate((all) => { for (const [k, v] of Object.entries(all)) localStorage.setItem(k, v); }, { ...PRIVATE, 'bw.dive.best': '42', 'bw.theme': 'dark' });
  await signOut(page);
  const keys = () => page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('bw.')).sort());
  for (const k of [...Object.keys(PRIVATE), 'bw.dive.best', 'bw.account']) expect(await keys()).not.toContain(k);
  expect(await keys()).toContain('bw.theme');
  // Signed in again.
  await page.evaluate(() => sessionStorage.removeItem('test.signedIn'));
  await page.goto('/');
  await expect.poll(() => page.evaluate(() => localStorage.getItem('bw.dive.best'))).toBe('42');
});

test('signing out without a connection signs out too, also after a reload', async ({ page, student }) => {
  await student.signIn(page);
  await page.goto('/settings');
  await expect(page.getByRole('button', { name: en.nav.signOut }).first()).toBeVisible();
  await student.set({ down: true });
  await page.getByRole('button', { name: en.nav.signOut }).first().click();
  await expect(page).toHaveURL(/signin/, { timeout: 25_000 });
  await page.goto('/');
  await expect(page).toHaveURL(/signin/);
});

test('mistakes of one student never reach the next one in the same tab', async ({ page, student, request }) => {
  const other = crypto.randomUUID();
  const question = { kind: 'choice', prompt: 'What does Maya get wrong?', options: ['a', 'b'], correctIndex: 0, answer: 'a', accepted: [], check: '', hint: '', explanation: 'x' };
  await student.set({ tables: { ...(await student.saved()).tables, mistakes: [{ key: 'k', lecture_id: cellLecture.id, question, wrong: 1, streak: 0, last_wrong: '2026-05-04T10:00:00.000Z', resolved: false }] } });
  await request.post(`/__test/${other}`, { data: { tables: { profiles: [{ ...maya(other), display_name: 'Noa' }], lectures: [], mistakes: [] } } });
  await student.signIn(page);
  await page.goto('/practice');
  await expect(page.getByText(question.prompt).first()).toBeVisible();
  // Without a reload in between: what the page remembers has to go too.
  await page.evaluate(() => { history.pushState(null, '', '/settings'); dispatchEvent(new PopStateEvent('popstate')); });
  await page.getByRole('button', { name: en.nav.signOut }).first().click();
  await expect(page).toHaveURL(/signin/, { timeout: 20_000 });
  await page.getByRole('button', { name: en.landing.haveAccount }).click();
  await page.getByLabel(en.auth.email).fill(`${other}@example.com`);
  await page.getByLabel(en.auth.password).fill('password of Noa');
  await page.getByRole('button', { name: en.auth.signIn, exact: true }).last().click();
  await expect(page).not.toHaveURL(/signin/, { timeout: 20_000 });
  await page.evaluate(() => { history.pushState(null, '', '/practice'); dispatchEvent(new PopStateEvent('popstate')); });
  // The page of the weak spots is there and has asked the server.
  await expect(page.getByRole('heading', { name: 'Weak spots' }).first()).toBeVisible();
  await page.waitForTimeout(1_000);
  expect(await page.evaluate(() => document.body.innerText)).not.toContain(question.prompt);
});
