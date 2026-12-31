/** Arrows that point to the right. */
export const ARROW = /([→⇒⟶➜➔])/;
const RTL = /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufeff]/, LETTER = /\p{L}/gu;

/** Is this text read from right to left at its arrow? By the letters on both sides of it; when they differ, by how the text begins. */
export const arrowsTurn = (text: string): boolean => {
  const at = text.search(ARROW); if (at < 0 || !RTL.test(text)) return false;
  const before = text.slice(0, at).match(LETTER)?.at(-1), after = text.slice(at + 1).match(LETTER)?.[0];
  const sides = [before, after].filter((c) => c !== undefined).map((c) => RTL.test(c));
  if (sides.every(Boolean)) return true;
  return sides.some(Boolean) && RTL.test(text.match(LETTER)?.[0] ?? '');
};
