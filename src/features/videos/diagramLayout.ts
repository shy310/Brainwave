import type { DiagramEdge } from '@shared/media';

/**
 * Where each diagram box sits, as percentages of the drawing area (left-to-right).
 * A loop (an arrow back to an earlier box) is drawn as a ring; otherwise boxes
 * are laid out in columns by how far along the arrows they are.
 */
export const layoutDiagram = (count: number, edges: DiagramEdge[]): { x: number; y: number }[] => {
  if (count === 0) return [];
  if (edges.length === 0) return Array.from({ length: count }, (_, i) => ({ x: 10 + (80 * (i + 0.5)) / count, y: 50 }));
  if (edges.some((e) => e.from > e.to)) {
    return Array.from({ length: count }, (_, i) => {
      const a = -Math.PI / 2 + (2 * Math.PI * i) / count;
      return { x: 50 + 36 * Math.cos(a), y: 50 + 34 * Math.sin(a) };
    });
  }
  // Longest path from a starting box; edges only go forwards here, so this settles.
  const level = new Array<number>(count).fill(0);
  for (let pass = 0; pass < count; pass++) {
    for (const e of edges) level[e.to] = Math.max(level[e.to], level[e.from] + 1);
  }
  const columns = Math.max(...level) + 1;
  const rowOf: number[] = [];
  const perColumn = new Array<number>(columns).fill(0);
  level.forEach((l, i) => { rowOf[i] = perColumn[l]++; });
  return level.map((l, i) => ({ x: 10 + (80 * (l + 0.5)) / columns, y: 8 + (84 * (rowOf[i] + 0.5)) / perColumn[l] }));
};
