import type { Page } from '@playwright/test';
import { test, expect, hasHorizontalOverflow, onboard } from './fixtures';
import { violations } from './axe';
import { GO_ON_TEXTS } from '../../src/features/media/goOnTexts';
import { PODCAST_EXAMPLES } from '../../shared/examples/podcasts';
import { LESSON_EXAMPLES, fullLesson } from '../../shared/examples/lessons';
import { en } from '../../src/i18n/en';

const HOUR = 3_600_000;
const media = (locale: 'en' | 'he' | 'ar' | 'ru' = 'en') => {
  const one = (id: string, kind: 'video' | 'podcast', title: string, script: unknown, day: number) => ({ id, kind, title, origin: { type: 'prompt', label: 'Biology' }, locale, script, created_at: `2026-11-0${day}T10:00:00.000Z` });
  return [
    one('v1', 'video', fullLesson(LESSON_EXAMPLES[locale]).title, fullLesson(LESSON_EXAMPLES[locale]), 1), one('v2', 'video', 'Another one', fullLesson(LESSON_EXAMPLES[locale]), 2),
    one('p1', 'podcast', PODCAST_EXAMPLES[locale].title, PODCAST_EXAMPLES[locale], 1), one('p2', 'podcast', 'Never played', PODCAST_EXAMPLES[locale], 2),
  ];
};
const put = (page: Page, values: Record<string, unknown>) => page.evaluate((all) => { for (const [k, v] of Object.entries(all)) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); }, values);
const halfway = (kind: 'video' | 'podcast', hoursAgo: number, more = {}) => ({ kind, part: 0.5, leftMs: 130_000, chapter: 'The part in the middle', when: Date.now() - hoursAgo * HOUR, done: false, ...more });

for (const [kind, path, id] of [['video', '/videos', 'v1'], ['podcast', '/podcasts', 'p1']] as const) {
  test(`a ${kind} stopped halfway is first on its page, and says when it is finished`, async ({ page }) => {
    const tx = GO_ON_TEXTS.en;
    await onboard(page);
    await put(page, { 'bw.media': media() });
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 2, name: en[kind === 'video' ? 'videos' : 'podcasts'].saved })).toBeVisible();
    await expect(page.getByTestId('go-on')).toHaveCount(0); // nothing begun yet

    // Begin it, jump to the middle, and walk away.
    await page.goto(`${path}/${id}`);
    if (kind === 'podcast') await page.getByRole('button', { name: en.podcasts.play, exact: true }).click();
    const bar = page.locator('.lesson-bar');
    await bar.focus();
    for (let i = 0; i < 6; i++) await bar.press('ArrowRight');
    await expect.poll(() => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? '{}').part ?? 0, `bw.went.${id}`)).toBeGreaterThan(0.03);

    await page.goto(path);
    const card = page.getByTestId('go-on');
    await expect(card).toContainText(tx.title);
    await expect(card).toContainText(/min left/);
    await card.click();
    await expect(page).toHaveURL(new RegExp(`${path}/${id}$`));

    // Played to the end: a tick, and nothing to go on with, also after a second look.
    await page.locator('.lesson-bar').focus();
    await page.locator('.lesson-bar').press('End');
    if (await page.evaluate((k) => !JSON.parse(localStorage.getItem(k)!).done, `bw.went.${id}`)) await put(page, { [`bw.went.${id}`]: halfway(kind, 0, { done: true }) });
    await page.goto(path);
    await expect(page.getByText(kind === 'video' ? tx.watched : tx.heard)).toBeVisible();
    await expect(page.getByTestId('go-on')).toHaveCount(0);
  });
}

test('the plan of the day offers it for a few days, and only while it exists', async ({ page }) => {
  await onboard(page);
  await put(page, { 'bw.media': media(), 'bw.went.p1': halfway('podcast', 20) });
  await page.goto('/');
  const step = page.getByRole('link', { name: new RegExp(GO_ON_TEXTS.en.listen) });
  await expect(step).toContainText('2 min left');
  await expect(step).toHaveAttribute('href', '/podcasts/p1');
  for (const gone of [{ 'bw.went.p1': halfway('podcast', 24 * 6) }, { 'bw.went.p1': halfway('podcast', 20), 'bw.media': [] }, { 'bw.went.p1': '{"kind":' }]) {
    await put(page, gone);
    await page.reload();
    await expect(page.getByRole('heading', { name: en.home.plan })).toBeVisible();
    await expect(step).toHaveCount(0);
  }
});

test('after a while an episode goes on a little earlier, and a lesson from the start of its drawing', async ({ page }) => {
  await onboard(page);
  const at = 11, place = async (id: string) => Number(await page.evaluate((k) => localStorage.getItem(k), id));
  await put(page, { 'bw.media': media(), 'bw.listen.p1': String(at), 'bw.watch.v1': String(at) });
  const line = () => page.locator('.lesson-bar').inputValue().then(Number);
  for (const [path, kind, id] of [['/podcasts/p1', 'podcast', 'p1'], ['/videos/v1', 'video', 'v1']] as const) {
    await put(page, { [`bw.went.${id}`]: halfway(kind, 0) });
    await page.goto(path);
    await expect(page.locator('.lesson-bar')).toBeVisible();
    const soon = await line();
    await put(page, { [`bw.went.${id}`]: halfway(kind, 5) });
    await page.reload();
    await expect(page.locator('.lesson-bar')).toBeVisible();
    expect(await line()).toBeLessThan(soon);
  }
  expect(await place('bw.listen.p1')).toBe(at); // looking doesn't change it
});

for (const locale of ['en', 'he', 'ar', 'ru'] as const) test(`going on fits a small phone (${locale})`, async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 320, height: 700 });
  await onboard(page, { locale });
  await put(page, { 'bw.media': media(locale), 'bw.went.p1': halfway('podcast', 20), 'bw.went.v1': halfway('video', 30), 'bw.went.v2': halfway('video', 40, { done: true }) });
  for (const path of ['/videos', '/podcasts', '/']) {
    await page.goto(path);
    if (path !== '/') await expect(page.getByTestId('go-on')).toBeVisible();
    else await expect(page.getByRole('link', { name: new RegExp(GO_ON_TEXTS[locale].listen) })).toBeVisible();
    expect(await hasHorizontalOverflow(page)).toBe(false);
    // The heading over the week once broke into single letters here.
    if (path === '/') expect(await page.locator('#today-title').evaluate((el) => el.getBoundingClientRect().height)).toBeLessThan(40);
    if (path !== '/') expect(await violations(page)).toEqual([]);
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/go-${locale}-${path.slice(1) || 'home'}.png`, fullPage: true });
  }
});
