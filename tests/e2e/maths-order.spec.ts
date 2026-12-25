import type { Locator, Page } from '@playwright/test';
import { expect, onboard, test } from './fixtures';

/** The words and numbers of a line in the order the eye meets them, from the left. */
const seen = (el: Locator, parts: string[]) => el.evaluate((node, wanted) => {
  const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
  const chars: { c: string; x: number }[] = [];
  for (let n = walker.nextNode(); n; n = walker.nextNode()) for (let i = 0; i < n.textContent!.length; i++) {
    const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 1);
    chars.push({ c: n.textContent![i], x: r.getBoundingClientRect().left });
  }
  const all = chars.map((k) => k.c).join('');
  let from = 0;
  return wanted.map((w) => { const at = all.indexOf(w, from); from = at + w.length; return { w, x: chars[at].x }; }).sort((a, b) => a.x - b.x).map((k) => k.w);
}, parts);

const EPISODE = (say: string[], question: string, options: string[]) => ({
  title: 'x', hosts: [{ name: 'א', role: '' }, { name: 'ב', role: '' }],
  lines: [...say.map((text, i) => ({ speaker: i % 2, text, chapter: i ? '' : 'x' })), { speaker: 0, text: question, chapter: '' },
    { speaker: 1, text: '8', chapter: '', pace: 'think', guess: { options, answer: 0, replies: options } }, ...Array.from({ length: 6 }, (_, i) => ({ speaker: i % 2, text: say[0], chapter: '' }))],
  takeaways: [], cards: [{ front: question, back: say[0], check: '' }],
});
const open = async (page: Page, locale: 'he' | 'ar', script: object) => {
  await onboard(page, { locale });
  await page.evaluate(([s, l]) => {
    localStorage.setItem('bw.media', JSON.stringify([{ id: 'm1', kind: 'podcast', title: 'x', origin: { type: 'prompt', label: 'x' }, locale: l, script: s, created_at: new Date().toISOString() }]));
  }, [script, locale] as const);
};

for (const [locale, sentence, question] of [['he', 'אז 13 - 5 = 8, נכון', 'כמה הם 13 - 5?'], ['ar', 'إذن 13 - 5 = 8، صحيح', 'كم يساوي 13 - 5؟']] as const) {
  test(`13 - 5 = 8 is read as 13 - 5 = 8 in a card and a podcast (${locale})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page, locale, EPISODE([sentence, sentence], question, ['13 - 5 = 8', '5 - 13 = 8']));
    await page.goto('/podcasts/m1');
    const player = page.getByTestId('player');
    await expect(player.getByText(sentence).first()).toBeVisible();
    expect(await seen(player.getByText(sentence).first(), ['13', '-', '5', '=', '8'])).toEqual(['13', '-', '5', '=', '8']);
    const card = page.locator('main button[aria-expanded]').filter({ hasText: question });
    expect(await seen(card, ['13', '-', '5'])).toEqual(['13', '-', '5']);
    // And the sentence around it still runs from the right.
    const words = sentence.split(' ');
    expect(await seen(player.getByText(sentence).first(), [words[0], '13'])).toEqual(['13', words[0]]);
  });
}
