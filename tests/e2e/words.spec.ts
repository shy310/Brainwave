import type { Page } from '@playwright/test';
import { test, expect, onboard, hasHorizontalOverflow } from './fixtures';
import { violations } from './axe';
import { LOCALES } from '../../shared/locales';
import { cardKey, review } from '../../shared/srs';
import { WORD_TEXTS } from '../../src/features/words/wordTexts';

/** Voices of a device, and what they were asked to say. */
const withVoices = (page: Page, langs: string[]) => page.addInitScript({ content: `(() => {
  window.said = [];
  window.SpeechSynthesisUtterance = function (text) { this.text = text; };
  Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => ${JSON.stringify(langs)}.map((lang) => ({ lang, name: lang, voiceURI: lang })), speak: (u) => { window.said.push(u.lang + ' ' + u.text); setTimeout(() => u.onend && u.onend(), 10); }, cancel() {}, pause() {}, resume() {}, addEventListener() {}, removeEventListener() {} } });
})()` });
const said = (page: Page) => page.evaluate(() => (window as unknown as { said: string[] }).said.at(-1));

for (const locale of LOCALES) {
  test(`word lists: paste, practise, and know which words stayed (${locale})`, async ({ page }) => {
    test.slow();
    const tx = WORD_TEXTS[locale], { pairs, name } = tx.sample;
    // Finished screens for the contrast check, not words mid-fade.
    await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: locale === 'he' || locale === 'ru' ? 'dark' : 'light' });
    await page.setViewportSize({ width: 320, height: 700 });
    await withVoices(page, ['en-US', 'es-ES']);
    await onboard(page, { locale });
    await page.goto('/words');
    await page.getByRole('button', { name: tx.example }).click();
    await page.getByRole('button', { name: tx.read, exact: true }).click();
    await expect(page.getByLabel(`${tx.word} 1`, { exact: true })).toHaveValue(pairs[0].word);
    await expect(page.getByLabel(`${tx.meaning} 8`, { exact: true })).toHaveValue(pairs[7].meaning);
    await expect(page.getByLabel(tx.name)).toHaveValue(name);
    await expect(page.getByLabel(tx.lang)).toHaveValue(tx.sample.lang);
    expect(await hasHorizontalOverflow(page)).toBe(false);
    expect(await violations(page)).toEqual([]);
    await page.getByRole('button', { name: tx.save }).click();

    const box = page.getByRole('textbox', { name: tx.answer }), pick = page.getByRole('group', { name: tx.pickAsk }), next = page.getByRole('button', { name: tx.next, exact: true }), done = page.getByTestId('round-done');
    let slipped = false, checked = false;
    for (let i = 0; i < 40; i++) {
      await expect(box.or(pick).or(page.getByText(tx.isNew)).or(done).first()).toBeVisible();
      if (await done.isVisible()) break;
      const text = await page.locator('main').innerText();
      if (await box.isVisible()) {
        const p = pairs.find((x) => text.split('\n').includes(x.meaning))!;
        if (!slipped) {
          slipped = true;
          // A slip gets a second try, and is neither right nor wrong. "I don't know" shows the word, which comes back.
          await box.fill(`${p.word}x`);
          await box.press('Enter');
          await expect(page.getByText(tx.once)).toBeVisible();
          expect(await violations(page)).toEqual([]);
          await page.getByRole('button', { name: tx.dontKnow }).click();
          await expect(page.getByText(tx.itIs)).toBeVisible();
          await expect(page.locator('main bdi', { hasText: p.word }).first()).toBeVisible();
          expect(await said(page)).toContain(p.word);
        } else {
          await box.fill(p.word.toUpperCase());
          await box.press('Enter');
          await expect(page.getByText(tx.right, { exact: true })).toBeVisible();
        }
      } else if (await pick.isVisible()) {
        const p = pairs.find((x) => text.split('\n').includes(x.word))!;
        if (!checked) { checked = true; expect(await hasHorizontalOverflow(page)).toBe(false); expect(await violations(page)).toEqual([]); }
        await pick.getByRole('button', { name: p.meaning, exact: true }).click();
      } else { await page.getByRole('button', { name: tx.gotIt, exact: true }).click(); continue; }
      await next.click();
    }
    await expect(done.getByText(tx.first(6, 7))).toBeVisible();
    expect(await violations(page)).toEqual([]);
    await expect(done.getByRole('button', { name: tx.more(1), exact: true })).toBeVisible();
    await done.getByRole('button', { name: tx.enough }).click();
    await expect(page.getByText(tx.known(6, 8))).toBeVisible();
    expect(await hasHorizontalOverflow(page)).toBe(false);
    expect(await violations(page)).toEqual([]);

    // Kept after a reload, and the words are a set of flashcards too.
    await page.goto('/words');
    await expect(page.getByRole('link', { name: name })).toContainText(tx.known(6, 8));
    await page.getByRole('link', { name: name }).click();
    await page.getByRole('link', { name: tx.toCards }).click();
    await expect(page.getByRole('heading', { level: 1 })).toContainText(name);
  });
}

