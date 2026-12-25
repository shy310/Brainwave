/** The game "Both sides": put numbers in front of an equation until it fits. The puzzles, the check and the hints. */
import { countSides, parseReaction, reactionText, type Count, type Reaction } from './chem.js';
import { seeded } from './numbers.js';

export type SidesLevel = 'easy' | 'medium' | 'hard';
export const SIDES_LEVELS: SidesLevel[] = ['easy', 'medium', 'hard'];
export const SIDES_PER_DAY = 3;
/** The biggest number a student can put in front. */
export const MOST = 12;

/** Every equation is balanced with the smallest whole numbers (a test works that out). */
export const REACTIONS = {
  rocket: ['easy', '2 H2 + O2 -> 2 H2O'],
  grill: ['easy', '2 C + O2 -> 2 CO'],
  flash: ['easy', '2 Mg + O2 -> 2 MgO'],
  cooker: ['easy', 'CH4 + 2 O2 -> CO2 + 2 H2O'],
  ozone: ['easy', '2 O3 -> 3 O2'],
  foam: ['easy', '2 H2O2 -> 2 H2O + O2'],
  salt: ['easy', '2 Na + Cl2 -> 2 NaCl'],
  fertiliser: ['easy', 'N2 + 3 H2 -> 2 NH3'],
  zinc: ['easy', 'Zn + 2 HCl -> ZnCl2 + H2'],
  station: ['easy', 'CO2 + 4 H2 -> CH4 + 2 H2O'],
  rust: ['medium', '4 Fe + 3 O2 -> 2 Fe2O3'],
  can: ['medium', '4 Al + 3 O2 -> 2 Al2O3'],
  camping: ['medium', 'C3H8 + 5 O2 -> 3 CO2 + 4 H2O'],
  limestone: ['medium', 'CaCO3 + 2 HCl -> CaCl2 + H2O + CO2'],
  astronauts: ['medium', 'CO2 + 2 LiOH -> Li2CO3 + H2O'],
  cake: ['medium', '2 NaHCO3 -> Na2CO3 + H2O + CO2'],
  iron: ['medium', 'Fe2O3 + 3 CO -> 2 Fe + 3 CO2'],
  heartburn: ['medium', 'Mg(OH)2 + 2 HCl -> MgCl2 + 2 H2O'],
  car: ['medium', '2 CO + 2 NO -> N2 + 2 CO2'],
  sodium: ['medium', '2 Na + 2 H2O -> 2 NaOH + H2'],
  cells: ['hard', 'C6H12O6 + 6 O2 -> 6 CO2 + 6 H2O'],
  petrol: ['hard', 'C5H12 + 8 O2 -> 5 CO2 + 6 H2O'],
  ammonia: ['hard', '4 NH3 + 5 O2 -> 4 NO + 6 H2O'],
  rain: ['hard', '3 NO2 + H2O -> 2 HNO3 + NO'],
  pyrite: ['hard', '4 FeS2 + 11 O2 -> 2 Fe2O3 + 8 SO2'],
  thruster: ['hard', '2 N2H4 + N2O4 -> 3 N2 + 4 H2O'],
  welding: ['hard', '2 C2H2 + 5 O2 -> 4 CO2 + 2 H2O'],
  eggs: ['hard', '2 H2S + 3 O2 -> 2 SO2 + 2 H2O'],
  methanol: ['hard', '2 CH3OH + 3 O2 -> 2 CO2 + 4 H2O'],
  magnetite: ['hard', 'Fe3O4 + 4 CO -> 3 Fe + 4 CO2'],
} satisfies Record<string, [SidesLevel, string]>;
export type ReactionId = keyof typeof REACTIONS;
export const REACTION_IDS = Object.keys(REACTIONS) as ReactionId[];
const poolOf = (level: SidesLevel) => REACTION_IDS.filter((id) => REACTIONS[id][0] === level);

const shuffled = <T,>(list: T[], rnd: () => number): T[] => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
/** The same three for everyone; every reaction of a level comes before one comes again. */
export const dailyReactions = (day: string, level: SidesLevel): ReactionId[] => {
  const pool = poolOf(level), first = Math.floor(Date.parse(`${day}T00:00:00Z`) / 864e5) * SIDES_PER_DAY, order = shuffled(pool, seeded(level));
  return Array.from({ length: SIDES_PER_DAY }, (_, i) => order[(first + i) % pool.length]);
};
/** Three more: first one that needed help earlier, then others. */
export const moreReactions = (level: SidesLevel, helped: string[], just: string[], rnd: () => number = Math.random): ReactionId[] => {
  const pool = shuffled(poolOf(level).filter((id) => !just.includes(id)), rnd), old = pool.filter((id) => helped.includes(id)).slice(0, 1);
  return [...old, ...pool.filter((id) => !old.includes(id))].slice(0, SIDES_PER_DAY);
};

/** The numbers in front, left side first. */
export type Numbers = number[];
export const answerOf = (id: ReactionId): Reaction => parseReaction(REACTIONS[id][1])!;
export const solutionOf = (id: ReactionId): Numbers => { const r = answerOf(id); return [...r.left, ...r.right].map((t) => t.n); };
export const withNumbers = (id: ReactionId, n: Numbers): Reaction => {
  const r = answerOf(id);
  return { ...r, left: r.left.map((t, i) => ({ ...t, n: n[i] })), right: r.right.map((t, i) => ({ ...t, n: n[r.left.length + i] })) };
};
export const equationOf = (id: ReactionId, n: Numbers): string => reactionText(withNumbers(id, n));
export const atomsOn = (r: Reaction): number => Math.max(...[r.left, r.right].map((side) => side.reduce((all, t) => all + t.n * Object.values(t.atoms).reduce((a, b) => a + b, 0), 0)));

export type Verdict = { kind: 'fits' } | { kind: 'smaller'; by: number } | { kind: 'not'; count: Count };
/** Does it fit? If not, the element that is best looked at first: the one in the fewest substances, hydrogen and oxygen last. */
export const verdict = (id: ReactionId, n: Numbers): Verdict => {
  const r = withNumbers(id, n), all = [...r.left, ...r.right];
  const late = (el: string) => all.filter((t) => t.atoms[el]).length + (el === 'O' ? 20 : el === 'H' ? 10 : 0);
  const wrong = countSides(r).filter((c) => c.left !== c.right).sort((a, b) => late(a.el) - late(b.el))[0];
  if (wrong) return { kind: 'not', count: wrong };
  const by = n[0] / solutionOf(id)[0];
  return by === 1 ? { kind: 'fits' } : { kind: 'smaller', by };
};
/** One number that is still wrong: which substance, and what belongs in front of it. */
export const nextNumber = (id: ReactionId, n: Numbers): { formula: string; n: number } | null => {
  const v = verdict(id, n), s = solutionOf(id), r = answerOf(id), all = [...r.left, ...r.right];
  const i = all.findIndex((t, k) => n[k] !== s[k] && (v.kind !== 'not' || t.atoms[v.count.el]));
  return i < 0 ? null : { formula: all[i].formula, n: s[i] };
};
