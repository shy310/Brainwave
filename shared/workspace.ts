// What the maths workspace tells the tutor: the student's lines and what the
// checker (shared/math/steps.ts) proved about each one.
import { z } from 'zod';

export const STEP_STATUSES = ['ok', 'done', 'rounded', 'lost', 'extra', 'wrong', 'carried', 'unsure', 'unreadable'] as const;
export const SLIPS = ['signMove', 'distribute', 'distributeSign', 'square', 'unlike', 'inverse', 'divideAll', 'flip', 'fractionAdd', 'order', 'negativeSquare', 'powerRule', 'rootSum', 'signOnly', 'arithmetic',
  'combine', 'scaleAll', 'derivConstant', 'powerDown', 'productRule', 'quotientRule', 'chainRule', 'trigSign', 'expRule'] as const;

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
  combine: 'added or subtracted the two equations, but not every part the same way (some signs did not turn)',
  scaleAll: 'multiplied an equation but left one of its parts as it was',
  derivConstant: 'kept a constant term in the derivative, where it should become 0',
  powerDown: 'used the power rule only half: the power comes down as a factor AND goes down by one',
  productRule: 'took the derivative of a product as the product of the derivatives',
  quotientRule: 'used the quotient rule wrongly (the order or sign on top, or the square below)',
  chainRule: 'forgot to multiply by the derivative of the inside (chain rule)',
  trigSign: 'has the wrong sign in the derivative of sine or cosine',
  expRule: 'treated an exponential function like a power of x',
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

/** A program the student steps through, at the step they are looking at. The values come from running it. */
export const ProgramSchema = z.object({
  code: z.string().max(4000),
  /** The line that just ran, and the one that comes next. */
  line: z.number().int().optional(), next: z.number().int().optional(),
  vars: z.array(z.string().max(200)).max(30),
  printed: z.string().max(1500),
  error: z.string().max(300).optional(),
  /** The guess they made about this step, and what was right. */
  guess: z.object({ said: z.string().max(80), right: z.string().max(80) }).optional(),
});
export type Program = z.infer<typeof ProgramSchema>;

export const programFacts = (p: Program): string => [
  p.code.split('\n').map((x, i) => `${String(i + 1).padStart(2)}  ${x}`).join('\n'),
  '---',
  p.line ? `Line ${p.line} has just run.` : 'Nothing has run yet.',
  p.next ? `Line ${p.next} runs next.` : '',
  p.line ? `Variables now: ${p.vars.join('; ') || 'none'}` : '',
  p.printed ? `Printed so far:\n${p.printed}` : '',
  p.error ? `It stopped here with ${p.error}` : '',
  p.guess ? `Before this step the student guessed ${p.guess.said}; right was ${p.guess.right}.` : '',
].filter(Boolean).join('\n');

/** The plan of an essay, as the student has it now. */
export const EssayPlanSchema = z.object({
  question: z.string().max(800), answer: z.string().max(800),
  points: z.array(z.object({ text: z.string().max(800), evidence: z.string().max(800), why: z.string().max(800) })).max(10),
  other: z.string().max(800), reply: z.string().max(800),
});
export type EssayPlan = z.infer<typeof EssayPlanSchema>;

export const essayFacts = (e: EssayPlan): string => {
  const is = (s: string) => s.trim() || '(empty)';
  return [
    `Question they were given: ${is(e.question)}`, `Their answer in one sentence: ${is(e.answer)}`,
    ...e.points.map((p, i) => `Point ${i + 1}: ${is(p.text)}\n   Evidence: ${is(p.evidence)}\n   Why it supports the answer: ${is(p.why)}`),
    `What someone who disagrees could say: ${is(e.other)}`, `Their reply: ${is(e.reply)}`,
  ].join('\n');
};
