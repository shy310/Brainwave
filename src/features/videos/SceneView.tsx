import { useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import katex from 'katex';
import { ArrowRight, CheckCircle2 } from '@/ui/icons';
import { RichInline } from '@/ui/Rich';
import { cn } from '@/lib/cn';
import { samplePlot } from '@shared/math/plot';
import { cleanEdges, type DiagramEdge, type Scene } from '@shared/media';
import { layoutDiagram } from './diagramLayout';

/** How many list items are visible, given how far the narration of this scene has got (0–1). */
export const visibleItems = (count: number, progress: number) => Math.max(1, Math.min(count, Math.ceil(progress * count)));

/** Where a line from the centre of a box towards (dx, dy) leaves the box. */
const exitFraction = (dx: number, dy: number, halfW: number, halfH: number) =>
  Math.min(dx ? halfW / Math.abs(dx) : Infinity, dy ? halfH / Math.abs(dy) : Infinity);

/** A labelled diagram: boxes appear as the narrator names them, and arrows join them as both ends are on screen. */
const Diagram = ({ items, edges: rawEdges, shown }: { items: string[]; edges?: DiagramEdge[]; shown: number }) => {
  const edges = useMemo(() => cleanEdges(rawEdges, items.length), [rawEdges, items.length]);
  const rtl = typeof document !== 'undefined' && document.documentElement.dir === 'rtl';
  const spots = useMemo(() => layoutDiagram(items.length, edges).map((p) => (rtl ? { ...p, x: 100 - p.x } : p)), [items.length, edges, rtl]);
  const markerId = `bw${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const area = useRef<HTMLDivElement>(null);
  const boxes = useRef<(HTMLDivElement | null)[]>([]);
  const [geo, setGeo] = useState<{ w: number; h: number; sizes: { w: number; h: number }[] }>({ w: 0, h: 0, sizes: [] });

  useLayoutEffect(() => {
    const el = area.current;
    if (!el) return;
    const measure = () => setGeo({
      w: el.clientWidth, h: el.clientHeight,
      sizes: boxes.current.map((b) => ({ w: b?.offsetWidth ?? 0, h: b?.offsetHeight ?? 0 })),
    });
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [items, spots]);

  const active = shown - 1;
  const centre = (i: number) => ({ x: (spots[i].x / 100) * geo.w, y: (spots[i].y / 100) * geo.h });
  const lines = geo.w ? edges.filter((e) => Math.max(e.from, e.to) < shown).map((e) => {
    const a = centre(e.from), b = centre(e.to);
    const dx = b.x - a.x, dy = b.y - a.y;
    const sa = geo.sizes[e.from] ?? { w: 0, h: 0 }, sb = geo.sizes[e.to] ?? { w: 0, h: 0 };
    const gap = 4;
    const t1 = Math.min(0.45, exitFraction(dx, dy, sa.w / 2 + gap, sa.h / 2 + gap));
    const t2 = Math.min(0.45, exitFraction(dx, dy, sb.w / 2 + gap + 3, sb.h / 2 + gap + 3));
    return {
      key: `${e.from}>${e.to}`, label: e.label, hot: e.from === active || e.to === active,
      x1: a.x + dx * t1, y1: a.y + dy * t1, x2: b.x - dx * t2, y2: b.y - dy * t2,
    };
  }) : [];

  return (
    <div ref={area} className="relative min-h-0 flex-1" data-testid="diagram">
      <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox={`0 0 ${Math.max(1, geo.w)} ${Math.max(1, geo.h)}`} aria-hidden="true">
        <defs>
          {(['cool', 'hot'] as const).map((tone) => (
            <marker key={tone} id={`${markerId}-${tone}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
              <path d="M0,0 L10,5 L0,10 z" className={tone === 'hot' ? 'fill-accent-400' : 'fill-white/55'} />
            </marker>
          ))}
        </defs>
        {lines.map((l) => (
          <line key={l.key} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} markerEnd={`url(#${markerId}-${l.hot ? 'hot' : 'cool'})`} strokeLinecap="round"
            className={cn('animate-fade-in transition-[stroke] duration-500', l.hot ? 'stroke-accent-400' : 'stroke-white/55')}
            strokeWidth={l.hot ? 2.5 : 1.75} />
        ))}
      </svg>
      {lines.filter((l) => l.label).map((l) => (
        <span key={`label-${l.key}`} dir="auto"
          className={cn('absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-[0.8cqw] bg-slate-950/85 px-[0.8cqw] py-[0.2cqw] text-[max(10px,1.7cqw)] animate-fade-in',
            l.hot ? 'text-accent-300' : 'text-white/75')}
          style={{ left: (l.x1 + l.x2) / 2, top: (l.y1 + l.y2) / 2 }}>
          {l.label}
        </span>
      ))}
      {items.map((it, i) => (
        <div key={i} ref={(el) => { boxes.current[i] = el; }} aria-hidden={i >= shown}
          className={cn('absolute max-w-[24cqw] -translate-x-1/2 -translate-y-1/2 rounded-[1.4cqw] border px-[1.6cqw] py-[1cqw] text-center text-[max(11px,2.2cqw)] font-medium leading-tight transition-[opacity,background-color,border-color,box-shadow] duration-500',
            i >= shown ? 'opacity-0' : 'opacity-100',
            i === active ? 'border-accent-400 bg-accent-400/20 shadow-[0_0_0_0.5cqw_rgb(255_203_69/0.18)]' : 'border-white/25 bg-white/10')}
          style={{ left: `${spots[i].x}%`, top: `${spots[i].y}%` }}>
          <span dir="auto"><RichInline text={it} /></span>
        </div>
      ))}
    </div>
  );
};

