import type { Page } from '@playwright/test';
import { test, expect, onboard, hasHorizontalOverflow, openTool } from './fixtures';
import { en } from '../../src/i18n/en';

const line = (speaker: number, text: string, chapter = '') => ({ speaker, text, chapter });
const SCRIPT = {
  title: 'Black holes, explained',
  hosts: [{ name: 'Maya', role: 'Curious host' }, { name: 'Sam', role: 'Physicist' }],
  lines: [
    line(0, 'Sam, what actually is a black hole?', 'The basics'),
    line(1, 'It is a place where gravity is so strong that not even light can escape.'),
    line(0, 'So it is like a cosmic vacuum cleaner?'),
    line(1, 'Not quite. It does not suck things in from far away.'),
    line(0, 'How do they form?', 'How they form'),
    line(1, 'When a huge star runs out of fuel, its core collapses.'),
    line(0, 'And that collapse makes the black hole?'),
    line(1, 'Exactly. Let us recap: strong gravity, no light escapes, born from collapsing stars.'),
  ],
};

const mockAi = async (page: Page) => {
  const calls: Record<string, { input: Record<string, unknown> }[]> = {};
  await page.route('**/api/ai/*', async (route) => {
    const op = new URL(route.request().url()).pathname.split('/').pop()!;
    (calls[op] ??= []).push(route.request().postDataJSON());
    if (op === 'podcastScript') return route.fulfill({ json: { data: SCRIPT } });
    if (op === 'tutor') return route.fulfill({ headers: { 'Content-Type': 'text/event-stream' }, body: 'data: {"text":"A black hole does not suck things in from afar."}\n\ndata: [DONE]\n\n' });
    return route.fulfill({ status: 404, json: { error: 'Unknown operation.' } });
  });
  return calls;
};

test('make an episode, follow the transcript, jump chapters and ask about a line', async ({ page, isMobile }) => {
  const calls = await mockAi(page);
  await onboard(page);
  if (isMobile) await openTool(page, en, '/podcasts');
  else await page.getByRole('link', { name: 'Podcasts', exact: true }).first().click();
  await page.getByRole('button', { name: 'How do black holes form?' }).click();

  await expect(page.getByRole('heading', { level: 1, name: 'Black holes, explained' })).toBeVisible();
  expect(calls.podcastScript[0].input).toEqual({ source: { prompt: 'How do black holes form?' }, length: 'short', style: 'chat' });
  await expect(page.getByTestId('player').getByText('Maya · Sam')).toBeAttached();
  await expect(page.getByTestId('player').getByText('Sam, what actually is a black hole?')).toBeVisible();

  // Chapters jump through the transcript.
  await page.getByRole('navigation', { name: 'Chapters' }).getByRole('button', { name: /How they form/ }).click();
  await expect(page.getByRole('slider')).toHaveValue('4');
  await page.getByRole('button', { name: 'Pause' }).click();
  await page.getByRole('button', { name: 'Previous chapter' }).click();
  await expect(page.getByRole('slider')).toHaveValue('0');

  // Ask about a specific line.
  await page.getByRole('button', { name: 'Ask about this' }).nth(3).click();
  await page.getByRole('button', { name: 'Is that always true?' }).click();
  await expect(page.getByText('A black hole does not suck things in from afar.')).toBeVisible();
  const material = (calls.tutor[0].input as { material: { kind: string; focus: string } }).material;
  expect(material.kind).toBe('podcast');
  expect(material.focus).toContain('Sam: Not quite.');

  await page.getByRole('link', { name: 'Podcasts' }).filter({ visible: true }).first().click();
  await expect(page.getByRole('link', { name: /Black holes, explained/ })).toBeVisible();
});

