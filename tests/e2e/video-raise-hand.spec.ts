import { test, expect, onboard, hasHorizontalOverflow } from './fixtures';
import { en } from '../../src/i18n/en';
import { he } from '../../src/i18n/he';

const sc = (over: Record<string, unknown>) => ({ kind: 'title', heading: 'H', items: [], edges: [], latex: '', fn: '', xMin: -5, xMax: 5, narration: 'Hello.', ...over });
const SCRIPT = {
  title: 'How plants make food',
  scenes: [
    sc({ kind: 'title', heading: 'Plants are chefs', narration: 'Plants cook their own food.' }),
    sc({
      kind: 'diagram', heading: 'Photosynthesis', items: ['Sunlight', 'Leaf', 'Sugar', 'Oxygen'],
      edges: [{ from: 0, to: 1, label: 'powers' }, { from: 1, to: 2, label: 'makes' }, { from: 1, to: 3, label: 'releases' }],
      narration: 'Sunlight hits the leaf. The leaf is the kitchen. It makes sugar. And it releases oxygen.',
    }),
    sc({ kind: 'summary', heading: 'Remember', items: ['Light in', 'Sugar and oxygen out'], narration: 'Light goes in. Sugar and oxygen come out.' }),
  ],
};
const ANSWER = { lines: ['Great question, Dana!', 'At night the leaf rests and uses the sugar it made.', 'Okay, back to the lesson.'] };

for (const lang of ['en', 'he'] as const) {
  const t = lang === 'he' ? he : en;
  const th = t.videos.hand;

  test(`video: a diagram, then raise your hand and the narrator answers (${lang})`, async ({ page }) => {
    const asked: Record<string, unknown>[] = [];
    await page.route('**/api/ai/*', async (route) => {
      const op = new URL(route.request().url()).pathname.split('/').pop()!;
      if (op === 'videoAnswer') { asked.push(route.request().postDataJSON().input); return route.fulfill({ json: { data: ANSWER } }); }
      return route.fulfill({ status: 404, json: { error: 'Unknown operation.' } });
    });
    await onboard(page, { hebrew: lang === 'he', name: 'Dana Levi' });
    await page.evaluate(([script, l]) => localStorage.setItem('bw.media', JSON.stringify([{ id: 'v1', kind: 'video', title: script.title,
      origin: { type: 'prompt', label: 'Plants' }, locale: l, script, created_at: '2026-12-10T10:00:00.000Z' }])), [SCRIPT, lang] as const);
    await page.goto('/videos/v1');
    await expect(page.getByRole('heading', { level: 1, name: 'How plants make food' })).toBeVisible();

    // The diagram scene draws labelled boxes.
    await page.getByRole('button', { name: t.videos.nextScene }).click();
    const diagram = page.getByTestId('diagram');
    await expect(diagram).toBeVisible();
    await expect(diagram.getByText('Sunlight')).toBeVisible();
    expect(await hasHorizontalOverflow(page)).toBe(false);

    // Raise a hand on the diagram: the lesson pauses and the narrator answers.
    await page.getByRole('button', { name: th.raise }).click();
    const panel = page.getByRole('region', { name: th.title });
    await expect(panel).toBeVisible();
    await panel.getByRole('textbox', { name: t.podcasts.hand.type }).fill('What happens at night?');
    await panel.getByRole('textbox', { name: t.podcasts.hand.type }).press('Enter');
    await expect(panel.getByText('Great question, Dana!')).toBeVisible();
    expect(asked[0]).toMatchObject({ question: 'What happens at night?', listener: 'Dana', locale: lang, title: 'How plants make food', earlier: [] });
    expect(asked[0].focus).toContain('Photosynthesis');

    await page.getByRole('button', { name: th.back }).click();
    await expect(panel).toBeHidden();
    await page.getByText(th.yours(1)).click();
    await expect(page.getByText(/uses the sugar it made/)).toBeVisible();
  });
}
