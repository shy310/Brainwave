/** The frame game for the youngest: how many, how many more to ten, adding by filling the ten first, and taking away by going down to ten first. */

export const TEN_PARTS = ['count', 'ten', 'add', 'take'] as const;
export type TenPart = (typeof TEN_PARTS)[number];

/** `count`: a dots. `ten`: a dots, b places are free. `add`: a and b, always more than ten together. `take`: a dots, b go away, always from above ten to below it. */
export interface TenTask { part: TenPart; a: number; b: number }
export const ROUNDS = 6;

const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

/** Everything that can be asked, the first half of a round and the second (harder) half. */
export const tasksOf = (part: TenPart): [TenTask[], TenTask[]] => {
  if (part === 'count') return [range(3, 10).map((a) => ({ part, a, b: 0 })), range(11, 20).map((a) => ({ part, a, b: 0 }))];
  // From five up you see it at a glance; below that the empty places need counting.
  if (part === 'ten') return [range(5, 9).map((a) => ({ part, a, b: 10 - a })), range(1, 4).map((a) => ({ part, a, b: 10 - a }))];
  if (part === 'take') {
    const from = (list: number[]) => list.flatMap((a) => range(a - 9, 9).map((b) => ({ part, a, b })));
    // With one or two above ten, ten is quickly reached.
    return [from([11, 12]), from([13, 14, 15, 16, 17, 18])];
  }
  const all = range(6, 9).flatMap((a) => range(11 - a, Math.min(a, 9)).map((b) => ({ part, a, b })));
  // One or two places free is the easy start.
  return [all.filter((x) => x.a >= 9), all.filter((x) => x.a < 9)];
};

/** Six different ones, easier first. */
export const makeRound = (part: TenPart, rnd: () => number = Math.random): TenTask[] => tasksOf(part).flatMap((pool) => {
  const left = [...pool];
  return Array.from({ length: ROUNDS / 2 }, () => left.splice(Math.floor(rnd() * left.length), 1)[0]);
});

export const answerOf = ({ part, a, b }: TenTask) => (part === 'count' ? a : part === 'ten' ? b : part === 'take' ? a - b : a + b);

/** Dots to begin with. */
export const dotsOf = ({ part, a, b }: TenTask) => (part === 'add' ? a + b : a);

/** The numbers to choose from: always a full row of ten, laid out like the frame itself. */
export const choicesOf = (task: TenTask) => (answerOf(task) > 10 ? range(11, 20) : range(1, 10));

/** Where dot `i` stands (frame 0 or 1, place 0 to 9). `filled`: the second number has filled the first frame up. */
export const placeOf = (task: TenTask, i: number, filled: boolean): [frame: number, place: number] => {
  if (task.part !== 'add' || filled || i < task.a) return [Math.floor(i / 10), i % 10];
  return [1, i - task.a];
};
