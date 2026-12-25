import type { Page } from '@playwright/test';
import { test, expect, onboard, hasHorizontalOverflow } from './fixtures';
import { seed } from './lecture-words-seed';
import { RETRY_TEXTS } from '../../src/features/learn/retryTexts';
import { en } from '../../src/i18n/en';
import { he } from '../../src/i18n/he';
import { ar } from '../../src/i18n/ar';
import { ru } from '../../src/i18n/ru';

const DICT = { en, he, ar, ru };
const q = (prompt: string, right: string) => ({ kind: 'choice', prompt, options: [right, 'B', 'C'], correctIndex: 0, answer: right, accepted: [], check: '', hint: '', explanation: 'Because.' });

/** A lecture with nine parts and a quiz; the student already missed one question here and one elsewhere. */
const store = async (page: Page, locale: keyof typeof DICT) => {
  const s = seed(locale);
  const headings = s.lecture.segments.map((x) => x.text.split(' ').slice(0, 5).join(' ')).concat(['Part 8', 'Part 9', 'Part 10']);
  const lecture = { ...s.lecture, notes: { ...s.lecture.notes, sections: headings.map((heading) => ({ heading, points: ['A point.'] })) }, quiz: { questions: [q('What slows the box down?', 'Friction')] } };
  const miss = (key: string, lectureId: string, prompt: string) => ({ key, lectureId, question: q(prompt, 'Right'), wrong: 1, streak: 0, lastWrong: 1, resolved: false });
  await page.evaluate(([l, m]) => { localStorage.setItem('bw.lectures', JSON.stringify([l])); localStorage.setItem('bw.mistakes', JSON.stringify(m)); },
    [lecture, { a: miss('a', 'lec1', 'Which way does friction pull?'), b: miss('b', 'other', 'Not from here?') }] as const);
  return { headings, script: s.media[0].script };
};
const mock = async (page: Page, script: unknown) => {
  const asked: { focus?: { parts: string[]; wrong: { question: string }[]; wish: string } }[] = [];
  await page.route('**/api/ai/podcastScript', (route) => {
    asked.push((route.request().postDataJSON() as { input: { source: (typeof asked)[number] } }).input.source);
    return route.fulfill({ json: { data: script } });
  });
  return asked;
};

for (const locale of ['en', 'he', 'ar', 'ru'] as const) {
  test(`choose the parts, the mistakes or your own words (${locale})`, async ({ page }) => {
    const t = DICT[locale], tf = t.mediaFocus;
    await onboard(page, { locale });
    const { headings, script } = await store(page, locale);
    const asked = await mock(page, script);
    await page.goto('/podcasts?lecture=lec1');

    const group = page.getByRole('group', { name: tf.title });
    await expect(group.getByRole('button', { name: tf.whole })).toHaveAttribute('aria-pressed', 'true');
    // The rest of a long list is one tap away.
    await expect(group.getByRole('button', { name: headings.at(-1)! })).toHaveCount(0);
    await group.getByRole('button', { name: tf.more(headings.length - 6) }).click();
    await group.getByRole('button', { name: headings.at(-1)! }).click();
    await group.getByRole('button', { name: tf.wrong(1) }).click();
    await expect(group.getByRole('button', { name: tf.whole })).toHaveAttribute('aria-pressed', 'false');
    await page.getByRole('textbox', { name: tf.wish }).fill('football');
    expect(await hasHorizontalOverflow(page)).toBe(false);

    await page.getByRole('button', { name: t.podcasts.create, exact: true }).click();
    await expect(page.getByTestId('player')).toBeVisible();
    expect(asked[0].focus).toEqual({ parts: [headings.at(-1)], wrong: [{ question: 'Which way does friction pull?', answer: 'Right' }], wish: 'football' });
    // The episode says what it is about.
    await expect(page.getByText(` · ${headings.at(-1)}`).first()).toBeVisible();
  });
}

test('from a quiz with a mistake straight to an episode about it', async ({ page }) => {
  await onboard(page);
  const { script } = await store(page, 'en');
  const asked = await mock(page, script);
  await page.goto('/lectures/lec1');
  await page.getByRole('radio', { name: en.lectures.tabsView.quiz }).click();
  await page.getByRole('radiogroup', { name: en.quiz.yourAnswer }).getByRole('radio').filter({ hasNotText: 'Friction' }).first().click();
  await page.getByRole('button', { name: en.quiz.check }).click();
  await page.getByRole('button', { name: RETRY_TEXTS.en.show }).click();
  await page.getByRole('button', { name: new RegExp(`^${en.quiz.finish}`) }).click();
  await page.getByRole('link', { name: en.mediaFocus.hear }).click();
  await expect(page.getByRole('button', { name: en.mediaFocus.wrong(2) })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: en.podcasts.create, exact: true }).click();
  await expect(page.getByTestId('player')).toBeVisible();
  expect(asked[0].focus?.wrong.map((w) => w.question).sort()).toEqual(['What slows the box down?', 'Which way does friction pull?']);
});

test('nothing chosen asks for the whole lecture; a lecture that is gone says so', async ({ page }) => {
  await onboard(page);
  const { script } = await store(page, 'en');
  const asked = await mock(page, script);
  await page.goto('/podcasts?lecture=lec1');
  await page.getByRole('button', { name: en.podcasts.create, exact: true }).click();
  await expect(page.getByTestId('player')).toBeVisible();
  expect(asked[0].focus).toBeUndefined();
  await page.goto('/videos?lecture=nope');
  await expect(page.getByText(en.lectures.notFound)).toBeVisible();
  await expect(page.getByLabel(en.videos.promptLabel)).toBeVisible();
});
