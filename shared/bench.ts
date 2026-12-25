/**
 * "Light it up": guess what a change does to a circuit, then see it happen, or
 * build your own. Every answer and every reason is worked out from the circuits
 * (circuit.ts), so what a student is told can't be wrong.
 */
import { circuitText, parseCircuit, partsOf, solve, type Circuit, type Net, type Part } from './circuit.js';

export const read = (text: string): Circuit => { const r = parseCircuit(text); if ('error' in r) throw new Error(r.error); return r.circuit; };

/** row, side: a new bulb after it, or beside it. wire: a bare wire beside it. */
export type Doing = 'out' | 'row' | 'side' | 'wire' | 'switch' | 'open' | 'close' | 'in' | 'away';
export interface Change { do: Doing; part: string }

const NAMES = 'ABCDEFGH';
/** The name a new bulb would get. */
export const nextName = (c: Circuit): string => { const used = new Set(partsOf(c.net).map((p) => p.id)); return [...NAMES].find((x) => !used.has(x.toLowerCase()))!; };
const nextSwitch = (c: Circuit): string => { const used = new Set(partsOf(c.net).map((p) => p.id)); return ['S', 'S1', 'S2', 'S3', 'S4'].find((x) => !used.has(x.toLowerCase()))!; };

/** The circuit after a change, or null when it doesn't fit on the board (or nothing would be left). */
export const change = (c: Circuit, { do: what, part }: Change): Circuit | null => {
  const id = part.toLowerCase(), bulb = nextName(c);
  const add: Partial<Record<Doing, string>> = { row: `${bulb}=10`, side: `${bulb}=10`, wire: 'wire', switch: `${nextSwitch(c)} closed` };
  const visit = (n: Net): Net | null => {
    if (!('part' in n)) {
      const row = 'row' in n, all = (row ? n.row : n.side).map(visit).filter((x) => x !== null);
      return all.length > 1 ? (row ? { row: all } : { side: all }) : all[0] ?? null;
    }
    if (n.part.id !== id) return n;
    if (what === 'away') return null;
    if (add[what]) { const fresh = read(`1V: ${add[what]}`).net; return what === 'row' || what === 'switch' ? { row: [n, fresh] } : { side: [n, fresh] }; }
    return { part: { ...n.part, open: what === 'out' || what === 'open' } };
  };
  const net = visit(c.net);
  if (!net) return null;
  // Written and read again: rows in rows melt together, and what is too big is refused.
  const r = parseCircuit(circuitText({ ...c, net }));
  return 'circuit' in r ? r.circuit : null;
};

// ── Guess, then look ───────────────────────────────────────────────────────

export const BENCH_LEVELS = ['easy', 'medium', 'hard'] as const;
export type BenchLevel = (typeof BENCH_LEVELS)[number];
export type Answer = 'more' | 'same' | 'less' | 'none';
export const ANSWERS: Answer[] = ['more', 'same', 'less', 'none'];

export interface Guess { level: BenchLevel; before: string; change: Change; /** A bulb, or the battery's current. */ ask: string }
const g = (level: BenchLevel, before: string, what: Doing, part: string, ask: string): Guess => ({ level, before: `6V: ${before}`, change: { do: what, part }, ask });

export const GUESSES: Record<string, Guess> = {
  rowOut: g('easy', 'A + B', 'out', 'B', 'A'), sideOut: g('easy', 'A | B', 'out', 'B', 'A'), rowAdd: g('easy', 'A', 'row', 'A', 'A'), sideAdd: g('easy', 'A', 'side', 'A', 'A'),
  threeOut: g('easy', 'A | B | C', 'out', 'C', 'A'), middleOut: g('easy', 'A + B + C', 'out', 'B', 'C'), switchOther: g('easy', '(A + S closed) | B', 'open', 'S', 'B'), switchOwn: g('easy', '(A + S closed) | B', 'open', 'S', 'A'),
  batterySide: g('medium', 'A', 'side', 'A', 'battery'), batteryRow: g('medium', 'A', 'row', 'A', 'battery'), rowThird: g('medium', 'A + B', 'row', 'B', 'A'), wireOther: g('medium', 'A + B', 'wire', 'B', 'A'), wireOwn: g('medium', 'A + B', 'wire', 'B', 'B'),
  pairOut: g('medium', '(A + B) | C', 'out', 'A', 'B'), pairOther: g('medium', '(A + B) | C', 'out', 'A', 'C'), branchLonger: g('medium', 'A | B', 'row', 'B', 'B'), branchOther: g('medium', 'A | B', 'row', 'B', 'A'),
  mixedFewer: g('hard', 'A + (B | C)', 'out', 'C', 'A'), mixedBack: g('hard', 'A + (B | C)', 'out', 'C', 'B'), mixedHelper: g('hard', 'A + B', 'side', 'B', 'A'), mixedShared: g('hard', 'A + B', 'side', 'B', 'B'),
  mixedAround: g('hard', 'A + (B | C)', 'wire', 'C', 'B'), mixedShorter: g('hard', 'A + (B | C)', 'wire', 'C', 'A'), mixedLeft: g('hard', 'A + (B | C)', 'row', 'C', 'B'), batteryFewer: g('hard', 'A + (B | C)', 'out', 'C', 'battery'), 
};
export type GuessId = keyof typeof GUESSES;

