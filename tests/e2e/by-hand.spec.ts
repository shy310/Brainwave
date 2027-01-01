import type { Page } from '@playwright/test';
import { test, expect, onboard } from './fixtures';
import { en } from '../../src/i18n/en';
import { he } from '../../src/i18n/he';
import { ar } from '../../src/i18n/ar';
import { ru } from '../../src/i18n/ru';

// The rules that keep the app looking made by a person (CLAUDE.md, "18 rules for every screen").
const ALL = { en, he, ar, ru };
const LECTURE = { id: 'w', title: 'Planets', source: 'record', language: 'auto', status: 'ready', duration_sec: 60, folder_id: null, segments: [{ start: 0, text: 'x' }], slides_text: null, notes: { title: 'Planets', summary: 'Eight of them.', sections: [{ heading: 'Inner planets', points: ['Mercury is the smallest.'] }], keyTerms: [], reminders: [], mistakes: [] }, flashcards: { cards: [{ front: 'Biggest?', back: 'Jupiter' }] }, quiz: null, created_at: new Date().toISOString(), updated_at: '' };
const seed = (page: Page, lectures: object[]) => page.evaluate((l) => localStorage.setItem('bw.lectures', JSON.stringify(l)), lectures);

const KEYBOARD = 290;
/** A keyboard over the page: the visible part gets shorter, the page doesn't know. */
const fakeKeyboard = (page: Page) => page.addInitScript((h) => {
  const view = Object.assign(new EventTarget(), { scale: 1, offsetTop: 0, offsetLeft: 0, pageTop: 0, pageLeft: 0, width: innerWidth });
  let open = false;
  Object.defineProperty(view, 'height', { get: () => innerHeight - (open ? h : 0) });
  Object.defineProperty(window, 'visualViewport', { value: view });
  document.addEventListener('focusin', (e) => { const on = (e.target as Element).matches('input, textarea'); if (on !== open) { open = on; setTimeout(() => view.dispatchEvent(new Event('resize')), 30); } });
}, KEYBOARD);

/** Types in every text field of the page (or the open window) and looks where the field and the main button are. */
const typing = async (page: Page, where: string) => {
  const root = (await page.locator('dialog[open]').count()) ? page.locator('dialog[open]') : page.locator('body');
  const fields = root.locator('input:is([type=text], [type=email], [type=password], [type=search], :not([type])), textarea').filter({ visible: true });
  await expect(fields.first(), where).toBeVisible();
  const n = await fields.count();
  const line = page.viewportSize()!.height - KEYBOARD;
  for (let i = 0; i < n; i++) {
    const field = fields.nth(i);
    if (await field.getAttribute('readonly') !== null) continue;
    await field.focus();
    await expect(page.locator('html')).toHaveClass(/typing/);
    // Its own form's button, or the page's.
    const own = field.locator('xpath=ancestor::form[1]').locator('[data-main]').filter({ visible: true });
    const main = (await own.count()) ? own.last() : root.locator('[data-main]').filter({ visible: true }).last();
    await expect(async () => {
      const b = (await main.boundingBox())!, f = (await field.boundingBox())!;
      expect(b.y + b.height, `${where}: the main button is above the keyboard`).toBeLessThanOrEqual(line + 1);
      expect(f.y, `${where}: the field is in sight`).toBeGreaterThanOrEqual(0);
      expect(Math.min(f.y + f.height, f.y + 48), `${where}: the field is not under the button`).toBeLessThanOrEqual(b.y + 1);
    }).toPass({ timeout: 3000 });
  }
};

