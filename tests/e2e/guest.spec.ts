import { expect, hasHorizontalOverflow, onboard, test } from './fixtures';
import { violations } from './axe';
import { GUEST_TEXTS } from '../../src/features/podcasts/guestTexts';
import { LOCALES } from '../../shared/locales';
import type { Page } from '@playwright/test';

const END = {
  title: 'Four times is not enough', goodbye: 'So reading again is like looking at a gym.',
  clear: [{ said: 'It feels familiar and that is why you think you know it', why: 'You gave the reason, not only the fact.' }],
  mend: [{ said: 'after a week both are the same', right: 'After a week, those who tested themselves remembered more.' }],
  missing: [{ point: 'The struggle of remembering is the practice.', from: '' }],
  cards: [{ front: 'Why does rereading feel good?', back: 'The text looks familiar.', check: '' }],
};
interface Sent { turns: { ask: string; answer: string }[]; source: { lecture?: { title: string; text: string } } }
const mock = async (page: Page, o: { fail?: () => boolean } = {}) => {
  const asked: Sent[] = [], ended: Sent[] = [];
  await page.route('**/api/ai/guestAsk', async (r) => {
    asked.push((r.request().postDataJSON() as { input: Sent }).input);
    if (o.fail?.()) return r.abort();
    return r.fulfill({ json: { data: { react: asked.length > 1 ? 'So it only looks known.' : '', ask: `Question number ${asked.length}, why is that?`, tone: 'doubt' } } });
  });
  await page.route('**/api/ai/guestEnd', (r) => { ended.push((r.request().postDataJSON() as { input: Sent }).input); return r.fulfill({ json: { data: END } }); });
  return { asked, ended };
};
const tx = GUEST_TEXTS.en;

test('from an episode to an interview, and the interview becomes an episode', async ({ page }) => {
  const sent = await mock(page);
  await onboard(page);
  await page.goto('/podcasts/example');
  await page.getByRole('link', { name: new RegExp(tx.title) }).click();
  await page.getByRole('button', { name: tx.begin }).click();
  await expect(page.getByText('Question number 1, why is that?')).toBeVisible();
  expect(sent.asked[0].source.lecture?.text).toContain('ribosome');
  await page.getByLabel(tx.answer).fill('It feels familiar and that is why you think you know it.');
  await page.getByRole('button', { name: tx.send, exact: true }).click();
  await expect(page.getByText('Question number 2, why is that?')).toBeVisible();
  expect(sent.asked[1].turns[0].answer).toContain('familiar');
  // One answer is too little to look at.
  await expect(page.getByRole('button', { name: tx.finish })).toHaveCount(0);
  await page.getByRole('button', { name: tx.pass }).click();
  await page.getByLabel(tx.answer).fill('I think after a week both are the same.');
  await page.getByRole('button', { name: tx.send, exact: true }).click();
  await expect(page.getByText('Question number 4, why is that?')).toBeVisible();
  await page.getByRole('button', { name: tx.finish }).click();
  await expect(page.getByRole('heading', { level: 1, name: tx.after })).toBeVisible();
  expect(sent.ended[0].turns.map((t) => t.answer !== '')).toEqual([true, false, true]);
  await expect(page.getByText(END.mend[0].right)).toBeVisible();
  // A reload keeps the result.
  await page.reload();
  await page.getByRole('button', { name: tx.keep }).click();
  await expect(page.getByRole('heading', { level: 1, name: END.title })).toBeVisible();
  await expect(page.getByRole('list').getByText(END.mend[0].right).first()).toBeVisible();
  await page.goto('/podcasts');
  await expect(page.getByRole('link', { name: new RegExp(END.title) }).first()).toBeVisible();
});

test('five questions, then the end comes by itself', async ({ page }) => {
  const sent = await mock(page);
  await onboard(page);
  await page.goto('/podcasts/guest?episode=example');
  await page.getByRole('button', { name: tx.begin }).click();
  for (let i = 1; i <= 5; i++) {
    await expect(page.getByText(`Question number ${i}, why is that?`)).toBeVisible();
    await page.getByLabel(tx.answer).fill(`Answer ${i}`);
    await page.getByRole('button', { name: tx.send, exact: true }).click();
  }
  await expect(page.getByRole('heading', { level: 1, name: tx.after })).toBeVisible();
  expect(sent.asked).toHaveLength(5);
  expect(sent.ended[0].turns).toHaveLength(5);
});

