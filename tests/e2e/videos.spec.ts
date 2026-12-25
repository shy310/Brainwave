import type { Page } from '@playwright/test';
import { test, expect, onboard, hasHorizontalOverflow, openTool } from './fixtures';
import { en } from '../../src/i18n/en';

const sc = (over: Record<string, unknown>) => ({ kind: 'title', heading: 'H', items: [], latex: '', fn: '', xMin: -5, xMax: 5, narration: 'Hello.', ...over });
const SCRIPT = {
  title: 'Parabolas in two minutes',
  scenes: [
    sc({ kind: 'title', heading: 'Meet the parabola', items: ['The shape of a thrown ball'], narration: 'Throw a ball and watch its path. That curve is a parabola.' }),
    sc({ kind: 'equation', heading: 'The simplest parabola', latex: 'y = x^2', narration: 'The simplest one is y equals x squared.' }),
    sc({ kind: 'graph', heading: 'Its graph', fn: 'x^2', xMin: -3, xMax: 3, narration: 'Here is its graph. The lowest point is called the vertex.' }),
    sc({ kind: 'summary', heading: 'Remember', items: ['U-shaped curve', 'Lowest point: the vertex'], narration: 'A parabola is U-shaped. Its lowest point is the vertex.' }),
  ],
};

const mockAi = async (page: Page) => {
  const calls: Record<string, { input: Record<string, unknown> }[]> = {};
  await page.route('**/api/ai/*', async (route) => {
    const op = new URL(route.request().url()).pathname.split('/').pop()!;
    (calls[op] ??= []).push(route.request().postDataJSON());
    if (op === 'videoScript') return route.fulfill({ json: { data: SCRIPT } });
    if (op === 'tutor') return route.fulfill({ headers: { 'Content-Type': 'text/event-stream' }, body: 'data: {"text":"The vertex is where the curve turns."}\n\ndata: [DONE]\n\n' });
    return route.fulfill({ status: 404, json: { error: 'Unknown operation.' } });
  });
  return calls;
};

test('make a video from a request, play it, jump scenes and ask about a moment', async ({ page, isMobile }) => {
  const calls = await mockAi(page);
  await onboard(page);
  if (isMobile) await openTool(page, en, '/videos');
  else await page.getByRole('link', { name: 'Video lessons', exact: true }).first().click();
  await page.getByLabel('What do you want to learn?').fill('parabolas');
  await page.getByRole('radio', { name: /Longer/ }).click();
  await page.getByRole('button', { name: 'Make the video' }).click();

  await expect(page.getByRole('heading', { level: 1, name: 'Parabolas in two minutes' })).toBeVisible();
  expect(calls.videoScript[0].input).toEqual({ source: { prompt: 'parabolas' }, length: 'long' });
  await expect(page.getByTestId('stage').getByText('Meet the parabola')).toBeVisible();

  // Play: captions show the narration sentence by sentence.
  await page.getByRole('button', { name: 'Start the lesson' }).click();
  await expect(page.locator('p', { hasText: 'Throw a ball and watch its path.' }).first()).toBeVisible();
  await page.getByRole('button', { name: 'Pause' }).click();

  await page.getByRole('button', { name: 'Next scene' }).click();
  const stage = page.getByTestId('stage');
  await expect(stage.getByRole('heading', { name: 'The simplest parabola' })).toBeVisible();
  await expect(stage.locator('.katex')).toBeVisible();
  await page.getByRole('button', { name: 'Next scene' }).click();
  await expect(stage.getByRole('img', { name: 'y = x^2' }).locator('path')).toHaveCount(1);

  await page.getByRole('button', { name: 'Ask about this moment' }).click();
  await page.getByRole('button', { name: 'Give me another example' }).click();
  await expect(page.getByText('The vertex is where the curve turns.')).toBeVisible();
  const material = (calls.tutor[0].input as { material: { focus: string } }).material;
  expect(material.focus).toContain('Its graph');

  // Saved and listed.
  await page.getByRole('link', { name: 'Video lessons' }).filter({ visible: true }).first().click();
  // Twice: it was stopped halfway, so it also stands on top to go on with.
  await expect(page.getByRole('link', { name: /Parabolas in two minutes/ })).toHaveCount(2);
});

