/**
 * The pea detective: fill the square of two parents, and find out which letter a round pea hides by growing its children.
 * R (round) wins over r (wrinkled). Every child takes one letter from each parent, by chance.
 */
export type Pea = 'RR' | 'Rr' | 'rr';
export const PEAS: readonly Pea[] = ['RR', 'Rr', 'rr'];
export const PEA_ROUNDS = 4;
/** Few enough that chance can still fool you, so growing more is a real choice. */
export const GROW = 4;
/** In one go after the square is full. */
export const MANY = 12;

const join = (a: string, b: string): Pea => (a === b ? (a === 'R' ? 'RR' : 'rr') : 'Rr');
export const isRound = (p: Pea) => p !== 'rr';
/** Two rows of two: a column for each letter of the first parent, a row for each of the second. */
export const square = (a: Pea, b: Pea): Pea[] => [...b].flatMap((y) => [...a].map((x) => join(x, y)));
export const grow = (a: Pea, b: Pea, n: number, random = Math.random): Pea[] =>
  Array.from({ length: n }, () => join(a[random() < 0.5 ? 0 : 1], b[random() < 0.5 ? 0 : 1]));

/** The pairs worth filling in. The first round is the plainest one, the last the famous three to one. */
export const PAIRS: readonly (readonly [Pea, Pea])[] = [['RR', 'rr'], ['Rr', 'rr'], ['RR', 'Rr'], ['Rr', 'Rr']];

/** Four round peas to look into: never all the same. */
export const hiddenPeas = (random = Math.random): Pea[] => {
  const all: Pea[] = Array.from({ length: PEA_ROUNDS }, () => (random() < 0.5 ? 'RR' : 'Rr'));
  if (new Set(all).size === 1) all[PEA_ROUNDS - 1] = all[0] === 'RR' ? 'Rr' : 'RR';
  return all;
};

export interface Trial { partner: Pea; children: Pea[] }
/** What the children say. `shown`: a wrinkled one came, so the pea must hide an r. `none`: nothing that could tell. Else `oneIn`: a hidden r stays unseen this often. */
export type Proof = { kind: 'shown' } | { kind: 'none' } | { kind: 'likely'; oneIn: number };
export const proofOf = (trials: readonly Trial[]): Proof => {
  if (trials.some((t) => t.children.some((c) => !isRound(c)))) return { kind: 'shown' };
  // An Rr pea gives a wrinkled child in half of the cases with rr, in a quarter with Rr, never with RR.
  const unseen = trials.reduce((p, t) => p * { rr: 1 / 2, Rr: 3 / 4, RR: 1 }[t.partner] ** t.children.length, 1);
  return unseen === 1 ? { kind: 'none' } : { kind: 'likely', oneIn: Math.round(1 / unseen) };
};
/** From here on a scientist would write it down: seen by chance less than once in twenty times. */
export const SURE = 20;
