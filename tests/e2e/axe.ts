import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import type { Page } from '@playwright/test';

const AXE = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');

/** What axe-core finds on the page as it is now (WCAG A and AA). */
export const violations = async (page: Page) => {
  // Not as a script tag: the app's content policy would refuse it, as it should.
  await page.evaluate(AXE);
  return page.evaluate(async () => {
    // With reduced motion every change is still a transition of 0.01 ms. On a busy machine axe could look in just that frame
    // and see dark text on a card that isn't white yet. Endless animations (Wave breathing) don't count.
    const ending = document.getAnimations().filter((a) => a.effect?.getComputedTiming().endTime !== Infinity && a.playState === 'running');
    await Promise.race([Promise.allSettled(ending.map((a) => a.finished)), new Promise((r) => setTimeout(r, 2000))]);
    const axe = (window as unknown as { axe: { run: (d: Document, o: object) => Promise<{ violations: { id: string; nodes: { target: string[] }[] }[] }> } }).axe;
    const r = await axe.run(document, { resultTypes: ['violations'], runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] });
    // A button that is half under the bar at the top counts as too small. It only is when it still is after scrolling a little.
    const small = r.violations.find((v) => v.id === 'target-size');
    if (small && scrollY > 0) {
      const y = scrollY; scrollTo({ top: y > 120 ? y - 80 : 0, behavior: 'instant' });
      const again = await axe.run(document, { resultTypes: ['violations'], runOnly: { type: 'rule', values: ['target-size'] } });
      scrollTo({ top: y, behavior: 'instant' });
      const still = new Set(again.violations.flatMap((v) => v.nodes.map((n) => n.target.join(' '))));
      small.nodes = small.nodes.filter((n) => still.has(n.target.join(' ')));
    }
    return r.violations.filter((v) => v.nodes.length).map((v) => `${v.id}: ${v.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(', ')}`);
  });
};
