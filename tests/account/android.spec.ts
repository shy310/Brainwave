// The Android app's own parts, with a stand-in for the phone: what the app asks Android to do is
// written down, and the test plays Android's side (links, the back button).
import type { Page } from '@playwright/test';
import { test, expect, cellLecture } from './fixtures';
import { en } from '../../src/i18n/en';

type Phone = { asked: { plugin: string; method: string; options: Record<string, unknown> }[]; tell(plugin: string, event: string, data: unknown): void };
type W = Window & { phone: Phone };

const inTheApp = (page: Page, launchUrl = '') => page.addInitScript((launch) => {
  const listeners: Record<string, ((data: unknown) => void)[]> = {};
  const asked: Phone['asked'] = [];
  const promise = (name: string) => ({ name, rtype: 'promise' });
  Object.assign(window, {
    androidBridge: {},
    phone: { asked, tell: (plugin: string, event: string, data: unknown) => listeners[`${plugin}.${event}`]?.forEach((l) => l(data)) },
    Capacitor: {
      PluginHeaders: [
        { name: 'App', methods: [{ name: 'addListener', rtype: 'callback' }, promise('minimizeApp'), promise('getLaunchUrl')] },
        { name: 'Browser', methods: [{ name: 'addListener', rtype: 'callback' }, promise('open'), promise('close')] },
        { name: 'Filesystem', methods: [promise('writeFile'), promise('appendFile')] },
        { name: 'Share', methods: [promise('share')] },
        { name: 'PagePrinter', methods: [promise('print')] },
        { name: 'PhoneVoice', methods: [{ name: 'addListener', rtype: 'callback' }, promise('voices'), promise('speak'), promise('hush'), promise('listen'), promise('enough'), promise('ignore')] },
        { name: 'LocalNotifications', methods: [{ name: 'addListener', rtype: 'callback' }, promise('getPending'), promise('checkPermissions')] },
        { name: 'LectureRecorder', methods: [{ name: 'addListener', rtype: 'callback' }, promise('status'), promise('list')] },
      ],
      nativePromise: async (plugin: string, method: string, options: Record<string, unknown>) => {
        asked.push({ plugin, method, options });
        if (method === 'getLaunchUrl') return launch ? { url: launch } : undefined;
        if (method === 'voices') return { voices: [{ name: 'en-local', lang: 'en-US', local: true, quality: 400 }], canListen: true };
        if (method === 'writeFile') return { uri: `file:///cache/${String(options.path)}` };
        return { notifications: [], display: 'denied', recording: false, items: [] };
      },
      nativeCallback: (plugin: string, _method: string, options: { eventName: string }, callback: (data: unknown) => void) => {
        (listeners[`${plugin}.${options.eventName}`] ??= []).push(callback);
        return Promise.resolve('1');
      },
    },
  });
}, launchUrl);
const tell = (page: Page, plugin: string, event: string, data: unknown) => page.evaluate(([p, e, d]) => (window as unknown as W).phone.tell(p as string, e as string, d), [plugin, event, data]);
const asked = (page: Page, method: string) => page.evaluate((m) => (window as unknown as W).phone.asked.filter((a) => a.method === m).map((a) => a.options), method);
const google = (page: Page) => page.getByRole('button', { name: en.auth.google });

test('Google sign-in opens the browser and comes back signed in', async ({ page, student }) => {
  await inTheApp(page);
  await page.goto('/signin');
  await google(page).click();
  await expect.poll(async () => (await asked(page, 'open')).length).toBe(1);
  const url = new URL(String((await asked(page, 'open'))[0].url));
  expect(url.searchParams.get('redirect_to')).toBe('com.brainwave.app://signin');
  expect(url.searchParams.get('code_challenge')).toBeTruthy();
  await tell(page, 'App', 'appUrlOpen', { url: `com.brainwave.app://signin?code=${student.id}` });
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Maya');
  expect((await asked(page, 'close')).length).toBe(1);
  await page.reload(); // the sign-in was saved
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Maya');
  expect(await page.evaluate(() => localStorage.getItem('bw-google'))).toBeNull();
});

test('Android closed the app meanwhile: the link starts it again and signs in', async ({ page, context, student }) => {
  await inTheApp(page);
  await page.goto('/signin');
  await google(page).click();
  await expect.poll(async () => (await asked(page, 'open')).length).toBe(1);
  await page.close();
  const again = await context.newPage();
  await inTheApp(again, `com.brainwave.app://signin?code=${student.id}`);
  await again.goto('/');
  await expect(again.getByRole('heading', { level: 1 })).toContainText('Maya');
});

