import { useMemo } from 'react';
import { samplePlot } from '@shared/math/plot';

/** y = fn(x) as a still picture in page colours, for notes and print. (Lessons draw theirs in stage/Plot.tsx.) */
export const Graph = ({ fn, xMin, xMax }: { fn: string; xMin: number; xMax: number }) => {
  const { paths, yMin, yMax } = useMemo(() => {
    const lines = samplePlot(fn, xMin, xMax);
    const ys = lines.flat().map((p) => p.y);
    let lo = Math.min(...ys, 0), hi = Math.max(...ys, 0);
    if (hi - lo < 1e-6) { lo -= 1; hi += 1; }
    const pad = (hi - lo) * 0.1;
    lo -= pad; hi += pad;
    const W = 160, H = 90;
    const sx = (x: number) => ((x - xMin) / (xMax - xMin)) * W;
    const sy = (y: number) => H - ((y - lo) / (hi - lo)) * H;
    return {
      yMin: lo, yMax: hi,
      paths: lines.map((l) => l.map((p, i) => `${i ? 'L' : 'M'}${sx(p.x).toFixed(2)},${sy(p.y).toFixed(2)}`).join(' ')),
    };
  }, [fn, xMin, xMax]);
  const W = 160, H = 90;
  const x0 = ((0 - xMin) / (xMax - xMin)) * W;
  const y0 = H - ((0 - yMin) / (yMax - yMin)) * H;
  return (
    <svg viewBox={`-4 -4 ${W + 8} ${H + 8}`} className="h-full w-full" role="img" aria-label={`y = ${fn}`}>
      {[...Array(9)].map((_, i) => <line key={`v${i}`} x1={(i * W) / 8} x2={(i * W) / 8} y1={0} y2={H} className="stroke-line" strokeWidth={0.3} />)}
      {[...Array(5)].map((_, i) => <line key={`h${i}`} y1={(i * H) / 4} y2={(i * H) / 4} x1={0} x2={W} className="stroke-line" strokeWidth={0.3} />)}
      {x0 >= 0 && x0 <= W && <line x1={x0} x2={x0} y1={0} y2={H} className="stroke-muted" strokeWidth={0.5} />}
      {y0 >= 0 && y0 <= H && <line y1={y0} y2={y0} x1={0} x2={W} className="stroke-muted" strokeWidth={0.5} />}
      <text x={2} y={H - 2} className="fill-muted" fontSize={4}>{xMin}</text>
      <text x={W - 2} y={H - 2} textAnchor="end" className="fill-muted" fontSize={4}>{xMax}</text>
      {paths.map((d, i) => <path key={i} d={d} fill="none" className="stroke-brand-600 dark:stroke-brand-300" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" />)}
    </svg>
  );
};
