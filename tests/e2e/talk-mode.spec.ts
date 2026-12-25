import type { Page } from '@playwright/test';
import { test, expect, onboard } from './fixtures';
import { en } from '../../src/i18n/en';
import { he } from '../../src/i18n/he';
import { ar } from '../../src/i18n/ar';

const NOTES = { title: 'x', summary: 'The derivative is the slope of the tangent line.', mode: 'detailed', sections: [{ heading: 'A', points: ['b'] }], keyTerms: [], reminders: [] };
const lecture = { id: 'lec1', title: 'Derivatives', source: 'text', language: 'auto', status: 'ready', duration_sec: 0,
  segments: [{ start: 0, text: 'Today: the derivative as the slope of the tangent line.' }], slides_text: null, notes: NOTES, quiz: null, flashcards: null,
  created_at: '2026-11-03T10:00:00.000Z', updated_at: '' };

/** A pretend microphone: each time recognition starts, it "hears" the next phrase in window.__say; an empty one is a silence. */
const fakeMic = (page: Page) => page.addInitScript(() => {
  const w = window as unknown as { __say: string[]; __heard: number; SpeechRecognition: unknown };
  w.__say = []; w.__heard = 0;
  class FakeRecognition {
    lang = ''; interimResults = false; continuous = false;
    onresult: ((e: unknown) => void) | null = null; onend: (() => void) | null = null; onerror: ((e: unknown) => void) | null = null;
    private timer = 0;
    start() {
      this.timer = window.setTimeout(() => {
        const words = w.__say.shift();
        if (words) { w.__heard++; this.onresult?.({ results: [Object.assign([{ transcript: words }], { isFinal: true })] }); }
        this.onend?.();
      }, 400);
    }
    stop() { clearTimeout(this.timer); this.onend?.(); }
    abort() { clearTimeout(this.timer); }
  }
  w.SpeechRecognition = FakeRecognition;
});

for (const lang of ['en', 'he'] as const) {
  const t = lang === 'he' ? he : en;
  const tt = t.tutor.talk;

  test(`talk mode: speak, hear the answer, it listens again for a follow-up (${lang})`, async ({ page }) => {
    await fakeMic(page);
    const asked: { spoken?: boolean; lecture?: { text: string }; messages: { role: string; content: string }[] }[] = [];
    await page.route('**/api/ai/tutor', (route) => {
      asked.push(route.request().postDataJSON().input);
      const reply = asked.length === 1 ? 'A derivative is a rate of change. Want an example?' : 'Sure. Speed is the derivative of position.';
      return route.fulfill({ headers: { 'Content-Type': 'text/event-stream' }, body: reply.split(' ').map((w) => `data: ${JSON.stringify({ text: `${w} ` })}\n\n`).join('') + 'data: [DONE]\n\n' });
    });
    await onboard(page, { hebrew: lang === 'he' });
    await page.evaluate((l) => localStorage.setItem('bw.lectures', JSON.stringify([l])), lecture);
    await page.goto('/lectures/lec1');
    await page.getByRole('button', { name: t.lectures.askPanel.open, exact: true }).click();
    await page.evaluate(() => { (window as unknown as { __say: string[] }).__say.push('What is a derivative?', '', 'Yes please'); });
    await page.getByRole('button', { name: tt.open }).click();

    const talk = page.getByRole('dialog', { name: tt.title });
    await expect(talk).toBeVisible();
    // It listened right away, answered out loud (shown too), then listened again for the follow-up.
    await expect(talk.getByText('A derivative is a rate of change. Want an example?')).toBeVisible();
    await expect(talk.getByText('Speed is the derivative of position.')).toBeVisible({ timeout: 20_000 });
    expect(asked[0]).toMatchObject({ spoken: true, messages: [{ role: 'user', content: 'What is a derivative?' }] });
    expect(asked[0].lecture?.text).toContain('slope of the tangent line');
    expect(asked[1].messages.map((m) => m.content.trim())).toEqual(['What is a derivative?', 'A derivative is a rate of change. Want an example?', 'Yes please']);

    // Escape ends talk mode; the Ask panel is still there.
    await page.keyboard.press('Escape');
    await expect(talk).toBeHidden();
    await expect(page.getByRole('dialog', { name: t.lectures.askPanel.title })).toBeVisible();
  });
}