test('a failed sign-in says so, closing the browser doesn’t, and a link nobody asked for does nothing', async ({ page, student }) => {
  await inTheApp(page);
  await page.goto('/signin');
  await expect(google(page)).toBeVisible();
  await tell(page, 'App', 'appUrlOpen', { url: `com.brainwave.app://signin?code=${student.id}` });
  await google(page).click();
  await expect.poll(async () => (await asked(page, 'open')).length).toBe(1);
  await tell(page, 'Browser', 'browserFinished', {});
  await page.waitForTimeout(1200);
  await expect(page.getByText(en.auth.errors.generic)).toHaveCount(0);
  await google(page).click();
  await expect.poll(async () => (await asked(page, 'open')).length).toBe(2);
  await tell(page, 'App', 'appUrlOpen', { url: 'com.brainwave.app://signin?code=bad' });
  await expect(page.getByText(en.auth.errors.generic)).toBeVisible();
  await expect(page).toHaveURL(/signin/);
});

test('the back button closes what is open, then goes back, then leaves the app', async ({ page, student }) => {
  await inTheApp(page);
  await student.signIn(page);
  await page.goto('/calendar');
  await page.getByRole('button', { name: en.calendar.addDeadline }).first().click();
  await expect(page.locator('dialog[open]')).toBeVisible();
  await tell(page, 'App', 'backButton', { canGoBack: true });
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await expect(page).toHaveURL(/\/calendar$/);
  await page.goto('/lectures');
  await page.getByRole('link', { name: /The living cell/ }).first().click();
  await expect(page).toHaveURL(/\/lectures\/aaaa/);
  await tell(page, 'App', 'backButton', { canGoBack: true });
  await expect(page).toHaveURL(/\/lectures$/);
  await tell(page, 'App', 'backButton', { canGoBack: false });
  await expect.poll(async () => (await asked(page, 'minimizeApp')).length).toBe(1);
});

test('files, sharing and printing go through the phone: a web view can’t do them itself', async ({ page, student }) => {
  await inTheApp(page);
  await student.signIn(page);
  await page.goto(`/lectures/${cellLecture.id}`);
  await page.getByRole('button', { name: en.lectures.options.title }).first().click();
  await page.getByRole('button', { name: en.lectures.export.open }).click();
  await page.getByRole('button', { name: en.lectures.export.anki }).click();
  await expect.poll(async () => (await asked(page, 'share')).length).toBe(1);
  const [file] = await asked(page, 'writeFile');
  expect(Buffer.from(String(file.data), 'base64').toString()).toContain('It builds proteins.');
  expect((await asked(page, 'share'))[0].files).toEqual([`file:///cache/${String(file.path)}`]);

  await page.goto(`/lectures/${cellLecture.id}/print`);
  await expect.poll(async () => (await asked(page, 'print')).length).toBe(1);
});

test('lessons speak with the phone’s own voice, and it can listen: a web view has neither', async ({ page, student }) => {
  await inTheApp(page);
  await student.signIn(page);
  await page.goto('/videos/example-six');
  await page.getByRole('button', { name: en.videos.play }).first().click();
  await expect.poll(async () => (await asked(page, 'speak')).length).toBe(1);
  const [first] = await asked(page, 'speak');
  expect(first.voice).toBe('en-local');
  // The next sentence waits until the phone has said this one.
  await tell(page, 'PhoneVoice', 'said', { id: first.id, what: 'start', at: 0 });
  await page.waitForTimeout(600);
  expect(await asked(page, 'speak')).toHaveLength(1);
  await tell(page, 'PhoneVoice', 'said', { id: first.id, what: 'end', at: 0 });
  await expect.poll(async () => (await asked(page, 'speak')).length).toBe(2);

  await page.goto('/tutor');
  await page.getByRole('button', { name: en.tutor.talk.open }).click();
  await expect.poll(async () => (await asked(page, 'listen')).length).toBe(1);
  const [ear] = await asked(page, 'listen');
  expect(ear.lang).toBe('en-US');
  await tell(page, 'PhoneVoice', 'heard', { id: ear.id, what: 'partial', text: 'What is a cell' });
  await expect(page.getByText('What is a cell')).toBeVisible();
});
