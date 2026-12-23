// The rules of Dive. You see the question, answer it in your head, and say how
// sure you are before the options appear. The metres are set so that being
// honest pays best: "unsure" below a 1 in 2 chance, "certain" above 2 in 3.

export type Sure = 'unsure' | 'fairly' | 'certain';
export const SURE: Sure[] = ['unsure', 'fairly', 'certain'];
export const METRES: Record<Sure, { right: number; wrong: number }> = {
  unsure: { right: 100, wrong: 0 },
  fairly: { right: 200, wrong: -100 },
  certain: { right: 300, wrong: -300 },
};
export const QUESTIONS = 10;
export const DEEPEST = QUESTIONS * METRES.certain.right;

/** What you pass on the way down, at its real depth. Names and facts are in the dictionaries. */
export const SIGHTS = [
  { id: 'twilight', at: 200 },
  { id: 'diver', at: 332 },
  { id: 'penguin', at: 500 },
  { id: 'midnight', at: 1000 },
  { id: 'turtle', at: 1200 },
  { id: 'sperm', at: 2000 },
  { id: 'vents', at: 2500 },
  { id: 'beaked', at: 2992 },
] as const;
export type SightId = (typeof SIGHTS)[number]['id'];

export interface Answered { index: number; sure: Sure; right: boolean }
export interface Dive { depth: number; deepest: number; answers: Answered[] }
export const newDive = (): Dive => ({ depth: 0, deepest: 0, answers: [] });

export const dive = (d: Dive, a: Answered): Dive => {
  const depth = Math.max(0, d.depth + METRES[a.sure][a.right ? 'right' : 'wrong']);
  return { depth, deepest: Math.max(d.deepest, depth), answers: [...d.answers, a] };
};
/** What came into view with this answer: only on the way to a new deepest point. */
export const newSights = (before: Dive, after: Dive): SightId[] => SIGHTS.filter((s) => s.at > before.deepest && s.at <= after.deepest).map((s) => s.id);
/** How often you were right when you said how sure you were. */
export const tally = (d: Dive) => SURE.map((sure) => {
  const said = d.answers.filter((a) => a.sure === sure);
  return { sure, said: said.length, right: said.filter((a) => a.right).length };
}).filter((x) => x.said > 0);