test('talk mode: tap to interrupt the answer and talk again', async ({ page }) => {
  // The orb pulses, and Playwright only clicks what stands still: on a busy machine it clicked long after the answer was over.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await fakeMic(page);
  let calls = 0;
  await page.route('**/api/ai/tutor', (route) => {
    calls++;
    return route.fulfill({ headers: { 'Content-Type': 'text/event-stream' }, body: `data: ${JSON.stringify({ text: 'One long sentence that keeps going for quite a while so you can cut in. And another one after it. And a third.' })}\n\ndata: [DONE]\n\n` });
  });
  await onboard(page);
  await page.goto('/tutor');
  await page.evaluate(() => { (window as unknown as { __say: string[] }).__say.push('Explain fractions'); });
  await page.getByRole('button', { name: en.tutor.talk.open }).click();
  const talk = page.getByRole('dialog', { name: en.tutor.talk.title });
  await expect(talk.getByText(en.tutor.talk.speaking)).toBeVisible();
  await page.evaluate(() => { (window as unknown as { __say: string[] }).__say.push('Wait, simpler please'); });
  await talk.getByRole('button', { name: en.tutor.talk.interrupt }).click();
  await expect.poll(() => calls).toBe(2);
  await talk.getByRole('button', { name: en.tutor.talk.end }).click();
  await expect(talk).toBeHidden();
});

test('talk mode: a tap that comes just as the answer ends doesn’t switch the microphone off', async ({ page }) => {
  await fakeMic(page);
  let calls = 0;
  await page.route('**/api/ai/tutor', (route) => { calls++; return route.fulfill({ headers: { 'Content-Type': 'text/event-stream' }, body: 'data: {"text":"Yes."}\n\ndata: [DONE]\n\n' }); });
  await onboard(page);
  await page.goto('/tutor');
  // Taps the orb the moment it says "Listening" again after the answer.
  await page.evaluate((send) => {
    (window as unknown as { __say: string[] }).__say.push('Is a half more than a third?', '', 'And why?');
    let answered = false;
    new MutationObserver(() => {
      const orb = document.querySelector<HTMLButtonElement>('.talk-orb');
      if (orb?.classList.contains('talk-orb-speaking')) answered = true;
      else if (answered && orb?.getAttribute('aria-label') === send) { answered = false; orb.click(); }
    }).observe(document.body, { subtree: true, childList: true, attributes: true });
  }, en.tutor.talk.send);
  await page.getByRole('button', { name: en.tutor.talk.open }).click();
  await expect.poll(() => calls, { timeout: 15_000 }).toBe(2);
});

test('talk mode: a failed answer can be asked for again without speaking, and half an answer stays', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await fakeMic(page);
  const asked: string[][] = [];
  await page.route('**/api/ai/tutor', (route) => {
    asked.push((route.request().postDataJSON() as { input: { messages: { content: string }[] } }).input.messages.map((m) => m.content.trim()));
    if (asked.length === 1) return route.fulfill({ status: 502, contentType: 'application/json', body: '{"error":"busy"}' });
    // The second one breaks off in the middle of its second sentence.
    return route.fulfill({ headers: { 'Content-Type': 'text/event-stream' }, body: `data: ${JSON.stringify({ text: asked.length === 2 ? 'A quarter is one of four parts. And a half' : 'is two of them.' })}\n\n${asked.length === 2 ? 'data: {"error":"cut"}' : 'data: [DONE]'}\n\n` });
  });
  await onboard(page);
  await page.goto('/tutor');
  await page.evaluate(() => { (window as unknown as { __say: string[] }).__say.push('What is a quarter?'); });
  await page.getByRole('button', { name: en.tutor.talk.open }).click();
  const talk = page.getByRole('dialog', { name: en.tutor.talk.title });
  await expect(talk.getByRole('alert')).toBeVisible();
  await expect(talk.getByText('What is a quarter?')).toBeVisible();
  await page.evaluate(() => { (window as unknown as { __say: string[] }).__say.push('Go on'); });
  await talk.getByRole('button', { name: en.common.tryAgain }).click();
  await expect(talk.getByText('A quarter is one of four parts. And a half')).toBeVisible();
  // It listens again by itself, and the tutor sees what it had already said.
  await expect.poll(() => asked.length, { timeout: 20_000 }).toBe(3);
  expect(asked[1]).toEqual(['What is a quarter?']);
  expect(asked[2]).toEqual(['What is a quarter?', 'A quarter is one of four parts. And a half', 'Go on']);
  await expect(talk.getByText('is two of them.')).toBeVisible();
});

test('talk mode: a pause to think doesn’t cut the student off', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await fakeMic(page);
  const asked: string[] = [];
  await page.route('**/api/ai/tutor', (route) => {
    asked.push((route.request().postDataJSON() as { input: { messages: { content: string }[] } }).input.messages.at(-1)!.content);
    return route.fulfill({ headers: { 'Content-Type': 'text/event-stream' }, body: 'data: {"text":"Yes."}\n\ndata: [DONE]\n\n' });
  });
  await onboard(page);
  await page.goto('/tutor');
  // The browser stops listening at the first pause; the rest of the sentence comes after it.
  await page.evaluate(() => { (window as unknown as { __say: string[] }).__say.push('Is a half', 'bigger than', 'a third?'); });
  await page.getByRole('button', { name: en.tutor.talk.open }).click();
  await expect.poll(() => asked.length, { timeout: 15_000 }).toBe(1);
  expect(asked[0]).toBe('Is a half bigger than a third?');
});