test.describe('with the keyboard open', () => {
  test.skip(({ isMobile }) => !isMobile, 'only phones have one on the screen');
  test.use({ viewport: { width: 375, height: 667 } });

  for (const [path, name] of [['/lectures/new', ''], ['/grader', ''], ['/essays', ''], ['/tutor/math', ''], ['/tutor/code', ''], ['/words', ''], ['/videos', ''], ['/podcasts', ''], ['/lectures/w/recall', ''],
    ['/exams', en.exams.add], ['/calendar', en.calendar.addDeadline], ['/lectures/schedule', en.schedule.add], ['/groups', en.groups.create]] as const) {
    test(`typing on ${path}${name && ` (${name})`}: the button stands above it, the field stays in sight`, async ({ page }) => {
      await fakeKeyboard(page);
      await onboard(page);
      await seed(page, [LECTURE]);
      await page.goto(path);
      if (name) await page.getByRole('button', { name }).first().click();
      await typing(page, path);
      // Nothing is left behind when the keyboard goes.
      await page.evaluate(() => (document.activeElement as HTMLElement).blur());
      await expect(page.locator('html')).not.toHaveClass(/typing/);
    });
  }

  test('the first questions of a new student', async ({ page }) => {
    await fakeKeyboard(page);
    await page.goto('/signin');
    await page.getByRole('button', { name: en.auth.demoStart }).first().click();
    await expect(page).toHaveURL(/onboarding/);
    await typing(page, 'onboarding');
  });
});

