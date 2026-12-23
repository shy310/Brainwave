// What the maths workspace tells the tutor: the student's lines and what the
// checker (shared/math/steps.ts) proved about each one.
import { z } from 'zod';

export const STEP_STATUSES = ['ok', 'done', 'rounded', 'lost', 'extra', 'wrong', 'carried', 'unsure', 'unreadable'] as const;
export const SLIPS = ['signMove', 'distribute', 'distributeSign', 'square', 'unlike', 'inverse', 'divideAll', 'flip', 'fractionAdd', 'order', 'negativeSquare', 'powerRule', 'rootSum', 'signOnly', 'arithmetic'] as const;

export const WorkspaceSchema = z.object({
  problem: z.string().max(300),
  lines: z.array(z.object({
    text: z.string().max(300),
    status: z.enum(STEP_STATUSES),
    slip: z.enum(SLIPS).optional(),
    values: z.array(z.string().max(40)).max(4).optional(),
  })).max(30),
});
export type Workspace = z.infer<typeof WorkspaceSchema>;

const SLIP_FACT: Record<(typeof SLIPS)[number], string> = {
  signMove: 'moved a term to the other side without changing its sign',
  distribute: 'multiplied only one of the terms in the brackets',
  distributeSign: 'lost a minus sign when opening the brackets',
  square: 'squared each term of a bracket separately and left out the middle term',
  unlike: 'added terms that are not alike (such as 3x + 2 = 5x)',
  inverse: 'used the wrong inverse operation',
  divideAll: 'divided or multiplied only some of the terms on a side',
  flip: 'did not turn the inequality sign when multiplying or dividing by a negative number',
  fractionAdd: 'added fractions without a common denominator',
  order: 'did the operations in the wrong order',
  negativeSquare: 'mixed up the square of a negative number and the negative of a square',
  powerRule: 'used the wrong rule for powers',
  rootSum: 'split the root of a sum into a sum of roots',
  signOnly: 'has the right size but the wrong sign',
  arithmetic: 'made a calculation slip; the method looks right',
};

/** The workspace as facts for the tutor's instructions. */
export const workspaceFacts = (w: Workspace): string => {
  const line = (l: Workspace['lines'][number], i: number) => {
    const v = l.values?.join(', ');
    const note = {
      ok: 'correct', done: 'correct, and this finishes the exercise', rounded: 'correct, but rounded',
      lost: `true, but the solution ${v} went missing here`, extra: `allows ${v}, which is not a solution of the exercise`,
      wrong: `WRONG: does not follow${l.slip ? `; the student probably ${SLIP_FACT[l.slip]}` : ''}`,
      carried: 'follows from the wrong line above, so it is wrong only because of that one',
      unsure: 'could not be checked', unreadable: 'could not be read as maths',
    }[l.status];
    return `${i + 1}. ${l.text}   [${note}]`;
  };
  return `Exercise: ${w.problem}\n${w.lines.length ? w.lines.map(line).join('\n') : '(no lines yet)'}`;
};