const Item = ({ shown, children, className }: { shown: boolean; children: React.ReactNode; className?: string }) => (
  <div className={cn('transition-[opacity,transform] duration-500', shown ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0', className)} aria-hidden={!shown}>
    {children}
  </div>
);

const Graph = ({ fn, xMin, xMax }: { fn: string; xMin: number; xMax: number }) => {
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
      {[...Array(9)].map((_, i) => <line key={`v${i}`} x1={(i * W) / 8} x2={(i * W) / 8} y1={0} y2={H} className="stroke-white/10" strokeWidth={0.3} />)}
      {[...Array(5)].map((_, i) => <line key={`h${i}`} y1={(i * H) / 4} y2={(i * H) / 4} x1={0} x2={W} className="stroke-white/10" strokeWidth={0.3} />)}
      {x0 >= 0 && x0 <= W && <line x1={x0} x2={x0} y1={0} y2={H} className="stroke-white/50" strokeWidth={0.5} />}
      {y0 >= 0 && y0 <= H && <line y1={y0} y2={y0} x1={0} x2={W} className="stroke-white/50" strokeWidth={0.5} />}
      <text x={2} y={H - 2} className="fill-white/60" fontSize={4}>{xMin}</text>
      <text x={W - 2} y={H - 2} textAnchor="end" className="fill-white/60" fontSize={4}>{xMax}</text>
      {paths.map((d, i) => (
        <path key={i} d={d} fill="none" className="stroke-accent-400 [animation:draw_2.4s_ease-out_forwards]" strokeWidth={1.4}
          strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1} />
      ))}
    </svg>
  );
};

const Equation = ({ latex }: { latex: string }) => {
  const html = useMemo(() => katex.renderToString(latex, { displayMode: true, throwOnError: false, strict: 'ignore', trust: false }), [latex]);
  return <div dir="ltr" className="max-w-full overflow-x-auto overflow-y-hidden text-[4.5cqw] animate-fade-up" dangerouslySetInnerHTML={{ __html: html }} />;
};

