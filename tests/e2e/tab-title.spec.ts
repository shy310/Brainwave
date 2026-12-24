import { test, expect, onboard } from './fixtures';
import { en } from '../../src/i18n/en';
import { he } from '../../src/i18n/he';

test('the tab says which page it is, in the student\'s language', async ({ page }) => {
  await onboard(page);
  await page.goto('/');
  await expect(page).toHaveTitle('BrainWave'); // Home greets by name: not for the tab
  for (const [path, title] of [['/play', en.game.title], ['/play/luck', en.game.luck.name], ['/settings', en.settings.title], ['/nothing-here', en.notFound.title]]) {
    await page.goto(path);
    await expect(page).toHaveTitle(`${title} · BrainWave`);
  }
});

test('every page has a name of its own', async ({ page }) => {
  await onboard(page);
  const seen = new Map<string, string>();
  for (const path of ['/learn', '/tutor', '/tutor/code', '/tutor/math', '/grader', '/practice', '/search', '/exams', '/calendar', '/groups', '/lectures', '/lectures/new', '/lectures/review', '/lectures/schedule', '/essays', '/words', '/videos', '/videos/example', '/podcasts']) {
    await page.goto(path);
    await expect(page, path).toHaveTitle(/.+ · BrainWave$/);
    const title = await page.title();
    expect(seen.get(title), `${path} is called the same as another page: ${title}`).toBeUndefined();
    seen.set(title, path);
  }
});

test('it follows a tap and the language', async ({ page }) => {
  await onboard(page, { locale: 'he' });
  await page.goto('/play');
  await expect(page).toHaveTitle(`${he.game.title} · BrainWave`);
  await page.locator('a[href="/play/luck"]').click();
  await expect(page).toHaveTitle(`${he.game.luck.name} · BrainWave`);
  await page.goBack();
  await expect(page).toHaveTitle(`${he.game.title} · BrainWave`);
});
