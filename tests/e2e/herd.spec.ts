import { expect, onboard, test } from './fixtures';

test('the lesson about the medicine: the group is counted, the question comes before the young, and the game comes next', async ({ page }) => {
  await onboard(page);
  await page.goto('/videos/example-pill');
  const stage = page.getByTestId('stage'), herd = stage.getByTestId('herd');
  await stage.waitFor();
  await page.locator('summary').last().click();
  const line = (text: string) => page.locator('details p button').filter({ hasText: text }).first();
  await line('Eleven are ordinary').click();
  await expect(herd).toHaveAttribute('data-counts', '11,1');
  await line('It didn’t even notice').click();
  await expect(herd).toHaveAttribute('data-counts', '2,1');
  await expect(herd.locator('[data-gone]')).toHaveCount(9);
  await line('how many of the new twelve').click();
  await expect(stage.getByTestId('question-picture').getByTestId('herd')).toHaveAttribute('data-step', 'left');
  await stage.getByRole('button', { name: '1', exact: true }).click();
  await expect(stage.getByText('its copies are like itself')).toBeVisible();
  await stage.getByRole('button', { name: '4', exact: true }).click();
  await line('Four of twelve!').click();
  await expect(herd).toHaveAttribute('data-counts', '8,4');
  await line('eight of twelve are resistant').click();
  await expect(herd).toHaveAttribute('data-counts', '4,8');
  await expect(herd.getByTestId('herd-past')).toHaveCount(3);
  await expect(herd.locator('[data-gone]')).toHaveCount(0);
});
