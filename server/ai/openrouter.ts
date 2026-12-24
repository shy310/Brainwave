import { env } from '../env.js';

// OpenAI-compatible message shapes accepted by OpenRouter.
export type ContentPart =
  | { type: 'text'; text: string }
  | { type: 'image_url'; image_url: { url: string } }
  | { type: 'file'; file: { filename: string; file_data: string } }
  | { type: 'input_audio'; input_audio: { data: string; format: 'mp3' | 'wav' } }
  /** A public video link (YouTube) the model watches itself. */
  | { type: 'video_url'; video_url: { url: string } };

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string | ContentPart[];
}

export interface ChatOptions {
  messages: ChatMessage[];
  maxTokens?: number;
  temperature?: number;
  /** JSON Schema for structured output (response_format json_schema). */
  jsonSchema?: { name: string; schema: Record<string, unknown> };
  stream?: boolean;
  hasPdf?: boolean;
  /** Ends the work: the student left, or the time for this request is up. */
  signal?: AbortSignal;
}

export class AiError extends Error {
  constructor(message: string, public status = 502, public upstreamStatus?: number) { super(message); }
}

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

const hasVideo = (o: ChatOptions) => o.messages.some((m) => Array.isArray(m.content) && m.content.some((p) => p.type === 'video_url'));

/** How long to wait for one try, in ms. A hung connection must leave time for the other model. */
export const patience = {
  /** For the first sign of life of a streamed answer. */
  first: 30_000,
  /** From there to its first words: a long document takes a while to read. */
  words: 75_000,
  /** Between two pieces of a streamed answer. */
  between: 45_000,
  /** For a whole answer that isn't streamed. */
  whole: 200_000,
  /** Before asking the same model again. */
  pause: 1500,
};

/** The longest answers the models can write; more than that and a provider refuses the request. */
const mostTokens = (model: string) => (model.startsWith('openai/gpt-4o-mini') ? 16_000 : 32_000);

