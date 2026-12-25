import type { Page } from '@playwright/test';

/** Words the browser broke in the middle because their box is too narrow ("Scienc-e"). Long addresses and codes may break. */
export const brokenWords = (page: Page) => page.evaluate(() => {
  const found: string[] = [], walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), range = document.createRange();
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const el = n.parentElement!;
    if (el.closest('.sr-only, .katex, svg, script, style, textarea, code, pre, [aria-hidden="true"]') || !el.getClientRects().length) continue;
    for (const m of n.textContent!.matchAll(/[\p{L}\p{M}]{2,22}/gu)) {
      range.setStart(n, m.index); range.setEnd(n, m.index + m[0].length);
      const tops = [...range.getClientRects()].filter((r) => r.width > 0.5).map((r) => Math.round(r.top));
      if (tops.length > 1 && Math.max(...tops) - Math.min(...tops) > 8) found.push(m[0]);
    }
  }
  return [...new Set(found)];
});
