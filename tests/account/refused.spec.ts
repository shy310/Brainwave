import { test, expect } from './fixtures';
import { en } from '../../src/i18n/en';
import { SAVE_TEXTS } from '../../src/features/lectures/saveTexts';

test('a change to a lecture that the server refuses is not lost in silence', async ({ page, student }) => {
  await student.signIn(page);
  await page.goto('/lectures');
  const [lecture] = (await student.saved()).tables.lectures as { id: string; title: string }[];
  await page.goto(`/lectures/${lecture.id}`);
  const rename = async (to: string) => {
    await page.getByRole('toolbar', { name: en.lectures.actions.toolbar }).getByRole('button', { name: en.lectures.options.title }).click();
    await page.getByRole('dialog').getByRole('button', { name: en.lectures.rename }).click();
    const field = page.getByRole('textbox', { name: en.lectures.rename });
    await expect(field).toBeFocused(); // the sheet hands the focus to the field it brought up
    await field.fill(to);
    await page.keyboard.press('Enter');
  };
  await student.set({ refuse: true });
  await rename('First name');
  await expect(page.getByRole('alert')).toContainText(SAVE_TEXTS.en.failed);
  await rename('Second name');
  await student.set({ refuse: false });
  await page.getByRole('button', { name: SAVE_TEXTS.en.again }).click();
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect.poll(async () => ((await student.saved()).tables.lectures as { title: string }[])[0].title).toBe('Second name');
});

test('new notes and a map that could not be saved are kept, said, and saved again', async ({ page, student }) => {
  const notes = { title: 'Cells', summary: 'Every living thing is made of cells.', sections: [{ heading: 'Parts', points: ['The nucleus holds the DNA.'] }], keyTerms: [], reminders: [] };
  const map = { nodes: [{ id: 'a', label: 'Cell', kind: 'main', note: '' }, { id: 'b', label: 'Nucleus', kind: 'concept', note: '' }, { id: 'c', label: 'Wall', kind: 'concept', note: '' }], edges: [{ from: 'a', to: 'b', label: 'has' }, { from: 'a', to: 'c', label: 'has' }] };
  await page.route('**/api/ai/**', (route) => {
    const op = new URL(route.request().url()).pathname.split('/').pop();
    return route.fulfill({ json: { data: op === 'conceptMap' ? map : notes } });
  });
  await student.signIn(page);
  const { tables } = await student.saved();
  const [lecture] = tables.lectures as Record<string, unknown>[];
  await student.set({ refuse: true, tables: { ...tables, lectures: [{ ...lecture, notes: null, concept_map: null, cheat_sheet: null, status: 'ready',
    segments: [{ start: 0, text: 'Every living thing is made of cells. The nucleus holds the DNA.' }] }] } });
  const saved = async () => ((await student.saved()).tables.lectures as Record<string, { summary?: string } | null>[])[0];
  await page.goto(`/lectures/${lecture.id as string}`); // it writes the first notes by itself
  const note = page.getByRole('alert').filter({ hasText: SAVE_TEXTS.en.failed });
  await expect(note).toBeVisible();
  await expect(page.getByText('Every living thing is made of cells.').first()).toBeVisible();
  // Elsewhere and back: still there, and still said.
  await page.getByRole('link', { name: en.nav.lectures, exact: true }).filter({ visible: true }).first().click();
  await expect(page).toHaveURL(/\/lectures$/);
  await page.goBack();
  await expect(note).toBeVisible();
  await expect(page.getByText('The nucleus holds the DNA.').first()).toBeVisible();
  expect((await saved()).notes).toBeNull();
  await student.set({ refuse: false });
  await note.getByRole('button', { name: SAVE_TEXTS.en.again }).click();
  await expect(note).toHaveCount(0);
  await expect.poll(async () => (await saved()).notes?.summary).toContain('Every living thing');

  await student.set({ refuse: true });
  await page.goto(`/lectures/${lecture.id as string}/map`);
  await page.getByRole('button', { name: en.lectures.map.make }).click();
  await expect(note).toBeVisible();
  await expect(page.getByText('Nucleus').first()).toBeVisible();
  await student.set({ refuse: false });
  await note.getByRole('button', { name: SAVE_TEXTS.en.again }).click();
  await expect.poll(async () => (await saved()).concept_map).toBeTruthy();
});

test('a reminder that could not be turned off is not shown as off', async ({ page, student }) => {
  await page.addInitScript(() => {
    localStorage.setItem('bw.pushActive', '1');
    localStorage.setItem('bw.studyReminder', JSON.stringify({ enabled: true, time: '19:00' }));
    Object.defineProperty(window, 'Notification', { value: class { static permission = 'granted'; static requestPermission = async () => 'granted'; } });
  });
  await student.signIn(page);
  await page.goto('/settings');
  await page.getByRole('button', { name: en.notify.daily }).click();
  await student.set({ down: true });
  await page.getByRole('button', { name: en.notify.turnOff }).click();
  await expect(page.getByRole('alert')).toContainText(en.auth.errors.generic, { timeout: 15_000 });
  await expect(page.getByText(en.notify.on('19:00'))).toBeVisible();
  await student.set({ down: false });
  await page.getByRole('button', { name: en.notify.turnOff }).click();
  await expect(page.getByRole('button', { name: en.notify.turnOn })).toBeVisible();
  await expect(page.getByRole('alert')).toHaveCount(0);
});
