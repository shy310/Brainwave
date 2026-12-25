import { useMemo } from 'react';
import { cn } from '@/lib/cn';
import { isHappy, playTrade } from '@shared/trade';
import type { LessonScene, Stage } from '@shared/videoLesson';
import { PICTURE } from '../pictures';
import { INK, useSlide, useStill } from './ink';

/** Where everybody stands, for two, three and four people. */
const PLACES: Record<number, [number, number][]> = { 2: [[21, 25], [79, 25]], 3: [[19, 36], [81, 36], [50, 12]], 4: [[19, 12], [81, 12], [19, 36], [81, 36]] };
const FACES = [INK.blue, INK.green, INK.purple, INK.red];
/** What they want hangs on one side of the face, what they have on the other. */
const ASIDE = 12.5, FACE = 6;

const Badge = ({ x, y, ok }: { x: number; y: number; ok: boolean }) => (
  <g transform={`translate(${x} ${y})`} data-ok={ok}>
    <circle r="2.7" fill={ok ? INK.green : INK.red} stroke="#0b2559" strokeWidth="0.6" />
    <path d={ok ? 'M-1.3 0.1L-0.3 1.1L1.4 -1' : 'M-1 -1L1 1M1 -1L-1 1'} fill="none" stroke="#0b2559" strokeWidth="0.75" strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

/** People who have one thing and want another. Who has what comes from trade.ts, step by step. */
export const Trade = ({ scene, stage }: { scene: LessonScene; stage: Stage }) => {
  const key = scene.items.map((it) => it.text).join('\n');
  const frames = useMemo(() => playTrade(key.split('\n')), [key]);
  const isStill = useStill(stage.shown);
  const at = scene.items.findLastIndex((it) => stage.shown.has(it.id));
  const { people, deed } = frames[Math.max(0, at)], places = PLACES[people.length];
  const spot = Object.fromEntries(people.map((p, i) => [p.key, places[i]]));
  const things = useSlide(Object.fromEntries(people.flatMap((p) => [
    // A second thing goes to the side where there is room.
    ...p.has.map((g, i) => [`good-${g.id}`, [spot[p.key][0] + ASIDE, spot[p.key][1] + i * (spot[p.key][1] < 25 ? 10.5 : -10.5)]]),
    ...p.coins.map((c, i) => [c, [spot[p.key][0] - 7 - i * 3.5, spot[p.key][1] + 5]]),
  ] as [string, number[]][])), 1100);
  if (at < 0) return null;
  const pair = deed && 'b' in deed ? [spot[deed.a], spot[deed.b]] : null;
  return (
    <div className={cn('absolute inset-0', !isStill(scene.items[0].id) && 'stage-fade')} data-testid="trade" data-hands={people.map((p) => `${p.key}:${p.has.map((g) => g.what).join('+') || '-'}${p.coins.length ? `+${p.coins.length}` : ''}`).join(' ')}>
      <svg viewBox="0 0 100 50" direction="ltr" className="absolute inset-0 size-full overflow-visible" aria-hidden="true">
        {pair && <line key={`${deed!.do}${at}`} x1={pair[0][0]} y1={pair[0][1]} x2={pair[1][0]} y2={pair[1][1]} stroke="#fff" strokeOpacity="0.55" strokeWidth="0.7" strokeLinecap="round" strokeDasharray="0.1 1.8" className="stage-fade" />}
        {people.map((p, i) => {
          const [x, y] = spot[p.key], happy = isHappy(p), Want = PICTURE[p.wants];
          const asked = deed?.do === 'ask' ? (deed.a === p.key ? deed.gets[0] : deed.b === p.key ? deed.gets[1] : null) : null;
          return (
            <g key={p.key} data-person={p.key} data-happy={happy || undefined}>
              <circle cx={x} cy={y} r={FACE + 1.1} fill="#0b2559" /><circle cx={x} cy={y} r={FACE} fill={FACES[i]} />
              <g fill="#0b2559"><circle cx={x - 2.1} cy={y - 1} r="0.8" /><circle cx={x + 2.1} cy={y - 1} r="0.8" /></g>
              <path d={happy ? `M${x - 2.6} ${y + 1.4}q2.6 3.2 5.2 0z` : `M${x - 1.8} ${y + 2.2}h3.6`} fill={happy ? '#0b2559' : 'none'} stroke="#0b2559" strokeWidth="0.8" strokeLinecap="round" strokeLinejoin="round" />
              {/* A thought: what they want. It is gone once they have it. */}
              <g className="transition-opacity duration-500 motion-reduce:transition-none" style={{ opacity: happy ? 0 : 1 }}>
                <circle cx={x - 7.3} cy={y - 1.5} r="0.7" fill="#fff" /><circle cx={x - ASIDE} cy={y - 2.5} r="4.9" fill="#fff" />
                <Want x={x - ASIDE - 3.4} y={y - 5.9} size={6.8} color="#0b2559" weight="duotone" />
              </g>
              {happy && <Badge x={x - 6.2} y={y - 5} ok />}
              {asked !== null && <g className="stage-fade" key={at}><Badge x={x - ASIDE - 4} y={y + 1.4} ok={asked} /></g>}
            </g>
          );
        })}
        {people.flatMap((p) => p.has).map((good) => {
          const [x, y] = things[`good-${good.id}`], Good = PICTURE[good.what];
          return <g key={good.id} data-good={good.what} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)})`}><circle r="5" fill="#0b2559" stroke={INK.yellow} strokeWidth="0.6" /><Good x={-3.9} y={-3.9} size={7.8} color={INK.yellow} weight="fill" /></g>;
        })}
        {people.flatMap((p) => p.coins).map((c) => { const [x, y] = things[c]; return <g key={c} data-coin transform={`translate(${x.toFixed(2)} ${y.toFixed(2)})`}><circle r="3.1" fill="#f6cf6b" stroke="#a87812" strokeWidth="0.7" /><text dy="0.36em" textAnchor="middle" fontSize="4" fontWeight="800" fill="#0b2559">1</text></g>; })}
      </svg>
      {people.map((p) => (
        <p key={p.key} className="absolute -translate-x-1/2 whitespace-nowrap text-[max(0.75rem,3.6cqw)] font-bold leading-none" style={{ left: `${spot[p.key][0]}%`, top: `${(spot[p.key][1] + 8.6) * 2}%` }}><bdi>{p.name}</bdi></p>
      ))}
    </div>
  );
};