test('the bar with the clock has the colour of the page', async ({ page }) => {
  const bar = () => page.evaluate(() => { const c = document.createElement('canvas').getContext('2d')!; c.fillStyle = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')!.content; return c.fillStyle; });
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await expect.poll(bar).toBe('#e3eefe');
  await onboard(page);
  await seed(page, [LECTURE]);
  await page.goto('/settings');
  const phone = page.viewportSize()!.width < 1024;
  await expect.poll(bar).toBe(phone ? '#ffffff' : '#e3eefe');
  await page.evaluate(() => document.documentElement.classList.add('dark'));
  await expect.poll(bar).toBe(phone ? '#0b2559' : '#081c48');
  await page.evaluate(() => document.documentElement.classList.remove('dark'));
  await expect.poll(bar).toBe(phone ? '#ffffff' : '#e3eefe');
});

test('everything gives way a little while it is pressed', async ({ page }) => {
  await onboard(page);
  await seed(page, [LECTURE]);
  for (const [path, what] of [['/', page.getByRole('link', { name: /Planets/ }).first()], ['/settings', page.getByRole('button', { name: en.settings.theme })], ['/exams', page.getByRole('button', { name: en.exams.add }).first()]] as const) {
    await page.goto(path);
    // The page has finished moving in and loading its parts.
    await page.waitForLoadState('networkidle');
    await what.scrollIntoViewIfNeeded();
    const box = (await what.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + Math.min(20, box.height / 2));
    await page.mouse.down();
    await expect.poll(() => what.evaluate((el) => +getComputedStyle(el).opacity), { message: path }).toBeLessThan(0.85);
    await page.mouse.move(2, 300); await page.mouse.up();
    await expect.poll(() => what.evaluate((el) => +getComputedStyle(el).opacity), { message: path }).toBe(1);
  }
});

const PAGES = ['/', '/lectures', '/lectures/new', '/study', '/practice', '/exams', '/calendar', '/lectures/schedule', '/words', '/grader', '/essays', '/tutor', '/tutor/math', '/tutor/code', '/explore', '/learn', '/videos', '/podcasts', '/podcasts/guest', '/play', '/groups', '/search', '/settings'];
for (const locale of ['en', 'he', 'ar', 'ru'] as const) {
  test(`one line for a title, one look for a card, lines only in long lists (${locale})`, async ({ page, isMobile }) => {
    test.skip(!isMobile, 'the phone is the narrow one');
    test.setTimeout(90_000);
    await page.setViewportSize({ width: 375, height: 667 });
    await onboard(page, { locale });
    for (const path of PAGES) {
      await page.goto(path);
      await expect(page.locator('#main h1').first()).toBeAttached();
      await expect(page.locator('#main [role=status] .animate-spin')).toHaveCount(0);
      const found = await page.evaluate(() => {
        const main = document.querySelector('#main')!, seen = (e: Element) => e.getBoundingClientRect().width > 1 && !e.closest('.sr-only');
        const lines = (e: Element) => { const r = document.createRange(); r.selectNodeContents(e); return new Set([...r.getClientRects()].filter((x) => x.width > 1).map((x) => Math.round(x.top / 12))).size; };
        const all = [...main.querySelectorAll('*')].filter(seen);
        return {
          titles: all.filter((e) => e.matches('h1') && lines(e) > 1).map((e) => e.textContent),
          sizes: [...new Set(all.filter((e) => e.matches('h1')).map((e) => getComputedStyle(e).fontSize))],
          cards: [...new Set(all.filter((e) => e.matches('.card')).map((e) => { const s = getComputedStyle(e); return `${s.borderTopLeftRadius} ${s.paddingInlineStart} ${s.boxShadow}`; }))],
          lists: all.filter((e) => e.matches('.lines, .rows') && e.children.length < 5 && [...e.children].some((c) => getComputedStyle(c, '::before').height === '1.5px')).length,
        };
      });
      expect(found.titles, `${path}: a title on two lines`).toEqual([]);
      for (const s of found.sizes) expect(s, path).toBe('28px');
      for (const c of found.cards) expect(c, path).toBe('20px 16px none');
      expect(found.lists, `${path}: lines in a short list`).toBe(0);
    }
  });
}

test('the words on buttons are short, in every language', () => {
  const words = (s: string) => s.trim().split(/\s+/).length;
  for (const [l, t] of Object.entries(ALL)) {
    for (const s of [t.exams.add, t.exams.start, t.exams.predict.make, t.calendar.addDeadline, t.schedule.add, t.schedule.enable, t.groups.create, t.groups.joinButton, t.search.ask, t.learn.startLesson, t.learn.takeQuiz,
      t.videos.create, t.podcasts.create, t.lectures.cheat.make, t.lectures.map.make, t.lectures.recall.hint, t.lectures.share.print, t.report.open, t.account.deleteDemo]) expect(words(s), `${l}: “${s}”`).toBeLessThanOrEqual(3);
  }
});

test('the settings: four groups, and the ways out alone at the bottom', async ({ page }) => {
  await onboard(page);
  await page.goto('/settings');
  const s = en.settings;
  await expect(page.locator('#main h2')).toHaveText([s.study, s.appearance, s.account, s.help]);
  const last = page.locator('#main section').last();
  await expect(last.getByRole('button')).toHaveText([en.nav.signOut, en.account.deleteDemo, en.account.deleteNow]);
});

test('a name of 40 letters takes two lines and never pushes the page', async ({ page }) => {
  const NAME = 'WolfeschlegelsteinhausenbergerdorffvanderLight';
  await page.setViewportSize({ width: 375, height: 667 });
  await onboard(page, { name: NAME.slice(0, 40) });
  const long = `${NAME} ${NAME} ${NAME}`;
  await page.evaluate(({ l, n, long }) => {
    localStorage.setItem('bw.lectures', JSON.stringify([{ ...l, title: long, folder_id: 'f' }]));
    localStorage.setItem('bw.lectureFolders', JSON.stringify([{ id: 'f', name: n, position: 0, created_at: '0' }]));
    localStorage.setItem('bw.exams', JSON.stringify([{ id: 'e', title: long, date: new Date(Date.now() + 9 * 864e5).toISOString().slice(0, 10), folderId: null, lectureIds: ['w'], bestScore: null, attempts: 0 }]));
  }, { l: LECTURE, n: NAME, long });
  for (const path of ['/', '/lectures', '/lectures/w', '/exams', '/exams/e', '/settings', '/study', '/search?q=planet', '/podcasts/guest']) {
    await page.goto(path);
    await expect(page.locator('#main h1').first(), path).toBeAttached();
    await page.waitForLoadState('networkidle');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), path).toBeLessThanOrEqual(1);
    // Nothing of it is cut on one line: what is too long ends on its second.
    const cut = await page.evaluate((n) => [...document.querySelectorAll('#main *')].filter((e) => e.textContent!.includes(n) && getComputedStyle(e).textOverflow === 'ellipsis' && getComputedStyle(e).whiteSpace === 'nowrap' && e.scrollWidth > e.clientWidth + 1).map((e) => e.className.toString()), NAME.slice(0, 40));
    expect(cut, path).toEqual([]);
  }
});