/** Why: see the sentences in lightsTexts.ts. */
export type Reason = 'cut' | 'around' | 'own' | 'longer' | 'shared' | 'fewer' | 'shorter' | 'helper' | 'back' | 'left' | 'paths';
export interface Outcome { before: Circuit; after: Circuit; answer: Answer; reason: Reason; /** What the sentence says: the current through what is asked about, its voltage, before and after. */ amps: [number, number]; volts: [number, number]; /** What was added, if anything. */ fresh?: string }

const flowOf = (c: Circuit, ask: string) => { const s = solve(c), f = s.parts.get(ask.toLowerCase()); return ask === 'battery' ? { amps: s.amps, volts: c.volts } : { amps: f!.amps, volts: f!.volts ?? 0 }; };

export const outcomeOf = ({ before: text, change: ch, ask }: Pick<Guess, 'before' | 'change' | 'ask'>): Outcome => {
  const before = read(text), after = change(before, ch)!, a = flowOf(before, ask), b = flowOf(after, ask);
  const answer: Answer = b.amps < 1e-9 ? 'none' : Math.abs(b.amps - a.amps) < 1e-6 ? 'same' : b.amps > a.amps ? 'more' : 'less';
  const battery = ask === 'battery', w = ch.do;
  const reason: Reason = answer === 'none' ? (w === 'wire' ? 'around' : 'cut') : answer === 'same' ? 'own'
    : answer === 'less' ? (w === 'row' ? 'longer' : w === 'side' ? 'shared' : 'fewer')
    : w === 'wire' ? 'shorter' : w === 'side' ? (battery ? 'paths' : 'helper') : w === 'row' ? 'left' : 'back';
  return { before, after, answer, reason, amps: [a.amps, b.amps], volts: [a.volts, b.volts], fresh: w === 'row' || w === 'side' ? nextName(before) : undefined };
};

export const PER_ROUND = 5;
/** Five of a level: first what wasn't right yet, in a new order every time, and never twice the same circuit in a row where that can be helped. */
export const nextGuesses = (level: BenchLevel, right: string[], random: () => number = Math.random): GuessId[] => {
  const known = new Set(right), all = Object.keys(GUESSES).filter((id) => GUESSES[id].level === level).map((id) => ({ id, at: (known.has(id) ? 1 : 0) + random() * 0.999 })).sort((a, b) => a.at - b.at).slice(0, PER_ROUND).map((x) => x.id);
  const out: GuessId[] = [];
  const key = (id: string) => `${GUESSES[id].before}${JSON.stringify(GUESSES[id].change)}`;
  while (all.length) { const i = all.findIndex((id) => !out.length || key(id) !== key(out.at(-1)!)); out.push(...all.splice(Math.max(0, i), 1)); }
  return out;
};

// ── Your own circuit ───────────────────────────────────────────────────────

export const START = '6V: A=10';
const bulbs = (c: Circuit) => partsOf(c.net).filter((p) => p.kind === 'bulb');
const lights = (c: Circuit) => { const s = solve(c); return bulbs(c).map((p) => s.parts.get(p.id)!.watts); };
/** What one bulb alone does on this battery. */
const alone = (c: Circuit) => c.volts ** 2 / 10;
const near = (a: number, b: number) => Math.abs(a - b) < 0.01;

/** Things to find a way to do. Each is true or false for a circuit, however it was built. */
export const DARES = {
  dimmer: (c) => { const l = lights(c); return l.length >= 2 && l.every((w) => w > 0.01 && w < alone(c) - 0.01 && near(w, l[0])); },
  full: (c) => lights(c).filter((w) => near(w, alone(c))).length >= 2,
  boss: (c) => { const l = [...lights(c)].sort((a, b) => b - a); return l.length === 3 && l[1] > 0.01 && near(l[1], l[2]) && l[0] > l[1] + 0.01 && l[0] < alone(c) - 0.01; },
  onlyOne: (c) => { const s = solve(c); return partsOf(c.net).some((p) => p.kind === 'switch' && p.open) && bulbs(c).some((p) => s.parts.get(p.id)!.watts > 0.01) && partsOf(c.net).some((p) => p.kind === 'switch' && p.open && darkBecauseOf(c, p)); },
  around: (c) => { const s = solve(c); return !s.short && partsOf(c.net).some((p) => p.kind === 'wire') && bulbs(c).some((p) => !p.open && s.parts.get(p.id)!.watts < 1e-6) && bulbs(c).some((p) => s.parts.get(p.id)!.watts > 0.01); },
  triple: (c) => { const s = solve(c); return !s.short && s.amps >= (3 * c.volts) / 10 - 1e-6; },
} satisfies Record<string, (c: Circuit) => boolean>;
export type DareId = keyof typeof DARES;
export const DARE_IDS = Object.keys(DARES) as DareId[];
/** Would a bulb that is dark now shine if this switch were closed? */
function darkBecauseOf(c: Circuit, sw: Part): boolean {
  const closed = change(c, { do: 'close', part: sw.id });
  if (!closed) return false;
  const now = solve(c), then = solve(closed);
  return !then.short && bulbs(c).some((p) => now.parts.get(p.id)!.watts < 1e-6 && then.parts.get(p.id)!.watts > 0.01);
}
