import { z } from 'zod';
import type { AiOp, OpContext } from './ops.js';
import { AiError, complete, type ChatMessage } from './openrouter.js';
import { parseJson } from './jsonRepair.js';
import { fitToSchema } from './fit.js';

const hasPdf = (messages: ChatMessage[]) =>
  messages.some(m => Array.isArray(m.content) && m.content.some(p => p.type === 'file'));

// Keywords some providers (notably Gemini) reject in response_format schemas.
// Limits are still enforced by zod after the reply arrives.
const DROP = new Set(['$schema', 'maxLength', 'minLength', 'maxItems', 'minItems', 'minimum', 'maximum',
  'exclusiveMinimum', 'exclusiveMaximum', 'pattern', 'format', 'default', 'additionalProperties']);

const simplify = (node: unknown): unknown => {
  if (Array.isArray(node)) return node.map(simplify);
  if (!node || typeof node !== 'object') return node;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(node)) if (!DROP.has(k)) out[k] = simplify(v);
  return out;
};

/** JSON Schema for the model: plain types, required fields and enums only. */
export const toModelSchema = (schema: z.ZodType, sparse = false): Record<string, unknown> =>
  simplify(z.toJSONSchema(schema, { target: 'draft-7', unrepresentable: 'any', io: sparse ? 'input' : 'output' })) as Record<string, unknown>;

/** Upstream errors that mean "this request shape is not supported" — worth retrying without a schema. */
const schemaRejected = (err: unknown) =>
  err instanceof AiError && err.upstreamStatus !== undefined && err.upstreamStatus >= 400 && err.upstreamStatus < 500
  && ![401, 402, 403, 429].includes(err.upstreamStatus);

/** Vercel ends a request after 300 seconds; a second try needs time to finish. */
const AGAIN_WITHIN = 120_000;
const CUT_OFF = 'the answer stopped before its end';

/**
 * Run a structured operation: ask for JSON matching the op's schema, validate
 * with zod, and retry once with the validation errors if the reply is off.
 */
export const runStructured = async <I, O>(op: AiOp<I, O>, input: I, ctx: OpContext): Promise<O> => {
  if (!op.output) throw new Error(`${op.name} has no output schema`);
  const modelSchema = toModelSchema(op.output, op.sparse);
  // The full schema, with size limits, used to trim over-long answers before validating.
  const fullSchema = z.toJSONSchema(op.output, { target: 'draft-7', unrepresentable: 'any', io: op.sparse ? 'input' : 'output' });
  // The schema also goes in the prompt, so the reply has the right shape even
  // when a provider ignores or rejects response_format.
  const shape = `Reply with ONLY one JSON object (no Markdown fences, no commentary) matching this JSON Schema:\n${JSON.stringify(modelSchema)}`;
  const built = op.build(input, ctx);
  const first = built[0];
  const messages: ChatMessage[] = first?.role === 'system' && typeof first.content === 'string'
    ? [{ role: 'system', content: `${first.content}\n\n${shape}` }, ...built.slice(1)]
    : [{ role: 'system', content: shape }, ...built];
  const schema = { name: op.name.replace(/\W/g, '_'), schema: modelSchema };
  const pdf = hasPdf(messages);

  const began = Date.now();
  let maxTokens = op.maxTokens;

  const ask = async (msgs: ChatMessage[], useSchema: boolean) => {
    try {
      return await complete({
        messages: msgs, maxTokens, temperature: op.temperature, signal: ctx.signal,
        jsonSchema: useSchema ? schema : undefined, hasPdf: pdf,
      });
    } catch (err) {
      // Some providers reject strict schemas; fall back to prompt-only JSON.
      if (useSchema && schemaRejected(err)) {
        return complete({ messages: msgs, maxTokens, temperature: op.temperature, signal: ctx.signal, hasPdf: pdf });
      }
      throw err;
    }
  };

  let lastError = '';
  let best: { output: O; problems: string[] } | undefined;
  let msgs = messages;
  for (let attempt = 0; attempt < 2; attempt++) {
    let text: string, cut: boolean;
    // When the repair call itself fails (busy, out of time), an answer that already works is better than an error.
    try { ({ text, cut } = await ask(msgs, true)); } catch (err) { if (best) break; throw err; }
    let parsed: unknown;
    try { parsed = parseJson(text); } catch (e) { lastError = (e as Error).message; parsed = undefined; }
    if (parsed === undefined && cut) { maxTokens *= 2; lastError = CUT_OFF; continue; }
    if (parsed !== undefined) {
      const result = op.output.safeParse(fitToSchema(parsed, fullSchema));
      if (result.success) {
        // The end is missing: the last questions, or the last minutes of a lecture. Ask again with twice the room, if there's time.
        if (cut && !op.parts && attempt === 0 && Date.now() - began < AGAIN_WITHIN) {
          maxTokens *= 2;
          lastError = CUT_OFF;
          try { best = { output: op.post ? op.post(result.data, input, cut) : result.data, problems: [CUT_OFF] }; } catch { /* too little of it to use */ }
          continue;
        }
        const data = op.post ? op.post(result.data, input, cut) : result.data;
        if (cut) console.warn(`AI reply for ${op.name} used without its end`);
        if (!op.review) return data;
        const { output: cleaned, problems, usable } = op.review(data, input, ctx);
        const output = cleaned as O;
        if (usable && (!best || problems.length < best.problems.length)) best = { output, problems };
        if (!problems.length) return output;
        lastError = problems.join('; ');
        msgs = [
          ...messages,
          { role: 'assistant', content: text },
          { role: 'user', content: `A careful reviewer checked that answer and found:\n${problems.slice(0, 12).map((p) => `- ${p}`).join('\n')}\nFix every point, keep what was good, and reply with the whole corrected JSON.` },
        ];
        continue;
      }
      if (cut) { maxTokens *= 2; lastError = CUT_OFF; continue; }
      lastError = result.error.issues.slice(0, 5).map(i => `${i.path.join('.')}: ${i.message}`).join('; ');
    }
    msgs = [
      ...messages,
      { role: 'assistant', content: text.slice(0, 4000) },
      { role: 'user', content: `That reply was not valid (${lastError}). Reply again with ONLY valid JSON matching the schema.` },
    ];
  }
  if (best) {
    if (best.problems.length) console.warn(`AI reply for ${op.name} used with problems:`, best.problems.slice(0, 5).join('; '));
    return best.output;
  }
  console.error(`AI reply for ${op.name} failed validation:`, lastError);
  throw new AiError('The AI returned something unexpected. Please try again.', 502, 422);
};
