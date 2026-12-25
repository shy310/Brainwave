import { HALF_LESSON } from '../../shared/examples/half';
import { expect, hasHorizontalOverflow, onboard, test } from './fixtures';

const last = (say: string) => say.split(/\} /).at(-1)!.split(/[.!?؟]/)[0].trim();

test('half off twice: the strips are cut, the question comes before the answer, and backwards works', async ({ page }) => {
  await onboard(page);
  await page.goto('/videos/example-half');
  const stage = page.getByTestId('stage'), strips = stage.getByTestId('strips');
  await stage.waitFor();
  await page.locator('summary').last().click();
  const line = (text: string) => page.locator('details p button').filter({ hasText: text }).first();
  await line('This strip is the whole price').click();
  await expect(strips).toHaveAttribute('data-strips', '"Price" 80');
  await line('Fifty percent off means').click();
  await expect(strips).toHaveAttribute('data-strips', '"Price" 40 + 40 gone = 40');
  // What is gone is as long as what is left.
  const wide = () => strips.locator('[data-piece] rect').evaluateAll((all) => all.map((x) => Math.round(x.getBoundingClientRect().width)));
  await expect.poll(async () => { const [a, b] = await wide(); return Math.abs(a - b) <= 1; }).toBe(true);
  await line('What do you pay?').click();
  await expect(stage.getByTestId('question-picture').getByTestId('strips')).toBeVisible();
  await stage.getByRole('button', { name: '0', exact: true }).click();
  await expect(stage.getByText('But it takes half of it')).toBeVisible();
  await line('And half of forty is twenty').click();
  await expect(strips.locator('[data-total]')).toHaveAttribute('data-total', '20');
  // Backwards: the numbers to find aren't in the picture, nor in what a program could read from it.
  await line('it’s twenty percent off').click();
  await expect(strips.locator('text', { hasText: '?' })).toHaveCount(2);
  await expect(strips.locator('text', { hasText: /^(10|50)$/ })).toHaveCount(0);
});

for (const [locale, width] of [['en', 1280], ['he', 320], ['ar', 390], ['ru', 320]] as const) {
  test(`numbers stay on their strips, and strips on the stage (${locale}, ${width}px)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 700 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await onboard(page, { locale } as never);
    await page.goto('/videos/example-half');
    const stage = page.getByTestId('stage');
    await stage.waitFor();
    await page.locator('summary').last().click();
    for (const [i, s] of HALF_LESSON[locale].scenes.entries()) {
      if (s.kind !== 'strips') continue;
      await page.locator('details p button').filter({ hasText: last(s.say) }).first().click();
      await expect(stage.getByTestId('strips')).toHaveAttribute('data-strips', s.items!.at(-1)!.text!);
      const out = await stage.evaluate((el) => {
        const box = el.getBoundingClientRect(), wrong: string[] = [];
        for (const g of el.querySelectorAll('[data-testid="strips"] [data-piece]')) { const r = g.querySelector('rect')!.getBoundingClientRect(), t = g.querySelector('text')!.getBoundingClientRect(); if (t.left < r.left || t.right > r.right) wrong.push(`number ${t.width} on ${r.width}: ${g.textContent}`); }
        for (const t of el.querySelectorAll('[data-testid="strips"] p, [data-testid="strips"] text, [data-testid="strips"] rect')) { const r = t.getBoundingClientRect(); if (r.left < box.left || r.right > box.right || r.bottom > box.bottom) wrong.push(`out: ${t.textContent}`); }
        const rows = [...el.querySelectorAll('[data-testid="strips"] p')].map((p) => p.getBoundingClientRect());
        for (const r of rows) for (const x of el.querySelectorAll('[data-testid="strips"] rect')) { const b = x.getBoundingClientRect(); if (r.bottom > b.top + 1.5 && r.top < b.bottom - 1.5) wrong.push('a name lies on a strip'); }
        return wrong;
      });
      expect(out, `scene ${i + 1}`).toEqual([]);
      if (process.env.SHOTS) await stage.screenshot({ path: `${process.env.SHOTS}/${locale}-${i + 1}.png` });
    }
    expect(await hasHorizontalOverflow(page)).toBe(false);
  });
}
