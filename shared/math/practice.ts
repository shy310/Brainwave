// Exercises made by code, so the numbers always work out. Used for "give me one"
// and for "one more like this" after a mistake.
import type { SlipId } from './steps.js';

export const EXERCISES = ['order', 'fractions', 'linear', 'brackets', 'bothSides', 'inequality', 'expand', 'quadratic'] as const;
export type ExerciseKind = (typeof EXERCISES)[number];

/** `rnd` gives 0…1, like Math.random. */
export const makeExercise = (kind: ExerciseKind, rnd: () => number = Math.random): string => {
  const int = (a: number, b: number) => a + Math.floor(rnd() * (b - a + 1));
  const some = (a: number, b: number) => { const v = int(a, b); return rnd() < 0.5 ? -v : v; };
  const plus = (n: number) => (n < 0 ? `- ${-n}` : `+ ${n}`);
  const x = some(1, 9), a = int(2, 9), b = some(1, 12);
  switch (kind) {
    case 'order': { const [p, q, r] = [int(2, 12), int(2, 9), int(2, 9)]; return rnd() < 0.5 ? `${p} + ${q} × ${r}` : `${p} + ${q} × (${r + 6} - ${r})`; }
    case 'fractions': { const [p, q] = [[2, 3], [3, 4], [2, 5], [4, 6], [3, 8], [5, 6], [3, 5]][int(0, 6)]; return `${int(1, p - 1)}/${p} + ${int(1, q - 1)}/${q}`; }
    case 'linear': return `${a}x ${plus(b)} = ${a * x + b}`;
    case 'brackets': { const c = some(1, 6); return `${a}(x ${plus(c)}) = ${a * (x + c)}`; }
    case 'bothSides': { const c = a - int(1, a - 1); return `${a}x ${plus(b)} = ${c === 1 ? '' : c}x ${plus((a - c) * x + b || a - c)}`; }
    case 'inequality': return `${-a}x ${plus(b)} < ${-a * x + b}`;
    case 'expand': { const c = some(1, 9), d = some(1, 9); return `(x ${plus(c)})(x ${plus(d)})`; }
    case 'quadratic': {
      let y = some(1, 7); if (y === -x) y = y > 0 ? y + 1 : y - 1;
      const s = -(x + y), p = x * y, mid = s === 1 ? '+ x' : s === -1 ? '- x' : `${s < 0 ? '-' : '+'} ${Math.abs(s)}x`;
      return `x² ${mid} ${plus(p)} = 0`;
    }
  }
};

/** The exercise that practises the rule a mistake broke. */
export const EXERCISE_FOR: Record<SlipId, ExerciseKind> = {
  signMove: 'linear', distribute: 'brackets', distributeSign: 'brackets', square: 'expand', unlike: 'bothSides', inverse: 'linear', divideAll: 'linear',
  flip: 'inequality', fractionAdd: 'fractions', order: 'order', negativeSquare: 'order', powerRule: 'expand', rootSum: 'order', signOnly: 'linear', arithmetic: 'linear',
};