test('a lecture can be turned into a podcast', async ({ page }) => {
  const calls = await mockAi(page);
  await page.route('**/api/ai/lectureNotes', (r) => r.fulfill({ json: { data: {
    title: 'Stars', summary: 'Stars live and die.', sections: [{ heading: 'Life', points: ['Stars fuse hydrogen.'] }], keyTerms: [], reminders: [],
  } } }));
  await onboard(page);
  await page.goto('/lectures/new');
  await page.getByRole('radio', { name: 'Document' }).click();
  await page.getByRole('button', { name: 'Or paste text' }).click();
  await page.getByPlaceholder('Paste the lecture text here…').fill('Stars are born in clouds of gas. They fuse hydrogen into helium for billions of years, and the biggest ones end as black holes.');
  await page.getByRole('button', { name: 'Create lecture' }).click();
  await expect(page.getByText('Stars fuse hydrogen.')).toBeVisible();
  await page.locator('a[href^="/podcasts?lecture="]:visible').click();
  await expect(page.getByText('From:')).toBeVisible();
  await page.getByRole('button', { name: 'Make the episode' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Black holes, explained' })).toBeVisible();
  const source = calls.podcastScript[0].input.source as { lecture: { title: string; text: string } };
  expect(source.lecture.title).toBe('Stars');
  expect(source.lecture.text).toContain('fuse hydrogen into helium');
});

test('podcasts fit a phone in Hebrew', async ({ page }) => {
  await mockAi(page);
  await onboard(page, { hebrew: true });
  await page.goto('/podcasts');
  await page.getByRole('button', { name: 'מה זה אינפלציה?' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Black holes, explained' })).toBeVisible();
  expect(await hasHorizontalOverflow(page)).toBe(false);
});

// ── The conversation: styles, pauses, time to think ─────────────────────────

const example = async (page: Page, line: string) => {
  await page.goto('/podcasts/example');
  await page.getByRole('button', { name: `Play from here: ${line}` }).click();
  return page.getByTestId('player');
};

test('a student picks the style and the length of an episode', async ({ page }) => {
  const calls = await mockAi(page);
  await onboard(page);
  await page.goto('/podcasts');
  await page.locator('#media-prompt').fill('Should Pluto be a planet?');
  await page.getByRole('radio', { name: 'Debate' }).click();
  await expect(page.getByText('Two sides, real arguments, and what to write in a test.')).toBeVisible();
  await page.getByRole('radio', { name: '9 min' }).click();
  await page.getByRole('button', { name: 'Make the episode' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Black holes, explained' })).toBeVisible();
  expect(calls.podcastScript[0].input).toEqual({ source: { prompt: 'Should Pluto be a planet?' }, length: 'long', style: 'debate' });
});

test('the example episode asks the listener, waits, and ends with what to remember', async ({ page }) => {
  await onboard(page);
  await page.goto('/podcasts');
  await page.getByRole('link', { name: 'Listen to an example' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Why rereading feels so good' })).toBeVisible();
  await page.getByLabel('Speed').selectOption('2');

  // The hosts ask; the episode leaves silence, and a student who is ready can go on at once.
  const player = await example(page, 'Then they came back a week later.');
  await expect(player.getByText('Your turn. What do you think?')).toBeVisible({ timeout: 8000 });
  await expect(player.getByText('You, listening: who’s ahead now, and why?')).toBeVisible();
  // The host who asked reacts to the answer that was picked, then the episode goes on by itself.
  await player.getByRole('button', { name: 'Still the readers' }).click();
  await expect(player.getByText('So you and Maya are on the same team.')).toBeVisible();
  await expect(player.getByRole('button', { name: 'Pause', exact: true })).toBeVisible();
  await expect(player.getByText('I have a bad feeling that it flipped.')).toBeVisible({ timeout: 8000 });
  await expect(player.getByText('Your answer: Still the readers')).toBeVisible();
  await expect(player.getByLabel('Not quite')).toBeVisible();

  await page.getByRole('button', { name: 'Play from here: I closed the page first.' }).click();
  // First from memory, then the main points to compare with.
  await expect(player.getByRole('heading', { name: 'What stuck?' })).toBeVisible({ timeout: 8000 });
  await expect(player.getByRole('listitem')).toHaveCount(0);
  await player.getByRole('button', { name: 'Show the main points' }).click();
  await expect(player.getByRole('heading', { name: 'Worth remembering' })).toBeVisible();
  await expect(player.getByText('Close the book and say what you remember.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Make your own episode' })).toBeVisible();
});

test('whoever only listens hears the pause, and the keyboard can answer', async ({ page }) => {
  await onboard(page);
  await page.clock.install();
  const player = await example(page, 'Then they came back a week later.');
  const turn = player.getByText('Your turn. What do you think?');
  await expect(async () => { await page.clock.runFor(1000); await expect(turn).toBeVisible({ timeout: 50 }); }).toPass({ timeout: 20_000 });
  await page.clock.runFor(10_000);
  await expect(player.getByText('I have a bad feeling that it flipped.')).toBeVisible();

  await page.getByRole('button', { name: 'Play from here: Then they came back a week later.' }).click();
  await expect(async () => { await page.clock.runFor(1000); await expect(turn).toBeVisible({ timeout: 50 }); }).toPass({ timeout: 20_000 });
  await page.locator('h1').click();
  await page.keyboard.press('1');
  await expect(turn).toBeHidden();
  // Pausing the reaction waits at the line after it.
  await player.getByRole('button', { name: 'Pause', exact: true }).click();
  await expect(player.getByText('I have a bad feeling that it flipped.')).toBeVisible();
  await expect(player.getByRole('button', { name: 'Play', exact: true })).toBeVisible();
});

for (const [locale, line] of [['he', 'שאלה אליכם, המאזינים'], ['ar', 'فكّروا أنتم أيضًا'], ['ru', 'И последний вопрос, для всех']] as const) {
  test(`answering fits a small phone (${locale})`, async ({ page }) => {
    await page.setViewportSize({ width: 340, height: 720 });
    await onboard(page, { locale });
    await page.goto('/podcasts/example');
    await page.getByRole('listitem').getByRole('button').filter({ hasText: line }).first().click();
    await expect(page.getByTestId('player').getByRole('group').getByRole('button')).toHaveCount(3, { timeout: 15_000 });
    expect(await hasHorizontalOverflow(page)).toBe(false);
  });
}

test('the podcast remembers the place and the speed, and the keyboard works', async ({ page }) => {
  await onboard(page);
  await example(page, 'Four times, Maya.');
  await page.getByLabel('Speed').selectOption('1.25');
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  await page.locator('h1').click();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('slider')).toHaveValue('4');
  await page.reload();
  await expect(page.getByRole('slider')).toHaveValue('4');
  await expect(page.getByLabel('Speed')).toHaveValue('1.25');
});

test('the sleep timer stops at the end of the chapter, never in the middle of a line', async ({ page }) => {
  await onboard(page);
  await page.goto('/podcasts/example');
  await page.getByLabel('Stop playing after').selectOption('chapter');
  await page.getByLabel('Speed').selectOption('2');
  await page.getByRole('slider').fill('6'); // the last line of the first chapter
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await expect(page.getByText('Stopped by the sleep timer.')).toBeVisible({ timeout: 8000 });
  await expect(page.getByRole('slider')).toHaveValue('7');
  await expect(page.getByRole('button', { name: 'Play', exact: true })).toBeVisible();
});

test('an episode saved before styles and pauses existed still plays', async ({ page }) => {
  await onboard(page);
  await page.evaluate((script) => localStorage.setItem('bw.media', JSON.stringify([{ id: 'old', kind: 'podcast', title: 'Old one', origin: { type: 'prompt', label: 'x' }, locale: 'en', created_at: '2026-01-01', script }])), SCRIPT);
  await page.goto('/podcasts/old');
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await expect(page.getByRole('slider')).not.toHaveValue('0', { timeout: 8000 });
});

for (const [lang, width] of [['he', 390], ['ar', 320], ['ru', 820]] as const) {
  test(`the example episode fits the screen (${lang}, ${width}px)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await onboard(page);
    await page.evaluate((l) => { localStorage.setItem('bw.locale', l); const p = JSON.parse(localStorage.getItem('bw.demoProfile')!); localStorage.setItem('bw.demoProfile', JSON.stringify({ ...p, locale: l })); }, lang);
    await page.goto('/podcasts');
    await page.locator('a[href="/podcasts/example"]').click();
    const max = Number(await page.getByRole('slider').getAttribute('max'));
    for (let i = 0; i <= max; i += 3) { await page.getByRole('slider').fill(String(i)); expect(await hasHorizontalOverflow(page)).toBe(false); }
  });
}
