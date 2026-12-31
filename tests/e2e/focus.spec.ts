import { test, expect, hasHorizontalOverflow, onboard, withoutWave } from './fixtures';
import { en } from '../../src/i18n/en';
import { ar } from '../../src/i18n/ar';
import { he } from '../../src/i18n/he';
import { ru } from '../../src/i18n/ru';
import { violations } from './axe';

for (const lang of ['en', 'he'] as const) {
  const t = lang === 'he' ? he : en;
  const tf = t.focus;

  test(`focus mode: hides navigation, counts down, chimes into a break, and counts the minutes (${lang})`, async ({ page }) => {
    test.slow(); // half an hour, played second by second
    await withoutWave(page);
    await page.clock.install();
    await onboard(page, { hebrew: lang === 'he' });
    const nav = page.getByRole('navigation', { name: t.nav.main });

    await page.getByRole('button', { name: new RegExp(tf.title + '|' + tf.button) }).first().click();
    await page.getByRole('dialog', { name: tf.title }).getByRole('button', { name: tf.minutes(25) }).click();
    const bar = page.getByRole('region', { name: tf.title });
    await expect(bar.getByText(tf.focusing)).toBeVisible();
    await expect(bar.getByRole('timer')).toHaveText('25:00');
    await expect(nav.first()).toBeHidden();

    // Pause stops the clock; it survives a reload.
    await page.clock.runFor(60_000);
    await bar.getByRole('button', { name: tf.pause }).click();
    await page.clock.runFor(5 * 60_000);
    await page.reload();
    await expect(bar.getByText(tf.paused)).toBeVisible();
    await expect(bar.getByRole('timer')).toHaveText('24:00');
    await bar.getByRole('button', { name: tf.resume }).click();

    await page.clock.runFor(24 * 60_000 + 2000);
    await expect(bar.getByText(tf.doneTitle)).toBeVisible();
    const minutes = await page.evaluate(() => JSON.parse(localStorage.getItem('bw.studyDays') ?? '[]').reduce((n: number, d: { minutes: number }) => n + d.minutes, 0));
    // 25 focused minutes, plus the regular study timer's 2 minutes of activity after pressing Pause (never counted twice).
    expect(minutes).toBe(27);

    await bar.getByRole('button', { name: tf.startBreak }).click();
    await expect(bar.getByText(tf.onBreak)).toBeVisible();
    await expect(nav.first()).toBeVisible(); // breaks are free time
    await page.clock.runFor(5 * 60_000 + 2000);
    await expect(bar.getByText(tf.breakOver)).toBeVisible();
    await bar.getByRole('button', { name: tf.finish }).click();
    await expect(bar).toHaveCount(0);
  });
}

for (const [locale, t] of Object.entries({ en, he, ar, ru })) test(`a round begins with a plan, may go on, and the break ends where the student left off (${locale})`, async ({ page }) => {
  const tf = t.focus;
  await page.setViewportSize({ width: 360, height: 740 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.install();
  await onboard(page, { locale } as never);
  const shot = async (name: string) => { if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/fo-${locale}-${name}.png` }); };
  const bar = page.getByRole('region', { name: tf.title });
  await page.getByRole('button', { name: tf.title }).first().click();
  const panel = page.getByRole('dialog', { name: tf.title });
  await panel.getByLabel(tf.what).fill('Exercises 3 to 5 (page 41)');
  await shot('1');
  expect(await violations(page)).toEqual([]);
  await panel.getByRole('button', { name: tf.noEnd }).click();
  await expect(bar.getByText('Exercises 3 to 5 (page 41)')).toBeVisible();
  await page.clock.fastForward(12 * 60_000);
  await expect(bar.getByRole('timer')).toHaveText(/^12:0/);
  await shot('2');
  await bar.getByRole('button', { name: tf.toBreak }).click();
  // Nothing rang: the student stopped, so it says how long it was, not that the time is up.
  await expect(bar.getByRole('status')).toHaveText(tf.stopped('12:01'));
  // Not yet: five more, and the bell rings again.
  await bar.getByRole('button', { name: tf.more(5) }).click();
  await page.clock.fastForward(5 * 60_000 + 1000);
  await bar.getByLabel(tf.next).fill('Exercise 5, part b');
  await shot('3');
  expect(await hasHorizontalOverflow(page)).toBe(false);
  expect(await violations(page)).toEqual([]);
  await bar.getByLabel(tf.next).press('Enter');
  await expect(bar.getByText(tf.breakTip)).toBeVisible();
  await shot('4');
  await page.reload();
  await page.clock.fastForward(5 * 60_000 + 1000);
  await expect(bar.getByText('Exercise 5, part b')).toBeVisible();
  await shot('5');
  await bar.getByRole('button', { name: tf.again }).click();
  await expect(bar.getByText('Exercise 5, part b')).toBeVisible();
  await expect(bar.getByRole('timer')).toHaveText(/^0:0/);
  expect(await hasHorizontalOverflow(page)).toBe(false);
});

for (const [locale, t] of Object.entries({ en, ar })) test(`on a laptop the menu, back for the break, leaves the clock free (${locale})`, async ({ page }) => {
  const tf = t.focus;
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.install();
  await onboard(page, { locale } as never);
  const bar = page.getByRole('region', { name: tf.title });
  const free = (selector: string) => bar.locator(selector).evaluateAll((all) => all.map((el) => { const b = el.getBoundingClientRect(); return [0.1, 0.9].every((x) => el.contains(document.elementFromPoint(b.x + b.width * x, b.y + b.height / 2))); }));
  await page.getByRole('button', { name: new RegExp(tf.button) }).first().click();
  await page.getByRole('button', { name: tf.minutes(25) }).click();
  await page.clock.fastForward(25 * 60_000 + 1000);
  await expect(bar.getByRole('status')).toHaveText(tf.doneTitle);
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/fl-${locale}-1.png` });
  expect(await free('[role=status], input, button')).toEqual([true, true, true, true, true]);
  await bar.getByRole('button', { name: tf.startBreak }).click();
  await expect(bar.getByRole('timer')).toBeVisible();
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/fl-${locale}-2.png` });
  expect(await free('[role=timer], button')).toEqual([true, true, true]);
});