test('a topic page opens the video maker for that topic', async ({ page }) => {
  const calls = await mockAi(page);
  await onboard(page);
  await page.goto('/learn/topic/math-h1-t1');
  await page.getByRole('link', { name: 'Watch a video lesson' }).click();
  await expect(page.getByText('Quadratic Equations', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Make the video' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Parabolas in two minutes' })).toBeVisible();
  expect(calls.videoScript[0].input.source).toEqual({ topicId: 'math-h1-t1' });
});

test('the video player fits a phone in Hebrew', async ({ page }) => {
  await mockAi(page);
  await onboard(page, { hebrew: true });
  await page.goto('/videos');
  await page.getByRole('button', { name: 'מה זו נגזרת?' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Parabolas in two minutes' })).toBeVisible();
  await page.getByRole('button', { name: 'לסצנה הבאה' }).click();
  await expect(page.getByTestId('stage').getByRole('heading', { name: 'The simplest parabola' })).toBeVisible();
  expect(await hasHorizontalOverflow(page)).toBe(false);
});

test('on a phone, captions sit under the video so they are readable and never cover the slide', async ({ page }) => {
  await mockAi(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await onboard(page);
  await page.goto('/videos');
  await page.getByLabel('What do you want to learn?').fill('parabolas');
  await page.getByRole('button', { name: 'Make the video' }).click();
  await page.getByRole('button', { name: 'Start the lesson' }).click();
  const caption = page.locator('p', { hasText: 'Throw a ball and watch its path.' }).first();
  await expect(caption).toBeVisible();
  const frame = await page.getByTestId('stage').boundingBox();
  const box = await caption.boundingBox();
  expect(box!.y).toBeGreaterThanOrEqual(frame!.y + frame!.height); // below the picture, not on it
  expect(parseFloat(await caption.evaluate((el) => getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(14);
});

// ── The lesson engine, with the example lesson that comes with the app ──────

const lineOf = (page: Page, text: string) => page.locator('details p button', { hasText: text }).first();
const openParts = (page: Page, name = 'What’s said, part by part') => page.locator('summary', { hasText: name }).click();

test('a new student can watch an example: things appear when they are said, and the lesson waits at a question', async ({ page }) => {
  await onboard(page);
  await page.goto('/videos');
  await page.getByRole('link', { name: 'Watch an example' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'What does a speedometer measure?' })).toBeVisible();
  const stage = page.getByTestId('stage');
  await page.getByRole('button', { name: 'Start the lesson' }).click();
  await expect(stage.locator('svg[data-icon]')).toHaveCount(0); // the car comes with the word "sixty"
  await expect(stage.locator('svg[data-icon]')).toBeVisible();

  // Jump to the end of the question: the lesson stops there and waits.
  await openParts(page);
  await page.getByLabel('Speed').selectOption('2');
  await lineOf(page, 'If the gap keeps shrinking').click();
  await expect(page.getByRole('button', { name: 'Play', exact: true })).toBeVisible({ timeout: 9000 });
  await page.waitForTimeout(1200);
  await expect(stage.getByText('Which speed are we closing in on?')).toBeVisible();

  // A wrong answer explains why it is tempting; the right one leads on.
  await stage.getByRole('button', { name: '0', exact: true }).click();
  await expect(stage.getByText('It is tempting, because the gap goes to zero.')).toBeVisible();
  await stage.getByRole('button', { name: '4', exact: true }).click();
  await expect(stage.getByText('That’s it.')).toBeVisible();
  await stage.getByRole('button', { name: 'Go on' }).click();
  await expect(stage.getByRole('heading', { name: 'Speed is steepness' })).toBeVisible();

  // The end: what to do next, with the takeaways still on the board.
  await lineOf(page, 'Your dashboard has been doing calculus').click();
  await expect(page.getByText('That’s the whole idea.')).toBeVisible({ timeout: 12_000 });
  await expect(stage.getByText('Shrink the gap, and the average speed')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Make your own lesson' })).toBeVisible();
});

test('the lesson remembers where the student stopped, and the keyboard moves through it', async ({ page }) => {
  await onboard(page);
  await page.goto('/videos/example');
  await openParts(page);
  await lineOf(page, 'The ruler tips up').click();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('details [aria-current]')).toContainText('Further on it is steeper');
  await page.getByLabel('Position in the lesson').press('ArrowLeft');
  await expect(page.locator('details [aria-current]')).toContainText('The ruler tips up');
  await page.reload();
  await page.getByRole('button', { name: /Carry on from \d:\d\d/ }).click();
  await expect(page.getByTestId('stage').getByRole('heading', { name: 'Speed is steepness' })).toBeVisible();
});

test('on an iPhone, full screen fills the window and can be left again', async ({ page }) => {
  await page.addInitScript(() => { Object.defineProperty(Element.prototype, 'requestFullscreen', { value: undefined, configurable: true }); });
  await onboard(page);
  await page.goto('/videos/example');
  await page.getByRole('button', { name: 'Full screen' }).click();
  const box = await page.getByTestId('stage').locator('xpath=../..').boundingBox();
  expect(box!.width).toBe(page.viewportSize()!.width);
  expect(box!.height).toBe(page.viewportSize()!.height);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Full screen' })).toBeVisible();
});

for (const [lang, width, path] of [['en', 320, 'example-debt'], ['he', 390, 'example-debt'], ['ar', 820, 'example-debt'], ['ru', 360, 'example-debt'], ['en', 320, 'example-half'], ['he', 390, 'example-half'], ['ar', 820, 'example-half'], ['ru', 360, 'example-half'], ['en', 320, 'example-coin'], ['he', 390, 'example-coin'], ['ar', 820, 'example-coin'], ['ru', 360, 'example-coin'], ['en', 320, 'example-pill'], ['he', 390, 'example-pill'], ['ar', 820, 'example-pill'], ['ru', 360, 'example-pill'], ['en', 320, 'example-tickets'], ['he', 390, 'example-tickets'], ['ar', 320, 'example-tickets'], ['ru', 820, 'example-tickets'], ['en', 320, 'example-hum'], ['he', 390, 'example-hum'], ['ar', 820, 'example-hum'], ['ru', 360, 'example-hum'], ['en', 320, 'example-night'], ['he', 390, 'example-night'], ['ar', 820, 'example-night'], ['ru', 360, 'example-night'], ['en', 320, 'example'], ['he', 390, 'example'], ['ar', 390, 'example'], ['ru', 820, 'example'], ['en', 820, 'example-corner'], ['he', 320, 'example-corner'], ['ar', 1280, 'example-corner'], ['ru', 360, 'example-corner'], ['en', 390, 'example-summer'], ['he', 820, 'example-summer'], ['ar', 320, 'example-summer'], ['ru', 390, 'example-summer'], ['en', 320, 'example-flame'], ['he', 390, 'example-flame'], ['ar', 820, 'example-flame'], ['ru', 1280, 'example-flame'], ['en', 320, 'example-loop'], ['he', 390, 'example-loop'], ['ar', 1280, 'example-loop'], ['ru', 820, 'example-loop'], ['en', 390, 'example-lights'], ['he', 320, 'example-lights'], ['ar', 820, 'example-lights'], ['ru', 360, 'example-lights'], ['en', 320, 'example-push'], ['he', 390, 'example-push'], ['ar', 820, 'example-push'], ['ru', 360, 'example-push'], ['en', 320, 'example-six'], ['he', 390, 'example-six'], ['ar', 820, 'example-six'], ['ru', 360, 'example-six'], ['en', 320, 'example-peas'], ['he', 390, 'example-peas'], ['ar', 820, 'example-peas'], ['ru', 360, 'example-peas'], ['en', 320, 'example-heart'], ['he', 390, 'example-heart'], ['ar', 820, 'example-heart'], ['ru', 360, 'example-heart'], ['en', 320, 'example-moon'], ['he', 390, 'example-moon'], ['ar', 320, 'example-moon'], ['ru', 820, 'example-moon'], ['en', 390, 'example-seasons'], ['he', 320, 'example-seasons'], ['ar', 820, 'example-seasons'], ['ru', 320, 'example-seasons'], ['en', 320, 'example-walk'], ['he', 390, 'example-walk'], ['ar', 820, 'example-walk'], ['ru', 360, 'example-walk']] as const) {
  test(`every picture of ${path} fits the stage (${lang}, ${width}px)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await onboard(page);
    await page.evaluate((l) => { localStorage.setItem('bw.locale', l); const p = JSON.parse(localStorage.getItem('bw.demoProfile')!); localStorage.setItem('bw.demoProfile', JSON.stringify({ ...p, locale: l })); }, lang);
    await page.goto(`/videos/${path}`);
    await page.locator('summary').last().click();
    const lines = page.locator('details p button');
    const n = await lines.count();
    expect(n).toBeGreaterThan(15);
    for (let i = 0; i < n; i++) {
      await lines.nth(i).evaluate((el) => (el as HTMLElement).click());
      await page.waitForTimeout(60);
      // Nothing readable may stick out of the picture.
      const out = await page.getByTestId('stage').evaluate((el) => {
        const s = el.getBoundingClientRect();
        return [...el.querySelectorAll('h3, li, p, button, pre, .katex, [dir="auto"], [data-testid="variables"]')].filter((x) => { const r = x.getBoundingClientRect(); return r.width && (r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 1 || r.bottom > s.bottom + 1); }).map((x) => x.textContent);
      });
      expect(out, `sentence ${i + 1}`).toEqual([]);
    }
    expect(await hasHorizontalOverflow(page)).toBe(false);
  });
}

test('geometry: the figure grows, and stays in sight while the student counts on it', async ({ page }) => {
  await onboard(page);
  await page.goto('/videos/example');
  await page.getByRole('link', { name: /tape measure/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'How can a tape measure check an angle?' })).toBeVisible();
  const stage = page.getByTestId('stage');
  await page.locator('summary').last().click();
  await lineOf(page, 'Exactly five metres').click();
  await expect(stage.getByText('5 m', { exact: true })).toBeVisible();
  await lineOf(page, 'The long side gets a square too').click();
  await expect(stage.getByText('16', { exact: true })).toBeVisible();
  await expect(stage.getByText('5 m', { exact: true })).toBeHidden();
  await lineOf(page, 'How many tiles does it hold').click();
  await expect(stage.getByTestId('question-picture')).toBeVisible();
  // Five rows of five: the green square's tiles are there to count.
  await expect(stage.getByTestId('question-picture').locator('g[stroke="#6fe0a8"] path')).toHaveCount(4);
  await stage.getByRole('button', { name: '20', exact: true }).click();
  await expect(stage.getByText('Twenty is the way around the square')).toBeVisible();
  await stage.getByRole('button', { name: '25', exact: true }).click();
  await expect(stage.getByText('Five rows of five make twenty-five.')).toBeVisible();
  // The next question is about something else, so the old drawing is gone.
  await lineOf(page, 'What must the tape show across').click();
  await expect(stage.getByRole('button', { name: '10 m' })).toBeVisible();
  await expect(stage.getByTestId('question-picture')).toHaveCount(0);
});

test('chemistry: the atoms are counted, the student finds the mistake, and every atom gets a new place', async ({ page }) => {
  await onboard(page);
  await page.goto('/videos/example-flame');
  const stage = page.getByTestId('stage'), count = stage.getByTestId('count');
  await page.locator('summary').last().click();
  await lineOf(page, 'Where would the third one come from').click();
  await expect(count.getByRole('listitem')).toHaveText(['C1=1', 'H42', 'O23']);
  await expect(count.getByLabel('≠')).toHaveCount(2);
  await lineOf(page, 'Something has to change').click();
  // The picture stays, so the answer can be found by counting.
  await expect(stage.getByTestId('question-picture').getByLabel('≠')).toHaveCount(2);
  await stage.getByRole('button', { name: /H₄O/ }).click();
  await expect(stage.getByText('The small number says what a thing is')).toBeVisible();
  await stage.getByRole('button', { name: /2 H₂O/ }).click();
  await expect(stage.getByText('Water stays water.')).toBeVisible();
  await lineOf(page, 'None is made, and none is lost').click();
  await expect(count.getByRole('listitem')).toHaveText(['C1=1', 'H4=4', 'O4=4']);
  // Nine atoms went in, and the same nine come out.
  await expect(stage.locator('[data-testid="moved"] circle')).toHaveCount(9);
});

test('physics: the student predicts, and the circuit shows what really happens', async ({ page }) => {
  await onboard(page);
  await page.goto('/videos/example-lights');
  const stage = page.getByTestId('stage'), light = (name: string) => stage.locator(`[data-testid="bulb"][data-part="${name}"]`);
  await page.locator('summary').last().click();
  await lineOf(page, 'It does not eat the current').click();
  await expect(stage.getByTestId('battery-amps')).toHaveText('0.6 A');
  await expect(stage.getByTestId('amps-a')).toHaveText('0.6 A');
  await expect(light('A')).toHaveAttribute('data-light', '1.00');
  await lineOf(page, 'three for each').click();
  await expect(stage.getByTestId('volts-b')).toHaveText('3 V');
  // A quarter of the power each, and the same for both.
  await expect(light('A')).toHaveAttribute('data-light', '0.50');
  await expect(light('B')).toHaveAttribute('data-light', '0.50');
  await lineOf(page, 'What happens to bulb A').click();
  await expect(stage.getByTestId('question-picture').getByTestId('circuit')).toBeVisible();
  await stage.getByRole('button', { name: /they share the current/ }).click();
  await expect(stage.getByText('That would be true if the battery always gave the same current')).toBeVisible();
  await stage.getByRole('button', { name: /As bright as/ }).click();
  await lineOf(page, 'More paths, more current').click();
  await expect(stage.getByTestId('battery-amps')).toHaveText('1.2 A');
  await expect(light('A')).toHaveAttribute('data-light', '1.00');
  // Twice the current runs twice as fast.
  expect(await stage.getByTestId('current').evaluateAll((all) => all.map((x) => x.getAttribute('data-speed')))).toEqual(['1.00', '0.50', '0.50', '1.00']);
  await lineOf(page, 'nothing is wrong with it').click();
  await expect(stage.getByTestId('current')).toHaveCount(0);
  await expect(light('A')).toHaveAttribute('data-light', '0.00');
  await lineOf(page, 'Its own way round is still whole').click();
  await expect(light('A')).toHaveAttribute('data-light', '1.00');
  await expect(light('B')).toHaveAttribute('data-light', '0.00');
});

test('programming: the program runs with the voice, waits for a prediction, and goes on', async ({ page }) => {
  await onboard(page);
  await page.goto('/videos/example-loop');
  const stage = page.getByTestId('stage'), vars = stage.getByTestId('variables').locator('[data-changed]'), on = stage.locator('code[data-on]');
  await page.locator('summary').last().click();
  await lineOf(page, 'Three prices, and a total').click();
  await expect(vars).toHaveText(['total0']);
  // Read before it runs: the line lights up, and nothing has changed yet.
  await lineOf(page, 'Read it from the right').click();
  await expect(on).toHaveText(/^4\s+total = total \+ price/);
  await expect(vars).toHaveText(['price3']);
  await lineOf(page, 'Only then put the answer back').click();
  await expect(vars).toHaveText(['total0 →3']);
  await lineOf(page, 'What will the total be').click();
  await expect(stage.getByTestId('question-picture').getByTestId('variables')).toContainText('total3');
  await stage.getByRole('button', { name: '5', exact: true }).click();
  await expect(stage.getByText('takes what is already in the total')).toBeVisible();
  await stage.getByRole('button', { name: '8', exact: true }).click();
  await expect(stage.getByText('That is how a total grows.')).toBeVisible();
  await lineOf(page, 'Three and five make eight').click();
  await expect(vars).toHaveText(['total3 →8']);
  await expect(stage.getByTestId('printed')).toHaveText('');
  await lineOf(page, 'now, once, the result is printed').click();
  await expect(stage.getByTestId('printed')).toHaveText('10');
  // The same program with one line moved, and back again: every jump shows exactly that moment.
  await lineOf(page, 'only the last price is left').click();
  await expect(stage.getByTestId('printed')).toHaveText('2');
  await lineOf(page, 'wipes out the three').click();
  await expect(vars).toHaveText(['total3 →0']);
  await expect(stage.getByTestId('printed')).toHaveText('');
});

test('a map: real coastlines, and it moves back when a place further away comes in', async ({ page }) => {
  await onboard(page);
  await page.goto('/videos/example-corner');
  await page.getByRole('link', { name: /cancel a summer/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'How did a volcano cancel a summer?' })).toBeVisible();
  const stage = page.getByTestId('stage'), land = stage.getByTestId('map').locator('g').first();
  const zoom = async () => Number((await land.getAttribute('transform'))!.match(/matrix\(([\d.]+)/)![1]);
  await page.locator('summary').last().click();
  await lineOf(page, 'It is so loud').click();
  await expect(stage.getByText('Tambora', { exact: true })).toBeVisible();
  await expect(stage.getByText('2,000 km', { exact: true })).toBeVisible();
  // Up close the detailed coast arrives: many more points than the simple one has here.
  await expect.poll(async () => (await land.locator('path').last().getAttribute('d'))!.length).toBeGreaterThan(10_000);
  const near = await zoom();
  await lineOf(page, 'And here is New England').click();
  await expect(stage.getByText('New England', { exact: true })).toBeVisible();
  await expect(stage.getByText('Geneva', { exact: true })).toBeVisible();
  await expect.poll(zoom).toBeLessThan(near / 2);
  await expect(stage.getByText('2,000 km', { exact: true })).toBeHidden();
  await lineOf(page, 'What could travel from here').click();
  await expect(stage.getByTestId('question-picture').getByText('Tambora', { exact: true })).toBeVisible();
  await stage.getByRole('button', { name: 'The ash that fell' }).click();
  await expect(stage.getByText('Many people think so.')).toBeVisible();
});

test('with a bad connection the map still has its coastlines', async ({ page }) => {
  await onboard(page);
  await page.route(/\/assets\/detail-.*\.js/, (route) => route.abort());
  await page.goto('/videos/example-summer');
  await page.locator('summary').last().click();
  await lineOf(page, 'It is so loud').click();
  const coast = page.getByTestId('stage').getByTestId('map').locator('g').first().locator('path').first();
  expect((await coast.getAttribute('d'))!.length).toBeGreaterThan(10_000);
});

// ── Answering on the picture ────────────────────────────────────────────────

const openAt = async (page: Page, line: string) => {
  await page.goto('/videos/example');
  await page.locator('summary').last().click();
  await lineOf(page, line).click();
  await expect(page.getByTestId('place')).toBeVisible();
};

test('drag the point on the graph: a miss says what the place means, and the student goes on from there', async ({ page }) => {
  await onboard(page);
  await openAt(page, 'Your turn to drive');
  const stage = page.getByTestId('stage'), check = stage.getByRole('button', { name: 'Check' });
  await expect(check).toBeDisabled(); // nothing was moved yet
  const pad = page.getByTestId('place');
  await pad.scrollIntoViewIfNeeded();
  const box = (await pad.boundingBox())!;
  const spot = (x: number) => box.x + box.width * (0.07 + 0.9 * (x / 4)); // the graph runs from 0 to 4 s
  await page.mouse.move(spot(0.5), box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(spot(3), box.y + box.height / 2, { steps: 6 });
  await page.mouse.up();
  await check.click();
  await expect(stage.getByText(/Where you stopped it is 6, and we want 4\. Too late\./)).toBeVisible();
  await expect(check).toBeDisabled(); // the same place again wouldn't change anything
  // Close is close enough for a finger; the point then stands exactly right.
  await page.mouse.click(spot(2.06), (await pad.boundingBox())!.y + box.height / 2);
  await check.click();
  await expect(stage.getByText('That’s it.')).toBeVisible();
  await expect(page.getByRole('slider', { name: 'Your point' })).toHaveValue('2');
  await stage.getByRole('button', { name: 'Go on' }).click();
  await expect(stage.getByRole('heading', { name: 'The pattern' })).toBeVisible();
});

test('the same from the keyboard, and after two misses the lesson offers to show it', async ({ page }) => {
  await onboard(page);
  await openAt(page, 'Your turn to drive');
  const stage = page.getByTestId('stage'), point = page.getByRole('slider', { name: 'Your point' });
  await point.focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  await expect(stage.getByText(/Too early/)).toBeVisible();
  await expect(stage.getByRole('button', { name: 'Show me' })).toHaveCount(0);
  await page.keyboard.press('End');
  await page.keyboard.press('Enter');
  await expect(stage.getByText(/Too late/)).toBeVisible();
  await stage.getByRole('button', { name: 'Show me' }).click();
  await expect(point).toHaveValue('2');
  await expect(stage.getByText(/At two seconds/)).toBeVisible();
  await expect(stage.getByText('That’s it.')).toHaveCount(0); // it was shown, not found
});

test('a child places a half on the number line, in Arabic', async ({ page }) => {
  await onboard(page, { locale: 'ar' });
  await openAt(page, 'والآن دورك');
  const pad = page.getByTestId('place');
  await pad.scrollIntoViewIfNeeded();
  const box = (await pad.boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height * 0.6); // the line runs left to right in every language
  await page.getByTestId('stage').getByRole('button', { name: 'تحقَّق' }).click();
  await expect(page.getByTestId('stage').getByText('هذا هو.')).toBeVisible();
  expect(await hasHorizontalOverflow(page)).toBe(false);
});

test('a sentence is taken apart word by word', async ({ page }) => {
  const item = (id: string, text: string, note = '') => ({ id, text, note, value: 0, icon: '', check: '' });
  const scene = (over: object) => ({ kind: 'hook', chapter: '', heading: 'H', say: 'Hm.', keep: false, items: [], shapes: [], xMin: 0, xMax: 0, columns: [], code: '', question: null, ...over });
  const script = { v: 2, title: 'She goes', scenes: [
    scene({ kind: 'sentence', heading: 'Who does what?', say: 'Who is it? {s} She is one person. {v} So the verb takes an s.', items: [item('s', 'She', 'subject'), item('v', 'goes', 'verb'), item('h', 'home.')] }), scene({}), scene({ kind: 'recap', items: [item('r', 'One person: add an s')] })] };
  await onboard(page);
  await page.evaluate((s) => localStorage.setItem('bw.media', JSON.stringify([{ id: 'v1', kind: 'video', title: 'She goes', origin: { type: 'prompt', label: 'x' }, locale: 'en', script: s, created_at: '2026-01-01T00:00:00Z' }])), script);
  await page.goto('/videos/v1');
  await page.locator('summary').last().click();
  const stage = page.getByTestId('stage');
  await lineOf(page, 'Who is it?').click();
  await expect(stage.getByText('goes')).toBeVisible(); // the whole sentence can be read at once
  await expect(stage.getByText('subject')).toHaveCSS('opacity', '0');
  await lineOf(page, 'She is one person').click();
  await expect(stage.getByText('subject')).toHaveCSS('opacity', '1');
  await expect(stage.getByText('verb', { exact: true })).toHaveCSS('opacity', '0');
});
