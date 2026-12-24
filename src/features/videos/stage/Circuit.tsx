import { useMemo } from 'react';
import { cn } from '@/lib/cn';
import { drawCircuit, partsOf, short, sizeOf, solve, type Circuit as Plan, type Part, type Wire } from '@shared/circuit';
import { circuitOf, type LessonScene, type Stage } from '@shared/videoLesson';
import { INK, useSlide, useStill } from './ink';

const NAVY = '#0b2559', WIRE = '#dbe8ff', GAP = 3.6;
const f = (v: number) => v.toFixed(2);

/** The current's own line: dots that all keep the same distance, so twice the current is twice as fast, and what splits at a joint adds up again. */
const Current = ({ wire, most }: { wire: Wire; most: number }) => {
  const speed = most > 0 ? wire.amps / most : 0;
  if (speed < 0.002) return null;
  return <path d={`M${wire.at.map(([x, y]) => `${f(x)},${f(y)}`).join('L')}`} fill="none" stroke={INK.yellow} strokeWidth={1.35} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`0 ${GAP}`}
    className="circuit-flow" style={{ animationDuration: `${Math.round(Math.min(20_000, 260 / speed))}ms` }} data-testid="current" data-speed={speed.toFixed(2)} />;
};

/** How bright a bulb looks: the eye sees a quarter of the power as about half the light. */
const glowOf = (watts: number, most: number) => (most > 0 && watts / most > 0.0005 ? Math.sqrt(Math.min(1, watts / most)) : 0);

const Symbol = ({ part, x, y, light }: { part: Part; x: number; y: number; light: number }) => {
  if (part.kind === 'resistor') return <rect x={f(x - 5)} y={f(y - 2.1)} width={10} height={4.2} rx={0.5} fill={NAVY} stroke={WIRE} strokeWidth={0.7} />;
  if (part.kind === 'wire') return null;
  if (part.kind === 'switch') return (
    <g>
      <path d={`M${f(x - 3.6)},${f(y)}h7.2`} stroke={NAVY} strokeWidth={2.4} />
      <path d={`M${f(x - 3.6)},${f(y)}h7.6`} stroke={WIRE} strokeWidth={0.9} strokeLinecap="round" className="circuit-lever" style={{ transformOrigin: `${f(x - 3.6)}px ${f(y)}px`, transform: `rotate(${part.open ? -28 : 0}deg)` }} />
      {[-3.6, 3.6].map((d) => <circle key={d} cx={f(x + d)} cy={f(y)} r={0.95} fill={WIRE} />)}
    </g>
  );
  const k = 2.55;
  return (
    <g>
      {light > 0 && [9.4, 7.4, 5.6].map((r) => <circle key={r} cx={f(x)} cy={f(y)} r={f(3.7 + (r - 3.7) * (0.35 + 0.65 * light))} fill={INK.yellow} opacity={f(light * 0.17)} />)}
      <circle cx={f(x)} cy={f(y)} r={3.7} fill={NAVY} />
      <circle cx={f(x)} cy={f(y)} r={3.7} fill={INK.yellow} fillOpacity={f(light)} stroke={WIRE} strokeWidth={0.7} strokeDasharray={part.open ? '1.4 1.2' : undefined} data-testid="bulb" data-part={part.name} data-light={light.toFixed(2)} className="circuit-light" />
      {!part.open && <path d={`M${f(x - k)},${f(y - k)}l${k * 2},${k * 2}M${f(x + k)},${f(y - k)}l${-k * 2},${k * 2}`} stroke={light > 0.45 ? NAVY : WIRE} strokeWidth={0.6} strokeLinecap="round" />}
      {/* Burnt out: the thread inside is torn. */}
      {part.open && <path d={`M${f(x - k)},${f(y + 0.9)}l1.7,-1.5M${f(x + k)},${f(y + 0.9)}l-1.7,-1.5`} stroke={WIRE} strokeWidth={0.6} strokeLinecap="round" />}
    </g>
  );
};

/** Numbers with their unit. All in one unit, so they can be compared; Russian books write 0,3 А and 6 В. */
const units = (most: number, russian: boolean) => {
  const milli = most > 0 && most < 0.1, write = (v: number) => (russian ? short(v).replace('.', ',') : short(v));
  return { amps: (v: number) => `${write(milli ? v * 1000 : v)} ${milli ? (russian ? 'мА' : 'mA') : russian ? 'А' : 'A'}`, volts: (v: number) => `${write(v)} ${russian ? 'В' : 'V'}` };
};

export interface CircuitShow { amps?: boolean; volts?: boolean; /** The part being talked about. */ lit?: string | null }

