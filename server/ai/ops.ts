import type { ZodType } from 'zod';
import type { ChatMessage } from './openrouter.js';
import type { Grade } from '../../shared/grades.js';
import type { Locale } from '../../shared/locales.js';

/** Who is asking, used to tailor prompts. */
export interface OpContext {
  userId: string;
  demo: boolean;
  locale: Locale;
  grade: Grade;
  /** Ends the work: the student left, or the time for this request is up. */
  signal?: AbortSignal;
}

/**
 * A named AI operation. Prompts live on the server; the browser only sends the
 * operation name and validated parameters — never raw prompts.
 */
export interface AiOp<I = unknown, O = unknown> {
  name: string;
  input: ZodType<I>;
  /** When set, the reply must be JSON matching this schema. */
  output?: ZodType<O>;
  /** The model may leave out fields that have a default: shorter answers when most fields are unused. */
  sparse?: boolean;
  /** Quota units this call costs. */
  cost: number;
  maxTokens: number;
  temperature?: number;
  /** Stream plain text back as Server-Sent Events (tutor chat). */
  stream?: boolean;
  build: (input: I, ctx: OpContext) => ChatMessage[];
  /** Optional deterministic post-processing (e.g. drop invalid quiz items). `cut`: the end of the answer is missing. */
  post?: (output: O, input: I, cut: boolean) => O;
  /** An answer without its end is used as it is; `post` says so in it, and the app asks for the rest. */
  parts?: boolean;
  /**
   * Judge an answer that has the right shape: return the cleaned answer (what the student gets) and what is wrong with it, worst first.
   * With problems, the model gets one chance to put them right; the better answer is used.
   * `usable: false` means it must not reach a student at all.
   */
  review?: (output: O, input: I, ctx: OpContext) => { output: object; problems: string[]; usable: boolean };
  /** Replace the standard structured call entirely (e.g. a speech-to-text endpoint). */
  run?: (input: I, ctx: OpContext) => Promise<O>;
}

const registry = new Map<string, AiOp<any, any>>();

export const defineOp = <I, O>(op: AiOp<I, O>): AiOp<I, O> => {
  registry.set(op.name, op as AiOp<any, any>);
  return op;
};

export const getOp = (name: string) => registry.get(name);
export const listOps = () => [...registry.keys()];
