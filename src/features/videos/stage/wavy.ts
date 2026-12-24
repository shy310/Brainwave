/** The outline of a wrinkled pea, about 1 wide in every direction. */
export const WAVY = (() => {
  const at = Array.from({ length: 60 }, (_, i) => { const a = (i / 60) * Math.PI * 2, r = 0.9 + 0.1 * Math.cos(a * 9); return `${(Math.cos(a) * r).toFixed(3)},${(Math.sin(a) * r).toFixed(3)}`; });
  return `M${at.join('L')}Z`;
})();