/** A circuit as in a school book, solved by a program (shared/circuit.ts): nothing here comes from the AI but which part hangs where. */
export const CircuitDrawing = ({ circuit, most, show, isNew, fresh, russian = false }: {
  circuit: Plan; most: [amps: number, watts: number]; show: CircuitShow; russian?: boolean;
  /** Parts that weren't there a moment ago. */ isNew?: (id: string) => boolean;
  /** Changes with every new circuit, so its wires fade in. */ fresh?: string;
}) => {
  const d = useMemo(() => drawCircuit(circuit), [circuit]), solved = useMemo(() => solve(circuit), [circuit]);
  const spots = useSlide(Object.fromEntries(d.parts.map((p) => [p.part.id, [p.x, p.y]])), 700);
  const say = units(most[0], russian), size = sizeOf(circuit.net).w > 3.4 ? 3.5 : 4.1;
  const bulbs = partsOf(circuit.net), ohms = bulbs.some((p) => p.kind === 'resistor') || new Set(bulbs.filter((p) => p.ohms).map((p) => p.ohms)).size > 1;
  const { battery: b } = d;
  const number = (key: string, text: string, x: number, y: number, color: string, anchor: 'start' | 'end' = 'start') => (
    <text key={`${key}${text}`} x={f(x)} y={f(y)} textAnchor={anchor} fontSize={size} fontWeight={700} fill={color} stroke={NAVY} strokeWidth={0.9} paintOrder="stroke" className="stage-fade" data-testid={key}>{text}</text>
  );
  return (
    <>
      <g key={fresh} className={fresh ? 'stage-fade' : undefined}>
        {d.wires.map((w, i) => <path key={i} d={`M${w.at.map(([x, y]) => `${f(x)},${f(y)}`).join('L')}`} fill="none" stroke={WIRE} strokeWidth={0.6} strokeLinejoin="round" opacity={0.75} />)}
        {d.wires.map((w, i) => <Current key={i} wire={w} most={most[0]} />)}
        {d.joints.map(([x, y], i) => <circle key={i} cx={f(x)} cy={f(y)} r={1} fill={WIRE} />)}
      </g>
      {solved.amps > 0 && ([[d.left, 1], [d.right, -1]] as const).map(([x, up]) => <path key={x} d={`M${f(x - 1.9)},${f(32.6 + up)}l1.9,${-2 * up}l1.9,${2 * up}`} fill="none" stroke={INK.yellow} strokeWidth={0.8} strokeLinecap="round" strokeLinejoin="round" />)}
      <g data-testid="battery">
        {/* The long thin line is plus. */}
        <path d={`M${b.x - 1.2},${b.y}h2.4`} stroke={NAVY} strokeWidth={2.6} />
        <path d={`M${b.x - 1.2},${b.y - 3.9}v7.8`} stroke={WIRE} strokeWidth={0.7} strokeLinecap="round" />
        <path d={`M${b.x + 1.2},${b.y - 2.1}v4.2`} stroke={WIRE} strokeWidth={1.5} strokeLinecap="round" />
        <path d={`M${b.x - 5.6},${b.y - 2.6}h2.4m-1.2,-1.2v2.4M${b.x + 3.4},${b.y - 2.6}h2.4`} stroke="#fff" strokeWidth={0.6} strokeLinecap="round" />
        {number('battery-volts', say.volts(circuit.volts), b.x + 8.4, b.y - 1.6, INK.blue)}
        {show.amps && number('battery-amps', say.amps(solved.amps), b.x - 8.4, b.y - 1.6, INK.yellow, 'end')}
        {show.lit === 'battery' && <circle cx={b.x} cy={b.y} r={5.6} fill="none" stroke="#fff" strokeWidth={0.6} strokeDasharray="1.6 1.4" />}
      </g>
      {d.parts.map(({ part }) => {
        const [x, y] = spots[part.id], flow = solved.parts.get(part.id)!, light = part.kind === 'bulb' ? glowOf(flow.watts, most[1]) : 0;
        return (
          <g key={part.id} data-part={part.id}>
            <g className={isNew?.(part.id) ? 'stage-dot' : undefined}><Symbol part={part} x={x} y={y} light={light} /></g>
            {show.lit === part.id && part.kind !== 'wire' && <circle cx={f(x)} cy={f(y)} r={6} fill="none" stroke="#fff" strokeWidth={0.6} strokeDasharray="1.6 1.4" className="stage-fade" />}
            {part.name && <g><circle cx={f(x - 7)} cy={f(y - 3.9)} r={2.5} fill="#fff" stroke={NAVY} strokeWidth={0.5} /><text x={f(x - 7)} y={f(y - 2.75)} textAnchor="middle" fontSize={part.name.length > 1 ? 2.5 : 3.3} fontWeight={700} fill={NAVY}>{part.name}</text></g>}
            {ohms && part.ohms > 0 && number(`ohms-${part.id}`, `${short(part.ohms)} ${russian ? 'Ом' : 'Ω'}`, x - 5, y + 5, '#dbe8ff', 'end')}
            {show.amps && part.kind !== 'wire' && part.kind !== 'switch' && number(`amps-${part.id}`, say.amps(flow.amps), x + 5.2, y - 1.7, INK.yellow)}
            {show.volts && part.kind !== 'wire' && flow.volts !== null && (part.kind !== 'switch' || part.open) && number(`volts-${part.id}`, say.volts(flow.volts), x + 5.2, y + 5, INK.blue)}
          </g>
        );
      })}
    </>
  );
};

/** The circuit of a lesson: 1–3 states, each with the same parts where they were, and what is new. */
export const Circuit = ({ scene, stage }: { scene: LessonScene; stage: Stage }) => {
  const key = scene.items.map((it) => it.text).join('\n');
  const plans = useMemo(() => key.split('\n').map((x) => circuitOf(x)!), [key]);
  const isStill = useStill(stage.shown);
  const at = Math.max(0, scene.items.findLastIndex((it) => stage.shown.has(it.id))), item = scene.items[at];
  const before = new Set(at ? partsOf(plans[at - 1].net).map((p) => p.id) : []);
  if (!stage.shown.has(item.id)) return null;
  const come = !isStill(item.id);
  return (
    <>
      <svg viewBox="0 0 100 50" direction="ltr" className={cn('absolute inset-0 size-full overflow-visible', come && at === 0 && 'stage-fade')} aria-hidden="true" data-testid="circuit" data-circuit={item.text}>
        <CircuitDrawing circuit={plans[at]} most={(scene.most as [number, number] | undefined) ?? [1, 1]} show={{ amps: stage.shown.has('amps'), volts: stage.shown.has('volts'), lit: stage.focus }}
          isNew={(id) => come && at > 0 && !before.has(id)} fresh={come && at > 0 ? item.id : ''} russian={/[\u0400-\u04ff]/.test(scene.say)} />
      </svg>
    </>
  );
};