for (const [lang, reply, shown, said] of [
  ['en', 'Half and a quarter: $\\frac{1}{2} + \\frac{1}{4} = \\frac{3}{4}$. And 3 - 5 = -2.', 'Half and a quarter', ['Half and a quarter: 1 over 2, plus 1 over 4, equals 3 over 4.', 'And 3 minus 5 equals minus 2.']],
  ['he', 'חצי ועוד רבע: $\\frac{1}{2} + \\frac{1}{4} = \\frac{3}{4}$. וגם 3 - 5 = -2.', 'חצי ועוד רבע', ['חצי ועוד רבע: 1 חלקי 2, ועוד 1 חלקי 4, שווה 3 חלקי 4.', 'וגם 3 פחות 5 שווה מינוס 2.']],
] as const) {
  test(`a formula in the tutor's spoken answer is said in words and shown as a formula (${lang})`, async ({ page }) => {
    await fakeMic(page);
    await page.addInitScript((l) => {
      const said: string[] = [];
      (window as unknown as { __said: string[] }).__said = said;
      const voice = { lang: l === 'he' ? 'he-IL' : 'en-US', name: 'Test', voiceURI: 'test', default: true, localService: true };
      Object.defineProperty(window, 'SpeechSynthesisUtterance', { value: class { onend: (() => void) | null = null; constructor(public text: string) {} } });
      Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => [voice], addEventListener() {}, removeEventListener() {}, cancel() {}, pause() {}, resume() {},
        speak: (u: { text: string; onend: (() => void) | null }) => { said.push(u.text); setTimeout(() => u.onend?.(), 30); } } });
    }, lang);
    await page.route('**/api/ai/tutor', (route) => route.fulfill({ headers: { 'Content-Type': 'text/event-stream' }, body: `data: ${JSON.stringify({ text: reply })}\n\ndata: [DONE]\n\n` }));
    await onboard(page, { hebrew: lang === 'he' });
    await page.evaluate((l) => localStorage.setItem('bw.lectures', JSON.stringify([l])), lecture);
    const t = lang === 'he' ? he : en;
    await page.goto('/lectures/lec1');
    await page.getByRole('button', { name: t.lectures.askPanel.open, exact: true }).click();
    await page.evaluate(() => { (window as unknown as { __say: string[] }).__say.push('?'); });
    await page.getByRole('button', { name: t.tutor.talk.open }).click();
    const line = page.getByRole('dialog', { name: t.tutor.talk.title }).getByRole('listitem').filter({ hasText: shown });
    await expect(line.locator('.katex').first()).toBeVisible();
    await expect.poll(() => page.evaluate(() => (window as unknown as { __said: string[] }).__said)).toEqual(said);
  });
}

for (const [lang, reply, right] of [
  ['en', 'Nearly. Three times fourteen is forty-four. Shall we go on?', '42, not 44'],
  ['ar', 'تقريبًا. ثلاثة ضرب أربعة عشر يساوي أربعة وأربعين. هل نكمل؟', 'وليس'],
] as const) test(`talk mode: a wrong sum in the answer is put right, on the screen and aloud (${lang})`, async ({ page }) => {
  await fakeMic(page);
  await page.addInitScript((code) => {
    const w = window as unknown as { __said: string[] };
    w.__said = [];
    const voice = { lang: code, name: code, voiceURI: code, localService: true, default: true };
    speechSynthesis.getVoices = () => [voice as SpeechSynthesisVoice];
    // The real one only takes real voices.
    window.SpeechSynthesisUtterance = class { onend = null; constructor(public text: string) {} } as unknown as typeof SpeechSynthesisUtterance;
    speechSynthesis.speak = (u) => { w.__said.push(u.text); setTimeout(() => u.onend?.(new Event('end') as SpeechSynthesisEvent), 20); };
  }, lang);
  const body = reply.split(' ').map((w) => `data: ${JSON.stringify({ text: `${w} ` })}\n\n`).join('') + 'data: [DONE]\n\n';
  await page.route('**/api/ai/tutor', (route) => route.fulfill({ headers: { 'Content-Type': 'text/event-stream' }, body }));
  await onboard(page, { locale: lang });
  await page.goto('/tutor');
  const tt = (lang === 'ar' ? ar : en).tutor.talk;
  await page.evaluate(() => { (window as unknown as { __say: string[] }).__say.push('?'); });
  await page.getByRole('button', { name: tt.open }).first().click();
  const talk = page.getByRole('dialog', { name: tt.title });
  await expect(talk.getByTestId('sum-check')).toContainText(right);
  await expect.poll(() => page.evaluate(() => (window as unknown as { __said: string[] }).__said.join(' '))).toContain(lang === 'ar' ? 'يساوي 42' : 'equals 42, not 44');
});
