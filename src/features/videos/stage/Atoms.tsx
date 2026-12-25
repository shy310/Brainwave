import { useMemo } from 'react';
import { Check, NotEqual } from '@/ui/icons';
import { RichInline } from '@/ui/Rich';
import { cn } from '@/lib/cn';
import { FIELD, countSides, planAtoms, reactionText, reactionTex, substanceId, type Ball, type Molecule } from '@shared/chem';
import type { LessonScene, Stage } from '@shared/videoLesson';
import { INK, LATEST, useSlide, useStill } from './ink';

const f = (v: number) => v.toFixed(2);
/** The usual colours of the elements, lighter so they read on navy. Every ball has its letter too: colour alone says nothing. */
const PAINT: Record<string, string> = {
  H: '#ffffff', C: '#a9b4c8', N: '#8fbfff', O: '#ff9584', F: '#b9f2cf', Cl: '#86e39f', Br: '#e0a184', I: '#cdb0ff', S: '#ffe066', P: '#ffb876',
  Fe: '#e8aa78', Cu: '#f2a878', Zn: '#b7c3d9', Ag: '#dfe5ee', Pb: '#a7afc4', Na: '#cbb3ff', K: '#c2a5f5', Li: '#d7b0f0', Mg: '#a9dca0', Ca: '#a9d8a4', Ba: '#93cf9a', Al: '#c6cbd6', Si: '#e6cfa3', Mn: '#c9a8dd',
};
const paint = (el: string) => PAINT[el] ?? '#c4cddf';
const sign = (n: number) => `${Math.abs(n) > 1 ? Math.abs(n) : ''}${n > 0 ? '+' : '−'}`;

/** One atom. `empty`: only its place, where an atom will come or was. */
const Atom = ({ b, x, y, r, empty }: { b: Ball; x: number; y: number; r: number; empty?: boolean }) => {
  const color = paint(b.el), size = r * (b.el.length > 1 && Math.abs(b.charge ?? 0) > 1 ? 0.78 : b.el.length > 1 || b.charge ? 0.92 : 1.15);
  return (
    <g>
      {empty ? <circle cx={f(x)} cy={f(y)} r={f(r - 0.12)} fill="#0b2559" stroke={color} strokeWidth={0.28} strokeDasharray="0.9 0.7" opacity={0.75} />
        : <circle cx={f(x)} cy={f(y)} r={f(r)} fill={color} stroke="#0b2559" strokeWidth={0.22} />}
      <text x={f(x)} y={f(y + size * 0.36)} textAnchor="middle" fontSize={f(size)} fontWeight={700} fill={empty ? color : '#0b2559'} opacity={empty ? 0.8 : 1}>
        {b.el}{b.charge ? <tspan fontSize={f(size * 0.72)} dy={f(-size * 0.34)}>{sign(b.charge)}</tspan> : null}
      </text>
    </g>
  );
};

/** One, two or three lines between two atoms. */
const Bond = ({ a, b, n }: { a: number[]; b: number[]; n: number }) => {
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = Math.min(a[2], b[2]) * 0.34, ox = (-(b[1] - a[1]) / long) * w, oy = ((b[0] - a[0]) / long) * w;
  return <path d={Array.from({ length: n }, (_, i) => { const k = (i - (n - 1) / 2) * 1.35; return `M${f(a[0] + ox * k)},${f(a[1] + oy * k)}L${f(b[0] + ox * k)},${f(b[1] + oy * k)}`; }).join('')} stroke="#dbe8ff" strokeWidth={f(w * 0.62)} strokeLinecap="round" fill="none" />;
};

/**
 * Molecules, worked out from equations alone (shared/chem.ts). What comes out of a
 * reaction is first only places to fill; at {go} the atoms themselves move over, so
 * a student sees that it is the same ones, and that none is left over or missing.
 */
