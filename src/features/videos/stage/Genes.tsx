import { Fragment, useMemo } from 'react';
import { cn } from '@/lib/cn';
import { lookOf, pairText, shareOf, squareOf, type Cross } from '@shared/genes';
import { crossOf, type LessonScene, type Stage } from '@shared/videoLesson';
import { parseBeats } from '@shared/speech';
import { INK, useSlide, useStill } from './ink';

/** Where the square stands: its left upper corner and the size of a field. */
const LEFT = 28, TOP = 17, FIELD = 15;
/** The parents, and where each of their two letters goes. The first stands above the square, the second beside it. */
const PARENT = [[LEFT + FIELD, 5.8], [9, TOP + FIELD]] as const;
const HEAD = [[[LEFT + FIELD / 2, 13], [LEFT + FIELD * 1.5, 13]], [[LEFT - 4, TOP + FIELD / 2], [LEFT - 4, TOP + FIELD * 1.5]]] as const;

const WAVY = (() => {
  const at = Array.from({ length: 60 }, (_, i) => { const a = (i / 60) * Math.PI * 2, r = 0.9 + 0.1 * Math.cos(a * 9); return `${(Math.cos(a) * r).toFixed(3)},${(Math.sin(a) * r).toFixed(3)}`; });
  return `M${at.join('L')}Z`;
})();

/**
 * Somebody with this look. The winning one is smooth and yellow, the other one wavy and blue, a mixed
 * one half and half: the shape tells them apart too, not only the colour.
 */
const Body = ({ cross, look, r }: { cross: Cross; look: string; r: number }) => {
  const at = cross.looks.findIndex((l) => l.key === look), last = at === cross.looks.length - 1, mixed = !cross.wins && at === 1;
  return (
    <g transform={`scale(${r})`} stroke="#0b2559" strokeWidth={0.3 / r}>
      {last ? <path d={WAVY} fill={INK.blue} /> : <circle r="1" fill={INK.yellow} />}
      {mixed && <path d="M0,-1A1,1 0 0 1 0,1Z" fill={INK.blue} />}
    </g>
  );
};

const Letters = ({ text, size }: { text: string; size: number }) => <text y={size * 0.36} textAnchor="middle" fontSize={size} fontWeight={700} fill="#0b2559" className="font-sans">{text}</text>;

