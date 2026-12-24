import type { CheatFormat } from '@shared/cheatSheet';
import { RichInline } from '@/ui/Rich';
import { cn } from '@/lib/cn';
import { Network } from '@/ui/icons';

/** Drawings of what you're about to make, shown before it exists. Decoration for the eye only. */

const line = 'fill-brand-500/25 dark:fill-white/20';
const head = 'fill-brand-600 dark:fill-brand-400';

/** One block of a sheet: a heading and a few lines under it. */
const Block = ({ x, y, w, rows, dots }: { x: number; y: number; w: number; rows: number; dots?: boolean }) => (
  <g>
    <rect x={x} y={y} width={w * 0.45} height="5" rx="2.5" className={head} />
    {Array.from({ length: rows }, (_, i) => (
      <g key={i}>
        {dots && <circle cx={x + 2} cy={y + 14 + i * 8} r="1.6" className="fill-accent-400" />}
        <rect x={x + (dots ? 7 : 0)} y={y + 12 + i * 8} width={(w - (dots ? 7 : 0)) * [1, 0.82, 0.93, 0.7][i % 4]} height="3.6" rx="1.8" className={line} />
      </g>
    ))}
  </g>
);

const Table = ({ x, y, w, rows }: { x: number; y: number; w: number; rows: number }) => (
  <g>
    <rect x={x} y={y} width={w * 0.35} height="5" rx="2.5" className={head} />
    <rect x={x} y={y + 10} width={w} height="10" rx="2" className="fill-accent-400" />
    {Array.from({ length: rows }, (_, i) => (
      <g key={i}>
        {[0, 1, 2].map((c) => <rect key={c} x={x + 4 + (c * w) / 3} y={y + 25 + i * 10} width={w / 3 - 12 - ((i + c) % 3) * 4} height="3.6" rx="1.8" className={line} />)}
        <rect x={x} y={y + 31.5 + i * 10} width={w} height="0.8" className={line} />
      </g>
    ))}
  </g>
);

/** A small paper sheet in the chosen format, so you can see which one you want. */
export const SheetSketch = ({ format, busy }: { format: CheatFormat; busy?: boolean }) => (
  <svg viewBox="0 0 150 190" aria-hidden="true" className={cn('h-52 w-auto rtl:-scale-x-100', busy && 'animate-pulse motion-reduce:animate-none')}>
    <rect x="9" y="8" width="132" height="176" rx="8" className="fill-accent-400" transform="rotate(3 75 95)" />
    <rect x="9" y="6" width="132" height="176" rx="8" className="fill-white stroke-line dark:fill-brand-900" />
    <rect x="21" y="18" width="62" height="7" rx="3.5" className="fill-brand-950 dark:fill-white" />
    <g key={format} className="animate-fade-up">
      {format === 'bullets' && <><Block x={21} y={36} w={108} rows={4} dots /><Block x={21} y={86} w={108} rows={4} dots /><Block x={21} y={136} w={108} rows={3} dots /></>}
      {format === 'columns' && <>{[21, 79].map((x, i) => <g key={x}><Block x={x} y={36} w={50} rows={i ? 6 : 4} /><Block x={x} y={i ? 102 : 86} w={50} rows={i ? 7 : 9} /></g>)}</>}
      {format === 'tables' && <><Table x={21} y={36} w={108} rows={4} /><Table x={21} y={112} w={108} rows={3} /></>}
    </g>
  </svg>
);

const CORNERS = [[66, 34], [234, 136], [234, 34], [66, 136]] as const;

/** The start of the map: the headings of the lecture's notes around the middle. Places without a heading stay small and empty. */
export const MapSketch = ({ headings, busy }: { headings: string[]; busy?: boolean }) => (
  <div aria-hidden="true" className={cn('relative aspect-[300/170] w-full max-w-md text-xs font-semibold sm:text-sm', busy && 'animate-pulse motion-reduce:animate-none')}>
    <svg viewBox="0 0 300 170" className="absolute inset-0 size-full">
      {CORNERS.map(([x, y], i) => <path key={i} d={`M150 85 Q${(150 + x) / 2} ${y} ${x} ${y}`} className="fill-none stroke-brand-500/60" strokeWidth="1.8" strokeLinecap="round" strokeDasharray={headings[i] ? undefined : '1 6'} />)}
    </svg>
    <span className="absolute start-1/2 top-1/2 flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-brand-600 text-white rtl:translate-x-1/2"><Network className="size-7" /></span>
    {CORNERS.map(([x, y], i) => (
      <span key={i} style={{ left: `${(x / 300) * 100}%`, top: `${(y / 170) * 100}%` }}
        className={cn('absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center text-center text-brand-950', i % 2 ? 'bg-accent-400' : 'bg-brand-100',
          headings[i] ? 'min-h-9 w-max max-w-[42%] rounded-2xl px-3 py-1.5' : 'size-5 rounded-full')}>
        {headings[i] && <span className="line-clamp-3" dir="auto"><RichInline text={headings[i]} /></span>}
      </span>
    ))}
  </div>
);