export const Atoms = ({ scene, stage }: { scene: LessonScene; stage: Stage }) => {
  const key = scene.items.map((it) => it.text).join('\n');
  const plan = useMemo(() => planAtoms(key.split('\n')), [key]);
  const isStill = useStill(stage.shown);
  const at = Math.max(0, scene.items.findLastIndex((it) => stage.shown.has(it.id)));
  const item = scene.items[at], step = plan.steps[at], on = stage.shown.has(item.id);
  const gone = stage.shown.has('go') && at === plan.steps.length - 1 && plan.journey.size > 0, landed = isStill('go');

  const ball = new Map(step.molecules.flatMap((m) => m.balls.map((b, i): [string, number[]] => [`${m.key}#${i}`, [b.x, b.y, b.r]])));
  // One product after the other, so the eye can follow who goes with whom.
  const products = step.molecules.filter((m) => m.side === 'right'), ms = Math.min(3200, 900 + products.length * 450);
  const lag = new Map(products.map((m, i) => [m.key, products.length > 1 ? i / (products.length - 1) : 0]));
  const spots = useSlide(Object.fromEntries(ball));
  const fly = useSlide(Object.fromEntries([...plan.journey].map(([to, from]) => [to, ball.get(gone ? to : from) ?? [0, 0, 1]])), ms, (id) => lag.get(id.split('#')[0]) ?? 0);
  const { reaction } = step, text = reactionText(reaction);
  // "methane + oxygen → …": each name stands where its substance stands, also in Hebrew and Arabic.
  const words = item.note.split(/\s*(\+|→|←|⇌|->)\s*/), names = words.length === (reaction.left.length + reaction.right.length) * 2 - 1 && words.length > 1 ? words : null;
  const visible = step.molecules.filter((m) => on || stage.shown.has(substanceId(m.formula)));
  /** Not there from the start, and new with this step: they come in one after another. */
  const before = new Set(at ? plan.steps[at - 1].molecules.map((m) => m.key) : []);
  const isNew = (m: Molecule) => !before.has(m.key) && !isStill(item.id) && !isStill(substanceId(m.formula));

  const draw = (m: Molecule, order: number) => {
    const at = m.balls.map((_, i) => spots[`${m.key}#${i}`]), product = m.side === 'right';
    const empty = product ? true : gone, lit = stage.focus === substanceId(m.formula), delay = order * 70;
    return (
      <g key={m.key} className={cn(lit && 'stage-lit')} data-molecule={m.formula}>
        <g className={isNew(m) ? 'stage-dot' : undefined} style={isNew(m) ? { animationDelay: `${delay}ms` } : undefined}>
          {m.frame && <rect x={f(m.frame.x)} y={f(m.frame.y)} width={f(m.frame.w)} height={f(m.frame.h)} rx={1.4} fill="none" stroke="#dbe8ff" strokeWidth={0.25} strokeDasharray="1 0.9" opacity={0.7} />}
          <g opacity={empty ? 0.35 : 1}>{m.bonds.map(([a, b, n], i) => <Bond key={i} a={at[a]} b={at[b]} n={n} />)}</g>
          {m.balls.map((b, i) => <Atom key={i} b={b} x={at[i][0]} y={at[i][1]} r={at[i][2]} empty={empty} />)}
          {m.signs.map((s, i) => <text key={i} x={f(s.x)} y={f(s.y)} textAnchor="middle" fontSize={f(at[0][2] * 1.15)} fontWeight={700} fill={INK.yellow}>{sign(s.charge)}</text>)}
        </g>
      </g>
    );
  };
  // One row, however many elements there are: a second one would lie on the molecules.
  const counts = countSides(reaction), many = counts.length > 3;
  const middle = FIELD.top + FIELD.height / 2;
  return (
    <>
      {on && (
        <div className={cn('absolute inset-x-0 top-0 text-center', !isStill(item.id) && 'stage-pop')} key={item.id} data-testid="equation">
          <p className="whitespace-nowrap font-semibold leading-[1.3]" style={{ fontSize: `${Math.min(4.6, 150 / text.length)}cqw` }} dir="ltr"><RichInline text={reactionTex(reaction, INK.yellow)} /></p>
          {item.note && <p className="text-[max(0.6875rem,2.7cqw)] leading-[1.25] text-white/80" dir={names ? 'ltr' : 'auto'}>{names ? names.map((x, i) => (i % 2 ? <span key={i}> {x === '+' ? '+' : reaction.bothWays ? '⇌' : '→'} </span> : <bdi key={i}>{x}</bdi>)) : <RichInline text={item.note} />}</p>}
        </div>
      )}
      <svg viewBox="0 0 100 50" direction="ltr" className="absolute inset-0 size-full overflow-visible" aria-hidden="true" data-testid="atoms">
        {on && reaction.right.length > 0 && (
          <g stroke={gone ? INK.yellow : '#dbe8ff'} strokeWidth={0.7} fill="none" strokeLinecap="round" strokeLinejoin="round" className={isStill(item.id) ? undefined : 'stage-fade'}>
            <path d={`M46,${middle}H53.6M51.2,${middle - 2.2}L53.8,${middle}L51.2,${middle + 2.2}`} transform={reaction.bothWays ? 'translate(0 -1.6)' : undefined} />
            {reaction.bothWays && <path d={`M54,${middle}H46.4M48.8,${middle - 2.2}L46.2,${middle}L48.8,${middle + 2.2}`} transform="translate(0 3)" />}
          </g>
        )}
        {(['left', 'right'] as const).flatMap((side) => visible.filter((m) => m.side === side).map(draw))}
        {gone && products.map((m) => (
          <g key={`${m.key}-in`} className={cn(stage.focus === substanceId(m.formula) && 'stage-lit')}>
            <g className={landed ? undefined : 'stage-fade'} style={landed ? undefined : { animationDelay: `${Math.round(ms * (lag.get(m.key)! * LATEST + 1 - LATEST) - 120)}ms` }}>{m.bonds.map(([a, b, n], i) => <Bond key={i} a={ball.get(`${m.key}#${a}`)!} b={ball.get(`${m.key}#${b}`)!} n={n} />)}</g>
            <g data-testid="moved">{m.balls.map((b, i) => { const [x, y, r] = fly[`${m.key}#${i}`]; return <Atom key={i} b={b} x={x} y={y} r={r} />; })}</g>
          </g>
        ))}
      </svg>
      {reaction.right.length > 0 && on && stage.shown.has('count') && (
        <ul className={cn('absolute inset-x-0 bottom-0 flex items-center justify-center gap-y-[0.8cqw] font-bold tabular-nums leading-none', many ? 'gap-x-[1.2cqw] text-[clamp(0.6875rem,3cqw,2rem)]' : 'gap-x-[clamp(0.25rem,2cqw,1.5rem)] text-[clamp(0.75rem,3.4cqw,2.2rem)]', !isStill('count') && 'stage-pop')} dir="ltr" data-testid="count">
          {counts.map((c) => {
            const same = c.left === c.right;
            return (
              <li key={c.el} className={cn('flex items-center gap-[0.3em] rounded-full py-[0.4em] transition-colors duration-300', many ? 'px-[0.45em]' : 'px-[0.6em]', same ? 'bg-white/12' : 'bg-coral-600')}>
                <span className="flex size-[1.55em] items-center justify-center rounded-full text-[0.86em] text-brand-950" style={{ background: paint(c.el) }}>{c.el}</span>
                <span>{c.left}</span>{same ? <span>=</span> : <NotEqual className="size-[0.95em]" weight="bold" aria-label="≠" />}<span>{c.right}</span>
                {same && !many && <Check className="size-[0.9em] text-accent-400" weight="bold" aria-hidden="true" />}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
};
