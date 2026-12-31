import { supabase } from './supabase';
import { apiUrl } from './platform';
import { NoAnswer, patientFetch, within } from './patience';
import { AGE_CODE } from '@shared/age';
import type { Locale } from '@shared/locales';
import type { Grade } from '@shared/grades';

export class ApiError extends Error {
  constructor(message: string, public status: number, public code?: number | string) { super(message); }
}

/** An answer that broke off after some of it was there. */
export const CUT = 'cut';

// Locale and grade are attached to every AI call so the server can tailor prompts.
let aiContext: { locale: Locale; grade: Grade } = { locale: 'en', grade: '9' };
export const setAiContext = (ctx: { locale: Locale; grade: Grade }) => { aiContext = ctx; };

const authHeaders = async (): Promise<Record<string, string>> => {
  if (!supabase) return {};
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  return token ? { Authorization: `Bearer ${token}` } : {};
};

/** Our server stops the AI after 285 seconds and says so; after this it is gone itself. */
const AI_WAIT = 295_000;
/** Between two pieces of an answer that is being written. The server gives up sooner and says so. */
const BETWEEN = 90_000;

const post = async (path: string, body: unknown, signal?: AbortSignal, ms = 60_000, bodyMs: number | null = 60_000) =>
  patientFetch(apiUrl(path), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(await authHeaders()) },
    body: JSON.stringify(body),
    signal,
  }, ms, bodyMs);

/** Said on the window when the server refuses because of the student's age (AuthProvider then asks again). */
export const AGE_NEWS = 'bw:age';

const failure = async (res: Response) => {
  const data = await res.json().catch(() => ({}));
  const body = data as { error?: string; code?: number | string };
  if (body.code === AGE_CODE) window.dispatchEvent(new Event(AGE_NEWS));
  return new ApiError(body.error ?? `Request failed (${res.status})`, res.status, body.code ?? res.status);
};

/** POST to a non-AI API route (signed in), returning its JSON. */
export const postApi = async <T,>(path: string, body: unknown): Promise<T> => {
  const res = await post(path, body);
  if (!res.ok) throw await failure(res);
  return (await res.json()) as T;
};

/** GET a non-AI API route (signed in), returning its JSON. */
export const getApi = async <T,>(path: string, signal?: AbortSignal): Promise<T> => {
  const res = await patientFetch(apiUrl(path), { headers: await authHeaders(), signal }, 45_000);
  if (!res.ok) throw await failure(res);
  return (await res.json()) as T;
};

/** Run a named AI operation that returns structured data. */
export const callAi = async <T,>(op: string, input: unknown, signal?: AbortSignal, opts: { locale?: Locale } = {}): Promise<T> => {
  // `locale` overrides the language the AI writes in (e.g. an English podcast while the app is in Hebrew).
  const res = await post(`/api/ai/${op}`, { input, ...aiContext, ...(opts.locale ? { locale: opts.locale } : {}) }, signal, AI_WAIT);
  if (!res.ok) throw await failure(res);
  return ((await res.json()) as { data: T }).data;
};

/** Run a streaming AI operation; `onText` receives each chunk as it arrives. */
export const streamAi = async (
  op: string, input: unknown, onText: (chunk: string) => void, signal?: AbortSignal,
): Promise<string> => {
  const res = await post(`/api/ai/${op}`, { input, ...aiContext }, signal, AI_WAIT, null);
  if (!res.ok || !res.body) throw await failure(res);
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '', full = '';
  // A reply without a word in it is a failure; otherwise the page would wait for it forever.
  const cut = () => new ApiError(CUT, 502);
  const finish = () => { if (!full && !signal?.aborted) throw new ApiError('empty_reply', 502); return full; };
  for (;;) {
    // The connection broke off: with half an answer on the screen, "you seem to be offline" would explain the wrong thing.
    const { done, value } = await within(reader.read(), BETWEEN).catch((err: unknown) => { if (err instanceof NoAnswer) void reader.cancel().catch(() => {}); throw full && !signal?.aborted ? cut() : err; });
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const events = buffer.split('\n\n');
    buffer = events.pop() ?? '';
    for (const ev of events) {
      const line = ev.trim();
      if (!line.startsWith('data: ')) continue;
      const payload = line.slice(6);
      if (payload === '[DONE]') return finish();
      const msg = JSON.parse(payload) as { text?: string; error?: string };
      if (msg.error) throw full ? cut() : new ApiError(msg.error, 502);
      if (msg.text) { full += msg.text; onText(msg.text); }
    }
  }
  // The server always says when it is done, so this is an answer without its end.
  if (full && !signal?.aborted) throw cut();
  return finish();
};

/** Natural-voice narration for one sentence, as MP3. */
export const fetchSpeech = async (text: string, voice: string, tone = ''): Promise<Blob> => {
  const res = await post('/api/tts', { text, voice, ...(tone && { tone }) }, undefined, 25_000);
  if (!res.ok) throw await failure(res);
  return res.blob();
};
