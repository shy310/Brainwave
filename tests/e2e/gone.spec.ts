import { expect, hasHorizontalOverflow, onboard, test } from './fixtures';
import { violations } from './axe';
import { WORD_TEXTS } from '../../src/features/words/wordTexts';
import { en } from '../../src/i18n/en';
import { he } from '../../src/i18n/he';
import { ar } from '../../src/i18n/ar';
import { ru } from '../../src/i18n/ru';

const DICT = { en, he, ar, ru };
for (const locale of ['en', 'he', 'ar', 'ru'] as const) {
  test(`an old link to something deleted says what is gone and leads back (${locale})`, async ({ page }) => {
    const t = DICT[locale] as typeof en;
    await page.setViewportSize({ width: 320, height: 700 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await onboard(page, { locale });
    const lecture = [t.lectures.notFound, '/lectures', t.lectures.title];
    for (const [path, message, to, back] of [
      ['/videos/gone', t.videos.notFound, '/videos', t.videos.title],
      ['/podcasts/gone', t.podcasts.notFound, '/podcasts', t.podcasts.title],
      ['/exams/gone', t.exams.notFound, '/exams', t.exams.title],
      ['/groups/gone', t.groups.notFound, '/groups', t.groups.title],
      ['/words/gone', WORD_TEXTS[locale].notFound, '/words', WORD_TEXTS[locale].back],
      ['/learn/course/gone', t.learn.courseNotFound, '/learn', t.learn.backToLearn],
      ['/learn/topic/gone', t.learn.topicNotFound, '/learn', t.learn.backToLearn],
      ['/learn/topic/gone/quiz', t.learn.topicNotFound, '/learn', t.learn.backToLearn],
      ...['', '/map', '/cheatsheet', '/recall', '/print'].map((x) => [`/lectures/gone${x}`, ...lecture]),
    ]) {
      await page.goto(path);
      const heading = page.getByRole('heading', { level: 1, name: message });
      await expect(heading).toBeVisible();
      expect(await hasHorizontalOverflow(page)).toBe(false);
      await expect(heading.locator('..').getByRole('link', { name: back, exact: true })).toHaveAttribute('href', to);
    }
    expect(await violations(page)).toEqual([]);
    await page.getByRole('heading', { level: 1 }).locator('..').getByRole('link').click();
    await expect(page).toHaveURL(/\/lectures$/);
  });
}
