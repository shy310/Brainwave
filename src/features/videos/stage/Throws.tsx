import { useEffect, useMemo, useRef, useState } from 'react';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import { facesOf, fraction, outcomeOf, saidKeys, throwAll, type Chance } from '@shared/chance';
import { chanceOf, type LessonScene, type Stage } from '@shared/videoLesson';
import { INK, stillMotion, useStill } from './ink';

/** Where the columns stand. */
const LEFT = 27, RIGHT = 99, TOP = 14;
const KINDS = [INK.yellow, INK.blue, INK.green, INK.purple];
const NAVY = '#0b2559';

/** Goes from where it is to `target`: a few throws one by one, many of them slowly at first and then in a rush. */
const useThrown = (target: number) => {
  const [n, setN] = useState(target), now = useRef(target);
  useEffect(() => {
    const from = now.current;
    if (target <= from || stillMotion()) { now.current = target; setN(target); return; }
    const few = target - from <= 20, ms = few ? Math.max(700, (target - from) * 240) : 2800, start = performance.now();
    let frame = 0;
    const step = (t: number) => {
      const k = Math.min(1, Math.max(0, t - start) / ms);
      now.current = Math.min(target, from + Math.ceil((target - from) * (few ? k : k ** 3)));
      setN(now.current);
      if (k < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target]);
  return n;
};

const PIPS = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
/** One face of a die, 2 wide around its middle. */
const Die = ({ face }: { face: number }) => (
  <g><rect x="-1" y="-1" width="2" height="2" rx="0.36" fill="#fff" />{PIPS[face].map((p) => <circle key={p} cx={((p % 3) - 1) * 0.52} cy={(Math.floor(p / 3) - 1) * 0.52} r="0.19" fill={NAVY} />)}</g>
);
/** A coin or a ball with its letter: two kinds never differ by colour alone. */
const Piece = ({ at, name }: { at: number; name: string }) => (
  <g><circle r="1" fill={KINDS[at % KINDS.length]} /><text y="0.4" textAnchor="middle" fontSize="1.15" fontWeight={700} fill={NAVY} className="font-sans">{name}</text></g>
);

/** What lies on the table after the last throw; before the first one, what will be thrown. */
const Table = ({ chance: c, thrown }: { chance: Chance; thrown?: number }) => {
  const faces = thrown === undefined ? null : facesOf(c, thrown);
  if (c.kind === 'dice') {
    const spot = [[[0, 0]], [[-5.2, -2], [5.2, 2]], [[-5.6, -4.6], [5.6, -4.6], [0, 5.6]]][c.n - 1];
    return <>{spot.map(([x, y], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${c.n > 1 ? [-7, 6, 3][i] : 0}) scale(${[7.4, 4.9, 4.4][c.n - 1]})`}><Die face={faces?.[i] ?? [6, 5, 4][i]} /></g>)}</>;
  }
  if (c.kind === 'coins') {
    const wide = Math.ceil(c.n / (c.n > 6 ? 3 : 2)), rows = Math.ceil(c.n / wide), size = c.n > 6 ? 2.5 : 3;
    return <>{Array.from({ length: c.n }, (_, i) => {
      const row = Math.floor(i / wide), inRow = Math.min(wide, c.n - row * wide), on = faces?.[i];
      return <circle key={i} cx={((i % wide) - (inRow - 1) / 2) * size * 2.25} cy={(row - (rows - 1) / 2) * size * 2.25} r={size} fill={on ? INK.yellow : 'none'} stroke={on ? INK.yellow : '#fff'} strokeWidth="0.5" />;
    })}</>;
  }
  if (c.kind === 'coin') return <g transform="scale(7.4)"><Piece at={faces?.[0] ?? 0} name={c.outcomes[faces?.[0] ?? 0].key} /></g>;
  // A bag you can look into, and the one that was drawn above it.
  const all = c.outcomes.flatMap((o, i) => Array<number>(o.ways).fill(i)), wide = all.length > 12 ? 5 : all.length > 6 ? 4 : 3, r = 9 / wide;
  return (
    <>
      {faces && <g transform="translate(0 -8.4) scale(3)"><Piece at={faces[0]} name={c.outcomes[faces[0]].key} /></g>}
      <path d="M-9.5,-4.6V6.5A3.5 3.5 0 0 0 -6,10H6A3.5 3.5 0 0 0 9.5,6.5V-4.6" fill="#16397f" stroke="#fff" strokeWidth="0.6" strokeLinecap="round" />
      {all.map((k, i) => <circle key={i} cx={(((i * 7) % all.length) % wide - (wide - 1) / 2) * r * 1.95} cy={8.8 - r - Math.floor(((i * 7) % all.length) / wide) * r * 1.9} r={r * 0.9} fill={KINDS[k]} />)}
    </>
  );
};

/** Something thrown again and again: a column for everything that can come, and a line where it should end up. Chances and throws come from chance.ts. */
export const Throws = ({ scene, stage }: { scene: LessonScene; stage: Stage }) => {
  const key = scene.items.map((it) => it.text).join('\n');
  const { all, came, top } = useMemo(() => {
    const all = key.split('\n').map((x) => chanceOf(x)!), last = all.at(-1)!;
    const came = throwAll(last).map((x) => ({ thrown: x, at: outcomeOf(last, x) }));
    // One scale for the whole scene: a column that shrinks really became less.
    const shares = all.flatMap((c) => c.outcomes.map((_, i) => came.slice(0, c.throws).filter((x) => x.at === i).length / c.throws));
    return { all, came, top: Math.max(...shares, ...last.outcomes.map((o) => o.ways / last.total)) };
  }, [key]);
  const { locale } = useI18n();
  const isStill = useStill(stage.shown);
  const at = Math.max(0, scene.items.findLastIndex((it) => stage.shown.has(it.id))), c = all[at], item = scene.items[at];
  const n = useThrown(stage.shown.has('throw') ? c.throws : 0);
  const counts = useMemo(() => { const k = c.outcomes.map(() => 0); for (let i = 0; i < n; i++) k[came[i].at]++; return k; }, [c, came, n]);
  if (!stage.shown.has(scene.items[0].id)) return null;

  const wide = (RIGHT - LEFT) / c.outcomes.length, few = c.outcomes.length <= 6, named = Boolean(c.outcomes[0].name);
  // A line of words under the numbers needs room of its own.
  const BASE = c.counted ? 38.5 : 41;
  const y = (share: number) => BASE - Math.min(1, share / top) * (BASE - TOP), x = (i: number) => LEFT + wide * (i + 0.5);
  const chance = stage.shown.has('chance'), said = new Set(chance ? saidKeys(stage.said ?? '') : []), pct = /%/.test(stage.said ?? '');
  const row = c.kind !== 'coins' && c.throws <= 12 ? came.slice(0, n) : [];
  return (
    <>
      <svg viewBox="0 0 100 50" direction="ltr" className={cn('absolute inset-0 size-full overflow-visible', !isStill(scene.items[0].id) && 'stage-fade')} aria-hidden="true" data-testid="throws" data-throws={n} data-counts={counts.join()}>
        <g transform="translate(12 19)"><Table chance={c} thrown={n ? came[n - 1].thrown : undefined} /></g>
        {row.map((r, i) => {
          const gap = Math.min(6, (RIGHT - LEFT) / 12);
          return (
            <g key={i} transform={`translate(${LEFT + gap * (i + 0.5)} 5) scale(${gap * 0.42})`} data-testid="thrown"><g className="stage-dot">
              {c.kind === 'dice' && c.n === 1 ? <Die face={r.at + 1} /> : named ? <Piece at={r.at} name={c.outcomes[r.at].key} />
                : <><rect x="-1" y="-1" width="2" height="2" rx="0.36" fill="#fff" /><text y="0.42" textAnchor="middle" fontSize="1.2" fontWeight={700} fill={NAVY} className="font-sans">{c.outcomes[r.at].key}</text></>}
            </g></g>
          );
        })}
        <path d={`M${LEFT},${BASE}H${RIGHT}`} stroke="#fff" strokeOpacity="0.6" strokeWidth="0.4" />
        {c.outcomes.map((o, i) => {
          const share = n ? counts[i] / n : 0, high = y(share), hit = said.has(o.key.toLowerCase());
          const should = y(o.ways / c.total);
          // "1/36" is wider than a narrow column: it stands above the neighbours too.
          const near = few ? [i] : [i - 1, i, i + 1].filter((k) => c.outcomes[k]);
          const free = Math.min(...near.map((k) => Math.min(y(n ? counts[k] / n : 0), y(c.outcomes[k].ways / c.total))));
          return (
            <g key={o.key} data-testid="column" data-key={o.key}>
              <rect x={x(i) - wide * 0.39} y={high} width={wide * 0.78} height={BASE - high} rx={Math.min(0.9, (BASE - high) / 2)} fill={named ? KINDS[i] : hit ? INK.yellow : INK.blue} />
              {few && n > 0 && <text x={x(i)} y={BASE - 1.6} textAnchor="middle" fontSize={counts[i] > 999 ? 3.3 : 3.7} fontWeight={700} fill={BASE - high > 4.8 ? NAVY : '#fff'} className="font-sans tabular-nums">{counts[i]}</text>}
              {!named && (c.outcomes.length < 13 || hit || (i % 2 === 0 && !near.some((k) => said.has(c.outcomes[k].key)))) && <text x={x(i)} y={BASE + 4.6} textAnchor="middle" fontSize={few ? 4.6 : 4.2} fontWeight={700} fill={hit ? INK.yellow : '#fff'} className="font-sans tabular-nums">{o.key}</text>}
              {chance && (
                <g className={isStill('chance') ? undefined : 'stage-fade'} data-testid="should">
                  <path d={`M${x(i) - wide * 0.45},${should}h${wide * 0.9}`} stroke={NAVY} strokeWidth="1.7" /><path d={`M${x(i) - wide * 0.45},${should}h${wide * 0.9}`} stroke="#fff" strokeWidth="0.7" />
                </g>
              )}
              {hit && <text x={x(i)} y={free - 1.6} textAnchor="middle" fontSize={few ? 5 : 4} fontWeight={700} fill={INK.yellow} stroke={NAVY} strokeWidth="0.9" paintOrder="stroke" className="font-sans tabular-nums">{pct ? `${Number(((o.ways / c.total) * 100).toFixed(1))}%` : fraction(o.ways, c.total)}</text>}
            </g>
          );
        })}
      </svg>
      <p className="absolute text-center font-semibold leading-tight" style={{ left: '0%', width: '24%', top: '66%' }}>
        <span className="block text-[6cqw] font-extrabold tracking-tight leading-none tabular-nums" dir="ltr">{n.toLocaleString(locale === 'ru' ? 'ru' : 'en')}</span>
        {item.note && <span className="block text-[max(0.6875rem,3.2cqw)] text-white/85" dir="auto">{item.note}</span>}
      </p>
      {(named || c.counted) && (
        <div className="absolute flex text-center text-[max(0.6875rem,3.2cqw)] font-semibold leading-tight" style={{ left: `${LEFT}%`, width: `${RIGHT - LEFT}%`, top: named ? '84%' : '89%' }}>
          {named ? c.outcomes.map((o) => <span key={o.key} className="min-w-0 flex-1" dir="auto">{o.name}</span>) : <span className="flex-1 text-white/85" dir="auto">{c.counted}</span>}
        </div>
      )}
    </>
  );
};