/** Two parents, one gene: their letters go their ways, meet in the square, and show what the children can be. All of it is worked out by genes.ts. */
export const Genes = ({ scene, stage }: { scene: LessonScene; stage: Stage }) => {
  const key = scene.items.map((it) => it.text).join('\n');
  const all = useMemo(() => key.split('\n').map((x) => crossOf(x)!), [key]);
  const called = useMemo(() => new Set(parseBeats(scene.say).flatMap((b) => b.cues).map((c) => c.id)), [scene.say]);
  const isStill = useStill(stage.shown);
  const at = Math.max(0, scene.items.findLastIndex((it) => stage.shown.has(it.id))), item = scene.items[at], c = all[at], pair = pairText(c);
  const has = (id: string) => stage.shown.has(id), split = has('split') || has('square') || has('ratio');
  const chips = useSlide(Object.fromEntries(c.parents.flatMap((p, i) => [...p].map((_, k) => [`${pair}${i}${k}`, split ? [...HEAD[i][k]] : [PARENT[i][0] + (k ? 1.5 : -1.5), PARENT[i][1]]]))), 1300);
  if (!has(item.id)) return null;
  const come = !isStill(item.id), square = squareOf(c), family = c.children && (has('children') || !called.has('children'));
  const kids = family ? c.children!.flatMap((n, i) => Array.from({ length: n }, () => c.looks[i].key)) : [];
  // Nobody is born sorted: the same mixed order every time, so it doesn't jump when the lesson goes back.
  const mixed = kids.map((k, i) => ({ k, at: ((i + 1) * 0.618) % 1 })).sort((a, b) => a.at - b.at).map((x) => x.k);
  const perRow = mixed.length > 6 ? 6 : Math.max(mixed.length, 1), size = mixed.length > 4 ? 2.6 : 3.6, gap = size * 2 + 0.9;
  return (
    <Fragment key={pair}>
      <svg viewBox="0 0 100 50" direction="ltr" className={cn('absolute inset-0 size-full overflow-visible', come && 'stage-fade')} aria-hidden="true" data-testid="genes" data-cross={item.text}>
        {split && (
          <g className={isStill('split') ? undefined : 'stage-fade'}>
            <rect x={LEFT} y={TOP} width={FIELD * 2} height={FIELD * 2} rx="2" fill="#16397f" stroke="#fff" strokeWidth="0.45" />
            <path d={`M${LEFT + FIELD},${TOP}V${TOP + FIELD * 2}M${LEFT},${TOP + FIELD}H${LEFT + FIELD * 2}`} stroke="#fff" strokeWidth="0.35" strokeOpacity="0.7" />
          </g>
        )}
        {c.parents.map((p, i) => (
          <g key={i} transform={`translate(${PARENT[i][0]} ${PARENT[i][1]})`}><Body cross={c} look={lookOf(c, p)} r={5.4} /><Letters text={p} size={5} /></g>
        ))}
        {!split && <text x={(PARENT[0][0] + PARENT[1][0]) / 2 - 1} y={(PARENT[0][1] + PARENT[1][1]) / 2 + 1} textAnchor="middle" fontSize="7" fontWeight="700" fill="#fff" fillOpacity="0.85">×</text>}
        {split && c.parents.flatMap((p, i) => [...p].map((x, k) => {
          const [cx, cy] = chips[`${pair}${i}${k}`];
          return <g key={`${i}${k}`} transform={`translate(${cx.toFixed(2)} ${cy.toFixed(2)})`} data-testid="letter"><circle r="2.9" fill="#fff" /><Letters text={x} size={4.4} /></g>;
        }))}
        {has('square') && square.map((g, i) => (
          <g key={i} transform={`translate(${LEFT + FIELD * (i % 2) + FIELD / 2} ${TOP + FIELD * Math.floor(i / 2) + FIELD / 2})`} data-testid="field" data-genes={g}>
            <g className={isStill('square') ? undefined : 'stage-dot'} style={isStill('square') ? undefined : { animationDelay: `${i * 420}ms` }}><Body cross={c} look={lookOf(c, g)} r={5.6} /><Letters text={g} size={5} /></g>
          </g>
        ))}
        {family && (
          <g data-testid="family" data-children={c.children!.join()} key={item.id}>
            <rect x="62" y="32.5" width="37" height="16" rx="3" fill="#ffffff" fillOpacity="0.1" />
            {mixed.map((k, i) => {
              const row = Math.floor(i / perRow), rows = Math.ceil(mixed.length / perRow), inRow = Math.min(perRow, mixed.length - row * perRow);
              return (
                <g key={i} transform={`translate(${80.5 + ((i % perRow) - (inRow - 1) / 2) * gap} ${40.5 + (row - (rows - 1) / 2) * gap})`}>
                  <g className="stage-dot" style={{ animationDelay: `${i * 160}ms` }}><Body cross={c} look={k} r={size} /></g>
                </g>
              );
            })}
          </g>
        )}
      </svg>
      <ul className={cn('absolute grid content-center gap-y-[1cqw] font-semibold leading-tight', !isStill(item.id) && 'stage-pop')} style={{ left: '62%', right: '0.5%', top: '1%', height: '61%' }}>
        {c.looks.map((l) => (
          <li key={l.key} className="flex items-center gap-[1.4cqw] text-[max(0.6875rem,3.3cqw)]" data-testid="look">
            <svg viewBox="-1.1 -1.1 2.2 2.2" className="size-[5.4cqw] shrink-0" aria-hidden="true"><Body cross={c} look={l.key} r={1} /></svg>
            <span className="min-w-0 flex-1 text-left"><bdi className="block">{l.name}</bdi>
              {has('ratio') && <span className={cn('block font-display leading-[1.1] text-[max(0.8125rem,4.4cqw)] font-bold tabular-nums text-accent-400', !isStill('ratio') && 'stage-pop')} dir="ltr">{shareOf(c, l.key)}/4</span>}
            </span>
          </li>
        ))}
      </ul>
    </Fragment>
  );
};
