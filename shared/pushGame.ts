// "Push and pull": nineteen things that are pushed and pulled. Either the forces are shown and
// the student says what happens next, or the movement is shown and the student says which force
// wins. No answer is written down here: forces.ts works each one out.
import { WAYS, changeOf, netOf, parseForces, type Change, type Force, type Pushed } from './forces.js';
import type { Picture } from './pictures.js';

export const PUSH_LEVELS = ['easy', 'medium', 'hard'] as const;
export type PushLevel = (typeof PUSH_LEVELS)[number];
interface Case { icon: Picture; level: PushLevel; /** As forces.ts reads it. */ text: string; ask: 'moves' | 'wins'; /** How much of the way to standing still the film shows; after that it would turn round, or the forces wouldn't be these any more. */ until?: number }

export const CASES = {
  sled: { icon: 'person', level: 'easy', text: 'on floor moving right: rope 50N right, friction 30N left', ask: 'moves' },
  box: { icon: 'cube', level: 'easy', text: 'on floor at rest: push 30N right, friction 30N left', ask: 'moves' },
  boxHard: { icon: 'cube', level: 'easy', text: 'on floor at rest: push 60N right, friction 40N left', ask: 'moves' },
  cart: { icon: 'cart', level: 'easy', text: 'on floor moving right: friction 10N left', ask: 'moves', until: 0.97 },
  bike: { icon: 'bicycle', level: 'easy', text: 'on floor moving right: pedals 20N right, air 20N left', ask: 'moves' },
  ice: { icon: 'person', level: 'easy', text: 'on floor moving right: none', ask: 'moves' },
  jump: { icon: 'person', level: 'easy', text: 'in air moving down: weight 800N down, air 300N up', ask: 'moves' },
  car: { icon: 'car', level: 'medium', text: 'on floor moving right: engine 3000N right, air 3000N left', ask: 'moves' },
  tired: { icon: 'bicycle', level: 'medium', text: 'on floor moving right: pedals 10N right, air 20N left', ask: 'moves', until: 0.6 },
  engineOn: { icon: 'rocket', level: 'medium', text: 'in space moving right: engine 300N right', ask: 'moves' },
  engineOff: { icon: 'rocket', level: 'medium', text: 'in space moving right: none', ask: 'moves' },
  parachute: { icon: 'person', level: 'medium', text: 'in air moving down: weight 800N down, air 2000N up', ask: 'moves', until: 0.7 },
  suitcase: { icon: 'cube', level: 'medium', text: 'on floor moving right: pull 40N right, friction 40N left', ask: 'wins' },
  thrown: { icon: 'ball', level: 'hard', text: 'in air moving up: weight 5N down', ask: 'moves' },
  against: { icon: 'sphere', level: 'hard', text: 'on floor moving right: push 20N left', ask: 'moves' },
  braking: { icon: 'rocket', level: 'hard', text: 'in space moving right: engine 300N left', ask: 'moves' },
  liftUp: { icon: 'people', level: 'hard', text: 'in air moving up: rope 6000N up, weight 6000N down', ask: 'wins' },
  liftTop: { icon: 'people', level: 'hard', text: 'in air moving up: rope 4500N up, weight 6000N down', ask: 'wins', until: 0.97 },
  liftDown: { icon: 'people', level: 'hard', text: 'in air moving down: rope 7500N up, weight 6000N down', ask: 'wins', until: 0.97 },
} as const satisfies Record<string, Case>;
export type CaseId = keyof typeof CASES;
export const CASE_IDS = Object.keys(CASES) as CaseId[];

export type PushAnswer = Change | 'starts' | 'first' | 'equal' | 'second';
export type PushReason = 'even' | 'nothing' | 'stands' | 'with' | 'starts' | 'against' | 'winsEven' | 'wins';
export interface PushCase {
  id: CaseId; icon: Picture; pushed: Pushed; ask: Case['ask']; answer: PushAnswer; options: PushAnswer[]; reason: PushReason;
  /** How much is left over. */ left: number;
  /** The two forces of "which one wins?", as they are asked about. */ pair: [Force, Force] | null;
  until?: number;
}

/** `names`: the student's words for the forces, by id. */
export const caseOf = (id: CaseId, names: (force: string) => string = (f) => f): PushCase => {
  const c: Case = CASES[id], r = parseForces(c.text);
  if ('error' in r) throw new Error(`${id}: ${r.error}`);
  const pushed = { ...r.pushed, forces: r.pushed.forces.map((f) => ({ ...f, name: names(f.id) })) };
  const change = changeOf(pushed), net = netOf(pushed), left = Math.hypot(...net), base = { id, icon: c.icon, pushed, ask: c.ask, left, until: c.until };
  if (c.ask === 'wins') {
    const [first, second] = pushed.forces, w = WAYS[first.way], along = net[0] * w[0] + net[1] * w[1];
    return { ...base, options: ['first', 'equal', 'second'], answer: along > 0 ? 'first' : along < 0 ? 'second' : 'equal', reason: left ? 'wins' : 'winsEven', pair: [first, second] };
  }
  return {
    ...base, options: pushed.way ? ['faster', 'steady', 'slower'] : ['starts', 'still'], answer: !pushed.way && change === 'faster' ? 'starts' : change, pair: null,
    reason: change === 'still' ? 'stands' : change === 'steady' ? (pushed.forces.length ? 'even' : 'nothing') : change === 'slower' ? 'against' : pushed.way ? 'with' : 'starts',
  };
};

export const PUSH_ROUND = 5;
/** Five of a level: first what wasn't right yet, in a new order every time. */
export const nextCases = (level: PushLevel, right: string[], random: () => number = Math.random): CaseId[] => {
  const known = new Set(right);
  return CASE_IDS.filter((id) => CASES[id].level === level).map((id) => ({ id, at: (known.has(id) ? 1 : 0) + random() * 0.999 })).sort((a, b) => a.at - b.at).slice(0, PUSH_ROUND).map((x) => x.id);
};
