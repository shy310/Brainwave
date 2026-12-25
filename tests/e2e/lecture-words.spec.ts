import type { Page } from '@playwright/test';
import { test, expect, onboard, hasHorizontalOverflow } from './fixtures';
import { seed } from './lecture-words-seed';
import { lectureMaterial } from '../../shared/quotes';
import { en } from '../../src/i18n/en';
import { he } from '../../src/i18n/he';
import { ar } from '../../src/i18n/ar';
import { ru } from '../../src/i18n/ru';

const DICT = { en, he, ar, ru };
const store = (page: Page, s: Partial<ReturnType<typeof seed>>) => page.evaluate((x) => {
  localStorage.setItem('bw.lectures', JSON.stringify(x.lecture ? [x.lecture] : []));
  localStorage.setItem('bw.media', JSON.stringify(x.media));
}, s);

for (const locale of ['en', 'he', 'ar', 'ru'] as const) {
  test(`an episode and a lesson made from a lecture show where it says so (${locale})`, async ({ page }) => {
    const t = DICT[locale], s = seed(locale);
    await onboard(page, { locale });
    await store(page, s);

    // The podcast: the lecture's words stand under the line, with the time they were said.
    await page.goto('/podcasts/pod1');
    await expect(page.getByText(t.lectureWords.podcastHint)).toBeVisible();
    const link = page.getByRole('link', { name: s.heard[1] });
    await expect(link).toContainText(t.lectureWords.at('1:05'));
    expect(await hasHorizontalOverflow(page)).toBe(false);

    // A tap opens the lecture's transcript there, with the words marked.
    await link.click();
    await expect(page).toHaveURL(/\/lectures\/lec1\?t=65/);
    const said = page.locator('#said');
    await expect(said).toBeInViewport();
    await expect(said).toHaveText(s.heard[1].replace(/[.!?؟]+$/, ''));
    expect(await hasHorizontalOverflow(page)).toBe(false);

    // Back is back in the episode.
    await page.goBack();
    await expect(page.getByTestId('player')).toBeVisible();

    // The lesson: under the picture, for the scene on screen.
    await page.goto('/videos/vid1');
    await page.getByRole('button', { name: t.videos.startLesson }).click();
    await page.getByRole('button', { name: t.videos.pause, exact: true }).click();
    await page.getByRole('button', { name: t.videos.nextScene }).click();
    await page.getByRole('button', { name: t.videos.nextScene }).click();
    const here = page.getByRole('link', { name: s.shown[1] });
    await expect(here).toBeVisible();
    await here.click();
    await expect(said).toHaveText(s.shown[1].replace(/[.!?؟]+$/, ''));
  });
}

test('without the lecture the words stay, only not as a link; other episodes show nothing', async ({ page }) => {
  const s = seed('en');
  await onboard(page);
  await store(page, { media: s.media });
  await page.goto('/podcasts/pod1');
  // The host says the same sentence, so look at the quote itself.
  await expect(page.locator('q', { hasText: s.heard[0] })).toHaveCount(1);
  await expect(page.getByRole('link', { name: s.heard[0] })).toHaveCount(0);
  await page.goto('/podcasts/example');
  await expect(page.getByTestId('player')).toBeVisible();
  await expect(page.getByText(en.lectureWords.podcastHint)).toHaveCount(0);
});

test('words edited out of the transcript still open the lecture', async ({ page }) => {
  const s = seed('en');
  await onboard(page);
  await store(page, s);
  await page.goto(`/lectures/lec1?t=65&say=${encodeURIComponent('something that is no longer said here at all')}`);
  await expect(page.locator('#seg-65')).toBeInViewport();
  await expect(page.locator('#said')).toHaveCount(0);
});

test('the script is made from the transcript, with its end', async ({ page }) => {
  const s = seed('en');
  let text = '';
  await page.route('**/api/ai/podcastScript', (route) => {
    text = (route.request().postDataJSON() as { input: { source: { lecture: { text: string } } } }).input.source.lecture.text;
    return route.fulfill({ json: { data: s.media[0].script } });
  });
  await onboard(page);
  const long = { ...s.lecture, segments: [...s.lecture.segments, { start: 9000, text: `${'and so on '.repeat(9000)} The very last sentence of the lecture.` }] };
  await store(page, { lecture: long, media: [] });
  await page.goto('/podcasts?lecture=lec1');
  await page.getByRole('button', { name: en.podcasts.create, exact: true }).click();
  await expect(page.getByTestId('player')).toBeVisible();
  expect(text.length).toBeLessThanOrEqual(80_000);
  expect(text).toContain(lectureMaterial({ transcript: s.lecture.segments[0].text }));
  expect(text).toContain('The very last sentence of the lecture.');
  await expect(page.getByRole('link', { name: s.heard[0] })).toBeVisible();
});
