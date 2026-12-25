import { test, expect, onboard, hasHorizontalOverflow } from './fixtures';
import { en } from '../../src/i18n/en';
import { he } from '../../src/i18n/he';

const lecture = { id: 'cells', title: 'Cells', source: 'text', language: 'auto', status: 'ready', duration_sec: 0, folder_id: null, quiz: null, slides_text: null,
  segments: [{ start: 0, text: 'x' }], created_at: '2026-11-03T10:00:00.000Z', updated_at: '',
  notes: { title: 'Cells', summary: 'S', reminders: [], keyTerms: [{ term: 'Osmosis', definition: 'Water moving through a membrane' }],
    sections: [{ heading: 'Parts of a cell', points: ['The nucleus keeps the DNA', 'The membrane decides what comes in', 'Ribosomes build proteins'] }] },
  flashcards: { cards: [{ front: 'Mine', back: 'My own card' }] } };

for (const [lang, t] of [['en', en], ['he', he]] as const) {
  test(`from memory: write, compare, and keep what got away (${lang})`, async ({ page }) => {
    const tr = t.lectures.recall;
    await page.setViewportSize({ width: 320, height: 700 });
    await onboard(page, { hebrew: lang === 'he' });
    await page.evaluate((l) => localStorage.setItem('bw.lectures', JSON.stringify([l])), lecture);
    await page.goto('/lectures/cells');
    await page.getByRole('link', { name: tr.open }).click();
    await expect(page.getByRole('heading', { level: 1, name: tr.title })).toBeVisible();

    // The heading asks; the notes themselves are not on the page yet.
    await expect(page.getByRole('heading', { name: 'Parts of a cell' })).toBeVisible();
    await expect(page.getByText('The nucleus keeps the DNA')).toHaveCount(0);
    await page.getByRole('button', { name: tr.hint }).click();
    await expect(page.getByText('The nucleus …')).toBeVisible();
    await page.getByLabel(tr.how).fill('DNA is in the nucleus');

    // A reload loses nothing.
    await page.reload();
    await expect(page.getByLabel(tr.how)).toHaveValue('DNA is in the nucleus');
    expect(await hasHorizontalOverflow(page)).toBe(false);

    await page.getByRole('button', { name: tr.compare }).click();
    await expect(page.getByText('DNA is in the nucleus')).toBeVisible();
    await page.getByRole('checkbox', { name: 'The nucleus keeps the DNA' }).click();
    await expect(page.getByRole('checkbox', { name: 'The nucleus keeps the DNA' })).toBeChecked();
    await page.getByRole('button', { name: tr.next }).click();

    // Key terms: the word is shown, the meaning isn't.
    await expect(page.getByText('Osmosis')).toBeVisible();
    await expect(page.getByText('Water moving through a membrane')).toHaveCount(0);
    await page.getByRole('button', { name: tr.compare }).click();
    await page.getByRole('checkbox', { name: /Osmosis/ }).click();
    await page.getByRole('button', { name: tr.finish }).click();
    await expect(page.getByText(tr.result(2, 4))).toBeVisible();
    await expect(page.getByText('Ribosomes build proteins')).toBeVisible();
    await expect(page.getByText('The nucleus keeps the DNA')).toHaveCount(0);
    expect(await hasHorizontalOverflow(page)).toBe(false);

    // What got away becomes flashcards; the student's own card stays.
    await page.getByRole('button', { name: tr.makeCards }).click();
    await expect(page.getByText(tr.cardsMade)).toBeVisible();
    const cards = await page.evaluate(() => (JSON.parse(localStorage.getItem('bw.lectures')!) as { flashcards: { cards: { front: string; back: string }[] } }[])[0].flashcards.cards);
    expect(cards.map((c) => c.back)).toEqual(['The membrane decides what comes in', 'Ribosomes build proteins', 'My own card']);

    // Next time it starts with those.
    await page.goto('/lectures/cells/recall');
    await expect(page.getByText(tr.lastTime(2))).toBeVisible();
    await page.getByRole('button', { name: tr.onlyMissed }).click();
    await expect(page.getByText(tr.points(2))).toBeVisible();
    await page.getByRole('button', { name: tr.compare }).click();
    for (const box of await page.getByRole('checkbox').all()) await box.click();
    await page.getByRole('button', { name: tr.finish }).click();
    await expect(page.getByText(tr.noGaps)).toBeVisible();
  });
}
