import type { Locator } from '@playwright/test';

/** Where something is once it stands still. A page slides in when it opens; whoever measures too early drags past it. */
export const stillBox = async (el: Locator) => {
  await el.waitFor();
  await el.evaluate(async (node) => { for (let last = '', same = 0; same < 6;) { await new Promise(requestAnimationFrame); const b = node.getBoundingClientRect(), now = `${b.x},${b.y},${b.width}`; same = now === last ? same + 1 : 0; last = now; } });
  return (await el.boundingBox())!;
};