const request = (model: string, o: ChatOptions, signal: AbortSignal) =>
  fetch(env.openrouterUrl, {
    method: 'POST',
    signal,
    headers: {
      Authorization: `Bearer ${env.openrouterKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'https://brainwave.app',
      'X-Title': 'BrainWave',
    },
    body: JSON.stringify({
      model,
      messages: o.messages,
      max_tokens: Math.min(o.maxTokens ?? 4096, mostTokens(model)),
      temperature: o.temperature ?? 0.4,
      stream: o.stream ?? false,
      // Flash models think at length by default: hundreds of hidden tokens per call,
      // which made a reply about 2.5x slower and 6x dearer. Low effort keeps the answers.
      ...(env.reasoning !== 'off' ? { reasoning: { effort: env.reasoning, exclude: true } } : {}),
      // Of the providers serving the model, prefer the one that writes fastest.
      // Students' work goes only to services that don't keep it. A YouTube link is the exception: only
      // Google AI Studio reads those, and all it gets is the link to a public video.
      provider: { sort: 'throughput', ...(env.privateAi && !hasVideo(o) ? { zdr: true } : {}) },
      ...(o.jsonSchema
        ? { response_format: { type: 'json_schema', json_schema: { name: o.jsonSchema.name, strict: false, schema: o.jsonSchema.schema } } }
        : {}),
      ...(o.hasPdf ? { plugins: [{ id: 'file-parser', pdf: { engine: 'native' } }] } : {}),
    }),
  });

/** One try that failed, with OpenRouter's status (0: no answer at all). */
class Failed extends Error {
  constructor(public status: number, public detail: string, public slow = false) { super(detail); }
}

const failure = ({ status, detail }: Failed) => {
  console.error('OpenRouter error', status, detail.slice(0, 600));
  if (status === 429) return new AiError('The AI is busy right now. Please try again in a moment.', 429, 429);
  if (status === 402) return new AiError('The AI account is out of credits.', 402, 402);
  if (status === 401 || status === 403) return new AiError('The AI key was rejected by the provider.', 503, status);
  return new AiError('The AI service had a problem. Please try again.', 502, status);
};

/** The student left, or the time is up: stop, whatever was going on. */
const stopped = (signal?: AbortSignal) => { if (signal?.aborted) throw new AiError('This took too long. Please try again.', 504, 504); };

/**
 * Try the main model, once more when it was busy, then the model that takes its place.
 * A lost connection, a hang and an error inside a "200 OK" count as failures like any other.
 */
const withModels = async <T>(o: ChatOptions, once: (model: string) => Promise<T>): Promise<T> => {
  if (!env.openrouterKey) throw new AiError('The AI service is not configured on the server.', 503);
  // The text fallback can't read PDFs, audio or video, so those get a fallback that can.
  const media = o.messages.some(m => Array.isArray(m.content) && m.content.some(p => p.type === 'file' || p.type === 'input_audio' || p.type === 'video_url'));
  const fallback = media ? env.mediaFallbackModel : env.fallbackModel;
  const attempt = async (model: string) => {
    stopped(o.signal);
    try { return { value: await once(model) }; } catch (err) {
      stopped(o.signal);
      if (err instanceof Failed) return err;
      throw err;
    }
  };
  const passing = (f: Failed) => f.status === 0 || f.status === 429 || f.status >= 500;
  let out = await attempt(env.model);
  // After a hang the same model would most likely hang again.
  if (out instanceof Failed && passing(out) && !out.slow) {
    await sleep(patience.pause);
    out = await attempt(env.model);
  }
  // 404: the model was retired on OpenRouter. Fall back so one retired model doesn't stop every lecture.
  if (out instanceof Failed && (passing(out) || out.status === 404) && fallback && fallback !== env.model) out = await attempt(fallback);
  if (out instanceof Failed) throw failure(out);
  return out.value;
};

/** Run one try with its own time limit; `alive` starts the clock again. */
const timed = async <T>(o: ChatOptions, ms: number, work: (signal: AbortSignal, alive: (ms: number) => void) => Promise<T>): Promise<T> => {
  const own = new AbortController();
  let slow = false;
  const give = () => { slow = true; own.abort(); };
  let timer = setTimeout(give, ms);
  const alive = (next: number) => { clearTimeout(timer); timer = setTimeout(give, next); };
  const end = () => own.abort();
  o.signal?.addEventListener('abort', end);
  try { return await work(own.signal, alive); } catch (err) {
    if (err instanceof Failed || err instanceof AiError) throw err;
    throw new Failed(0, slow ? 'no answer in time' : err instanceof Error ? err.message : String(err), slow);
  } finally { clearTimeout(timer); o.signal?.removeEventListener('abort', end); }
};

const open = async (model: string, o: ChatOptions, signal: AbortSignal) => {
  const res = await request(model, o, signal);
  if (!res.ok) throw new Failed(res.status, await res.text().catch(() => ''));
  return res;
};

interface Reply {
  /** OpenRouter answers "200 OK" before it knows how it ends, so a failure can come in the body. */
  error?: { code?: number | string; message?: string };
  choices?: { message?: { content?: string | null }; delta?: { content?: string | null }; finish_reason?: string | null; error?: { message?: string } }[];
}
const errorIn = (r: Reply): Failed | null => {
  const choice = r.choices?.[0];
  if (!r.error && !choice?.error && choice?.finish_reason !== 'error') return null;
  const code = Number(r.error?.code);
  return new Failed(code >= 400 && code < 600 ? code : 502, r.error?.message ?? choice?.error?.message ?? 'the answer ended with an error');
};

/** A whole answer. `cut`: the model ran out of room, so the end is missing. */
export const complete = (o: ChatOptions): Promise<{ text: string; cut: boolean }> =>
  withModels(o, (model) => timed(o, patience.whole, async (signal) => {
    const reply = (await (await open(model, { ...o, stream: false }, signal)).json()) as Reply;
    const failed = errorIn(reply);
    if (failed) throw failed;
    const choice = reply.choices?.[0];
    return { text: choice?.message?.content ?? '', cut: choice?.finish_reason === 'length' };
  }));

/** The status of an answer that stopped in the middle: the app shows what came and says so. */
export const CUT = 'cut';

/**
 * An answer piece by piece. As long as nothing was passed on, a failure goes to the next model;
 * after that it ends with an error, so half an answer never looks like a whole one.
 */
export const streamText = async (o: ChatOptions, onText: (text: string) => void): Promise<void> => {
  let sent = false;
  await withModels(o, (model) => timed(o, patience.first, async (signal, alive) => {
    const reader = (await open(model, { ...o, stream: true }, signal)).body!.getReader();
    alive(patience.words);
    const decoder = new TextDecoder();
    let buffer = '', ended = false;
    const cut = (why: string) => { console.error('AI answer cut off:', why); return new AiError(CUT, 502, 502); };
    try {
      while (!ended) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';
        for (const line of lines) {
          if (!line.startsWith('data:')) continue; // ": OPENROUTER PROCESSING" keeps the line open
          const payload = line.slice(5).trim();
          if (payload === '[DONE]') { ended = true; break; }
          let reply: Reply;
          try { reply = JSON.parse(payload) as Reply; } catch { continue; }
          const failed = errorIn(reply);
          if (failed) throw failed;
          const choice = reply.choices?.[0];
          if (choice?.delta?.content) { sent = true; onText(choice.delta.content); alive(patience.between); }
          if (choice?.finish_reason === 'length' && sent) throw cut('no room left');
          if (choice?.finish_reason) ended = true;
        }
      }
    } catch (err) {
      stopped(o.signal);
      if (sent && !(err instanceof AiError)) throw cut(err instanceof Error ? err.message : String(err));
      throw err;
    } finally { void reader.cancel().catch(() => {}); }
    if (!sent) throw new Failed(502, 'an answer without a word');
    if (!ended) throw cut('the connection closed');
  }));
};