test('spelling: look, hear, then write by ear; "my answer is right too" counts from then on', async ({ page }) => {
  const tx = WORD_TEXTS.en;
  await withVoices(page, ['en-GB']);
  await onboard(page);
  await page.goto('/words');
  await page.getByLabel(tx.paste).fill('because\nknife');
  await page.getByRole('button', { name: tx.read, exact: true }).click();
  await expect(page.getByText(tx.spellingNote)).toBeVisible();
  await expect(page.getByLabel(`${tx.meaning} 1`)).toHaveCount(0);
  await page.getByLabel(tx.name).fill('Friday’s test');
  await page.getByRole('button', { name: tx.save }).click();
  await expect(page.locator('main bdi', { hasText: 'because' })).toBeVisible();
  await expect.poll(() => said(page)).toBe('en-GB because');
  await page.getByRole('button', { name: tx.gotIt, exact: true }).click();
  await expect(page.locator('main bdi', { hasText: 'knife' })).toBeVisible();
  await page.getByRole('button', { name: tx.gotIt, exact: true }).click();
  // Only the sound: the word itself isn't on the page.
  await expect(page.getByRole('heading', { name: tx.earAsk })).toBeVisible();
  await expect(page.locator('main')).not.toContainText('because');
  await expect(page.getByRole('textbox', { name: tx.answer })).toBeFocused();
  // Letters to tap, for a child who can't find them on a keyboard.
  await page.getByRole('button', { name: tx.letters }).click();
  for (const l of 'because') await page.locator('main button:enabled').filter({ hasText: new RegExp(`^${l}$`) }).first().click();
  await page.getByRole('button', { name: tx.checkIt }).click();
  await expect(page.getByText(tx.right, { exact: true })).toBeVisible();
  // What was right goes on by itself.
  await expect(page.getByRole('textbox', { name: tx.answer })).toBeVisible({ timeout: 4000 });
  await page.getByRole('textbox', { name: tx.answer }).fill('knife');
  await page.keyboard.press('Enter');
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('round-done')).toBeVisible();

  // A list with a second right answer. The student's own language came first, so the sides change places.
  await page.goto('/words?new=1');
  await page.getByLabel(tx.paste).fill('car = el coche\nwinter = el invierno');
  await page.getByRole('button', { name: tx.read, exact: true }).click();
  await page.getByRole('button', { name: tx.save }).click();
  await page.getByRole('button', { name: tx.gotIt, exact: true }).click();
  await page.getByRole('button', { name: tx.gotIt, exact: true }).click();
  await page.getByRole('textbox', { name: tx.answer }).fill('el carro');
  await page.keyboard.press('Enter');
  await expect(page.getByText(tx.itIs)).toBeVisible();
  await page.getByRole('button', { name: tx.mine }).click();
  await expect(page.getByText(tx.mineSaved)).toBeVisible();
  await page.getByRole('button', { name: tx.next, exact: true }).click();
  await page.getByRole('textbox', { name: tx.answer }).fill('el invierno');
  await page.keyboard.press('Enter');
  await page.getByRole('button', { name: tx.next, exact: true }).click();
  await expect(page.getByText(tx.first(2, 2))).toBeVisible();
  await page.getByRole('button', { name: tx.enough }).click();
  await page.getByRole('button', { name: tx.practise }).click();
  await page.getByRole('textbox', { name: tx.answer }).fill('el carro');
  await page.keyboard.press('Enter');
  await expect(page.getByText(tx.right, { exact: true })).toBeVisible();
  // "Back" leaves the round, not the list.
  await page.goBack();
  await expect(page.getByRole('button', { name: tx.practise })).toBeVisible();
});

test('a list can be corrected without losing what is known, and deleted; without a voice the app says so', async ({ page }) => {
  const tx = WORD_TEXTS.en;
  await withVoices(page, []);
  await onboard(page);
  await page.goto('/words');
  // A line without a meaning is kept and asked for.
  await page.getByLabel(tx.paste).fill('le chein - dog\nle chat\nla souris - mouse');
  await page.getByRole('button', { name: tx.read, exact: true }).click();
  await expect(page.getByLabel(tx.lang)).toHaveValue('fr');
  await expect(page.getByText(tx.missing(1))).toBeVisible();
  await page.getByRole('button', { name: tx.save }).click();
  await expect(page.getByLabel(`${tx.meaning} 2`)).toBeFocused();
  await page.keyboard.type('cat');
  await page.getByRole('button', { name: tx.save }).click();
  await expect(page.getByText(tx.isNew)).toBeVisible();
  const id = new URL(page.url()).pathname.split('/')[2];
  const known = review(undefined, 'good', Date.now(), cardKey(id, 'le chein'), id);
  await page.evaluate((k) => localStorage.setItem('bw.cardReviews', JSON.stringify({ [k.key]: k })), known);
  await page.goto(`/words/${id}`);
  await expect(page.getByText(tx.known(1, 3))).toBeVisible();
  await expect(page.getByText(tx.noVoice('French'))).toBeVisible();
  await page.getByRole('button', { name: tx.edit }).click();
  await page.getByLabel(`${tx.word} 1`, { exact: true }).fill('le chien');
  await page.getByRole('button', { name: tx.saveChanges, exact: true }).click();
  await expect(page.locator('main bdi', { hasText: 'le chien' })).toBeVisible();
  await expect(page.getByText(tx.known(1, 3))).toBeVisible();
  await page.getByRole('button', { name: 'Delete' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Delete' }).click();
  await expect(page).toHaveURL(/\/words$/);
  await expect(page.getByLabel(tx.paste)).toBeVisible();
});
