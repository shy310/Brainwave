import { cn } from '@/lib/cn';
import { balance, gap, inOrder, sells, wants, type Market, type MarketWords } from '@shared/market';
import { HALO, INK, useSlide } from './ink';

const SMALL = 'text-[max(0.6875rem,2.4cqw)] leading-tight tabular-nums';
const L = 11, R = 64, T = 5, B = 42.5;
export const priceAt = (y: number, top: number) => ((B - y) / (B - T)) * top;

/** How long the price takes to its new place. */
const PRICE_MS = 700;

/**
 * Buyers and sellers on the graph every economics book has: price upwards, how many to the right. Each blue face stands at the most
 * that person would pay, each yellow ticket at the least it would be sold for. The price is a line; whoever can't agree to it fades.
 */
export const MarketDrawing = ({ market, before, price, words, names, top, most, faces = true, tickets = true, token = 'ticket', counts = true, live = false, still }: {
  market: Market; /** Where they stood before something changed. */ before?: Partial<Market>; price: number | null; words: MarketWords; names: [buyers: string, sellers: string];
  /** The highest price and the most people the picture has room for: one for all pictures that are compared. */
  top: number; most: number; faces?: boolean; tickets?: boolean; token?: 'ticket' | 'tag'; /** The numbers beside it; without them the student has to read the picture. */ counts?: boolean; /** Follow a hand, without gliding. */ live?: boolean; still?: boolean;
}) => {
  const m = inOrder(market), was = before && inOrder({ buyers: before.buyers ?? [], sellers: before.sellers ?? [] });
  const x = (i: number) => L + ((i + 0.5) / most) * (R - L), y = (p: number) => B - (p / top) * (B - T);
  const at = useSlide({ price: [price ?? 0], ...Object.fromEntries([...m.buyers.map((b, i) => [`b${i}`, [b]]), ...m.sellers.map((s, i) => [`s${i}`, [s]])]) }, PRICE_MS);
  const p = live ? price ?? 0 : at.price[0], shown = price === null ? null : Math.round(p);
  const step = Math.min(2.1, (R - L) / most / 2.5), floor = m.sellers.every((s) => s === 0), side = R + 3.5;
  const line = (all: readonly number[]) => all.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(2)} ${y(v).toFixed(2)}`).join('');
  /** Everything for sale at any price: the line stands straight up at the last one, so it crosses the other line exactly at the price that fits. */
  const stock = (all: readonly number[]) => (all.every((v) => v === 0) ? `M${x(all.length - 1)} ${B}V${T}` : line(all));
  const n = shown === null || !counts ? null : { wants: wants(m, shown), sells: sells(m, shown), gap: gap(m, shown) };
  const every = top > 12 ? 4 : 2;
  return (
    <div data-testid="market" data-price={shown ?? ''} data-gap={n?.gap ?? ''} data-fits={shown !== null && balance(m).includes(shown) ? '' : undefined}>
      <svg viewBox="0 0 100 50" direction="ltr" className="absolute inset-0 size-full" aria-hidden="true">
        <g stroke="#fff" strokeOpacity="0.13" strokeWidth="0.25">{Array.from({ length: Math.floor(top / every) }, (_, i) => <path key={i} d={`M${L} ${y((i + 1) * every)}H${R}`} />)}</g>
        <path d={`M${L} ${T}V${B}H${R}`} fill="none" stroke="#fff" strokeWidth="0.45" />
        {was && faces && was.buyers.length > 0 && <path d={line(was.buyers)} fill="none" stroke={INK.blue} strokeOpacity="0.75" strokeWidth="0.5" strokeDasharray="1 1.2" data-was="buyers" />}
        {was && tickets && was.sellers.length > 0 && <path d={stock(was.sellers)} fill="none" stroke={INK.yellow} strokeOpacity="0.75" strokeWidth="0.5" strokeDasharray="1 1.2" data-was="sellers" />}
        {tickets && (
          <g className={still ? undefined : 'stage-fade'}>
            <path d={stock(m.sellers.map((s, i) => at[`s${i}`]?.[0] ?? s))} fill="none" stroke={INK.yellow} strokeWidth="0.7" />
            {m.sellers.map((s, i) => {
              const on = shown === null || s <= shown;
              if (token === 'tag') return <path key={i} transform={`translate(${x(i)} ${y(at[`s${i}`]?.[0] ?? s)})`} d={`M${-step * 0.95} ${-step * 0.75}h${step * 1.2}l${step * 0.75} ${step * 0.75}l${-step * 0.75} ${step * 0.75}h${-step * 1.2}z`} fill={on ? INK.yellow : '#0b2559'} stroke={on ? '#0b2559' : INK.yellow} strokeWidth="0.35" strokeOpacity={on ? 1 : 0.65} />;
              return <path key={i} d={`M${x(i) - step * 1.1} ${(floor ? B - step : y(s)) - step * 0.75}h${step * 2.2}v${step * 0.45}a${step * 0.3} ${step * 0.3} 0 0 0 0 ${step * 0.6}v${step * 0.45}h${-step * 2.2}v${-step * 0.45}a${step * 0.3} ${step * 0.3} 0 0 0 0 ${-step * 0.6}z`} fill={on ? INK.yellow : '#0b2559'} stroke={INK.yellow} strokeWidth="0.35" strokeOpacity={on ? 1 : 0.55} />;
            })}
          </g>
        )}
        {faces && (
          <g className={still ? undefined : 'stage-fade'}>
            <path d={line(m.buyers.map((b, i) => at[`b${i}`]?.[0] ?? b))} fill="none" stroke={INK.blue} strokeWidth="0.7" />
            {m.buyers.map((b, i) => {
              const on = shown === null || b >= shown, r = step;
              return (
                <g key={i} transform={`translate(${x(i)} ${y(at[`b${i}`]?.[0] ?? b)})`} data-buyer={on ? 'in' : 'out'}>
                  <circle r={r} fill={on ? INK.blue : '#0b2559'} stroke={on ? '#fff' : INK.blue} strokeOpacity={on ? 1 : 0.6} strokeWidth="0.35" />
                  <g fill={on ? '#0b2559' : INK.blue}><circle cx={-r * 0.35} cy={-r * 0.12} r={r * 0.15} /><circle cx={r * 0.35} cy={-r * 0.12} r={r * 0.15} /></g>
                  <path d={on ? `M${-r * 0.4} ${r * 0.3}q${r * 0.4} ${r * 0.35} ${r * 0.8} 0` : `M${-r * 0.35} ${r * 0.4}h${r * 0.7}`} fill="none" stroke={on ? '#0b2559' : INK.blue} strokeWidth={r * 0.16} strokeLinecap="round" />
                </g>
              );
            })}
          </g>
        )}
        {price !== null && <g data-testid="price-line"><path d={`M${L} ${y(p)}H${R}`} stroke="#0b2559" strokeWidth="1.5" strokeOpacity="0.6" /><path d={`M${L} ${y(p)}H${R}`} stroke="#fff" strokeWidth="0.7" /><circle cx={R} cy={y(p)} r="1" fill="#fff" /></g>}
      </svg>
      {Array.from({ length: Math.floor(top / every) }, (_, i) => (i + 1) * every).filter((v) => price === null || Math.abs(v - p) > top / 8).map((v) => <p key={v} className={cn('absolute -translate-y-1/2 text-white/85', SMALL)} style={{ right: `${101.5 - L}%`, top: `${y(v) * 2}%` }}>{v}</p>)}
      <p className={cn('absolute font-semibold text-white', SMALL)} style={{ left: '1.5%', top: '1%' }}><bdi>{words.price}</bdi></p>
      <p className={cn('absolute -translate-x-full font-semibold text-white', SMALL)} style={{ left: `${R}%`, top: `${(B + 1.6) * 2}%` }}><bdi>{words.people}</bdi></p>
      {/* What the price does, counted. */}
      <div className="absolute flex flex-col gap-[1.6cqw]" style={{ left: `${side}%`, right: '1.5%', top: '9%' }} dir="auto">
        {faces && <Count dot={INK.blue} name={names[0] || words.wants} n={n?.wants} />}
        {tickets && <Count dot={INK.yellow} name={names[1] || words.sells} n={n?.sells} />}
        {n && faces && tickets && (
          <p className={cn('rounded-[1.6cqw] px-[1.6cqw] py-[1cqw] text-[max(0.6875rem,2.7cqw)] font-bold leading-tight', n.gap === 0 ? 'bg-[#6fe0a8] text-[#0b2559]' : 'bg-white/15 text-white', HALO, n.gap === 0 && '[text-shadow:none]')} data-testid="verdict">
            {n.gap === 0 ? words.fits : <>{n.gap > 0 ? words.short : words.left}: <bdi className="tabular-nums">{Math.abs(n.gap)}</bdi></>}
          </p>
        )}
      </div>
      {price !== null && <p className="absolute -translate-y-1/2 rounded-full bg-white px-[1.6cqw] py-[0.6cqw] text-[max(0.75rem,3cqw)] font-bold leading-none tabular-nums text-[#0b2559]" style={{ right: `${100.6 - L}%`, top: `${y(p) * 2}%` }}>{shown}</p>}
    </div>
  );
};
const Count = ({ dot, name, n }: { dot: string; name: string; n?: number }) => (
  <p className="flex items-start gap-[1.2cqw] text-[max(0.6875rem,2.6cqw)] font-semibold leading-tight text-white">
    <span className="mt-[0.25em] size-[0.75em] shrink-0 rounded-full" style={{ background: dot }} aria-hidden="true" />
    <span className="min-w-0"><bdi>{name}</bdi>{n !== undefined && <>: <bdi className="font-bold tabular-nums">{n}</bdi></>}</span>
  </p>
);