/** One animated video scene. Drawn on a 16:9 stage; sizes scale with the stage. */
export const SceneView = ({ scene, progress }: { scene: Scene; progress: number }) => {
  const shown = visibleItems(scene.items.length, progress);
  const heading = scene.heading && (
    <h3 className={cn('font-semibold tracking-tight animate-fade-up', scene.kind === 'title' ? 'text-[6.5cqw] leading-tight' : 'text-[4cqw]')} dir="auto">
      <RichInline text={scene.heading} />
    </h3>
  );

  switch (scene.kind) {
    case 'title':
      return (
        <div className="flex h-full flex-col items-center justify-center gap-[2cqw] px-[8cqw] text-center">
          {heading}
          {scene.items[0] && <p className="text-[max(11px,2.6cqw)] text-white/75 animate-fade-up [animation-delay:300ms]" dir="auto"><RichInline text={scene.items[0]} /></p>}
        </div>
      );
    case 'equation':
      return (
        <div className="flex h-full flex-col items-center justify-center gap-[3cqw] px-[6cqw] text-center">
          {heading}
          <Equation latex={scene.latex} />
          {scene.items[0] && <p className="text-[max(11px,2.4cqw)] text-white/75" dir="auto"><RichInline text={scene.items[0]} /></p>}
        </div>
      );
    case 'graph':
      return (
        <div className="flex h-full flex-col gap-[1.5cqw] px-[6cqw] py-[5cqw]">
          {heading}
          <p className="text-[max(11px,2.4cqw)] text-white/70" dir="ltr">y = {scene.fn}</p>
          <div className="min-h-0 flex-1" dir="ltr"><Graph fn={scene.fn} xMin={scene.xMin} xMax={scene.xMax} /></div>
        </div>
      );
    case 'flow':
      return (
        <div className="flex h-full flex-col justify-center gap-[4cqw] px-[6cqw]">
          {heading}
          <div className="flex items-center justify-center gap-[1.5cqw]">
            {scene.items.map((it, i) => (
              <div key={i} className="flex items-center gap-[1.5cqw]">
                {i > 0 && <Item shown={i < shown}><ArrowRight className="size-[3.5cqw] text-accent-400 rtl:rotate-180" aria-hidden="true" /></Item>}
                <Item shown={i < shown} className={cn('rounded-[1.5cqw] border px-[2cqw] py-[1.5cqw] text-center text-[max(11px,2.4cqw)] font-medium transition-[opacity,transform,background-color,border-color] duration-500',
                  i === shown - 1 ? 'border-accent-400 bg-accent-400/20' : 'border-white/20 bg-white/10')}>
                  <span dir="auto"><RichInline text={it} /></span>
                </Item>
              </div>
            ))}
          </div>
        </div>
      );
    case 'diagram':
      return (
        <div className="flex h-full flex-col gap-[2cqw] px-[5cqw] py-[4.5cqw]">
          {heading}
          <Diagram items={scene.items} edges={scene.edges} shown={shown} />
        </div>
      );
    default: {
      const numbered = scene.kind === 'steps';
      const check = scene.kind === 'summary';
      return (
        <div className="flex h-full flex-col justify-center gap-[3cqw] px-[8cqw]">
          {heading}
          <ul className="space-y-[1.8cqw]">
            {scene.items.map((it, i) => (
              <li key={i} aria-hidden={i >= shown} aria-current={i === shown - 1 && scene.items.length > 1 ? 'step' : undefined} dir="auto"
                className={cn('-mx-[1.2cqw] flex items-start gap-[1.5cqw] rounded-[1.2cqw] px-[1.2cqw] py-[0.5cqw] text-[max(11px,3cqw)] leading-snug transition-[opacity,transform,background-color] duration-500',
                  i >= shown ? 'translate-y-2 opacity-0' : i === shown - 1 && scene.items.length > 1 ? 'translate-y-0 bg-white/10 opacity-100' : scene.items.length > 1 ? 'translate-y-0 opacity-60' : 'translate-y-0 opacity-100')}>
                  {numbered ? <span className="flex size-[4cqw] shrink-0 items-center justify-center rounded-full bg-accent-500 text-[max(11px,2.2cqw)] font-bold text-slate-950">{i + 1}</span>
                    : check ? <CheckCircle2 className="mt-[0.3cqw] size-[3.4cqw] shrink-0 text-emerald-400" aria-hidden="true" />
                    : <span className="mt-[1.2cqw] size-[1.2cqw] shrink-0 rounded-full bg-accent-400" aria-hidden="true" />}
                  <span className="min-w-0"><RichInline text={it} /></span>
              </li>
            ))}
          </ul>
        </div>
      );
    }
  }
};