test('a lost connection and a reload lose neither the answer nor the draft', async ({ page }) => {
  let down = false;
  const sent = await mock(page, { fail: () => down });
  await onboard(page);
  await page.goto('/podcasts/guest?episode=example');
  await page.getByRole('button', { name: tx.begin }).click();
  await page.getByLabel(tx.answer).fill('Half a thought');
  await page.reload();
  await page.getByRole('button', { name: tx.goOn }).click();
  await expect(page.getByLabel(tx.answer)).toHaveValue('Half a thought');
  expect(sent.asked).toHaveLength(1);
  down = true;
  await page.getByRole('button', { name: tx.send, exact: true }).click();
  await expect(page.getByRole('alert')).toBeVisible();
  await expect(page.getByText('Half a thought')).toBeVisible();
  down = false;
  await page.getByRole('button', { name: tx.retry }).click();
  await expect(page.getByLabel(tx.answer)).toHaveValue('');
  expect(sent.asked.at(-1)!.turns[0].answer).toBe('Half a thought');
});

test('talking goes on over a pause, and can be corrected before it is sent', async ({ page }) => {
  await page.addInitScript(() => {
    // Hears one sentence at a time and stops at each pause, as browsers do.
    const parts = ['Reading again feels easy', 'but you forget it'];
    let n = 0;
    class Rec { onresult: ((e: unknown) => void) | null = null; onend: (() => void) | null = null; onerror = null; stopped = false;
      start() { const say = parts[n++]; setTimeout(() => { if (say) this.onresult?.({ results: [Object.assign([{ transcript: say }], { isFinal: true })] }); setTimeout(() => { if (say || this.stopped) this.onend?.(); }, 30); }, 30); }
      stop() { this.stopped = true; this.onend?.(); } abort() {} }
    (window as unknown as Record<string, unknown>).webkitSpeechRecognition = Rec; (window as unknown as Record<string, unknown>).SpeechRecognition = Rec;
  });
  const sent = await mock(page);
  await onboard(page);
  await page.goto('/podcasts/guest?episode=example');
  await page.getByRole('button', { name: tx.begin }).click();
  await page.getByRole('button', { name: tx.speak, exact: true }).click();
  await expect(page.getByLabel(tx.answer)).toHaveValue('Reading again feels easy but you forget it');
  await page.getByRole('button', { name: tx.stop }).click();
  await page.getByLabel(tx.answer).fill('Reading again feels easy, but you forget it.');
  await page.getByRole('button', { name: tx.send, exact: true }).click();
  await expect.poll(() => sent.asked.at(-1)!.turns[0]?.answer).toBe('Reading again feels easy, but you forget it.');
});

test('without a lecture there is still something to try', async ({ page }) => {
  await onboard(page);
  await page.goto('/podcasts/guest');
  await expect(page.getByText(tx.none)).toBeVisible();
  await page.getByRole('link', { name: tx.tryExample }).click();
  await expect(page.getByRole('button', { name: tx.begin })).toBeVisible();
  await page.goto('/podcasts/guest?lecture=gone');
  await expect(page.getByRole('link', { name: tx.title })).toBeVisible();
});

for (const locale of LOCALES) test(`the interview fits a small phone and can be used by everyone (${locale})`, async ({ page }) => {
  const x = GUEST_TEXTS[locale];
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 320, height: 640 });
  await mock(page);
  await onboard(page, { locale });
  await page.goto('/podcasts/guest?episode=example');
  const look = async (where: string) => { await page.evaluate(() => window.scrollTo(0, 0)); expect(await hasHorizontalOverflow(page), where).toBe(false); expect(await violations(page), where).toEqual([]); };
  await look('start');
  await page.getByRole('button', { name: x.begin }).click();
  for (const words of ['It feels familiar and that is why you think you know it.', 'after a week both are the same']) {
    await page.getByLabel(x.answer).fill(words);
    await page.getByRole('button', { name: x.send, exact: true }).click();
    await expect(page.getByLabel(x.answer)).toHaveValue('');
  }
  await look('interview');
  await page.getByRole('button', { name: x.finish }).click();
  await expect(page.getByRole('heading', { level: 1, name: x.after })).toBeVisible();
  await look('end');
});
