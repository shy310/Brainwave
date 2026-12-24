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
