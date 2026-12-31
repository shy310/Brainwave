import express, { type NextFunction, type Request, type Response } from 'express';
import { env, supabaseConfigured, demoModeActive, ttsConfigured } from './env.js';
import { ttsHandler } from './tts.js';
import { deleteAccountHandler } from './account.js';
import { pushKeyHandler, pushTickHandler } from './push.js';
import { requireSignedIn, requireUser, type AuthedRequest } from './auth.js';
import { ageHandler, askParentHandler, parentApproveHandler, parentDataHandler, parentDeleteHandler, parentLinkHandler, parentLookHandler, recordingsHandler, tidyHandler } from './children.js';
import { youtubeInfoHandler } from './youtube.js';
import { webpageHandler } from './webpage.js';
import { reportHandler } from './report.js';
import { quota, refundIfCharged } from './usage.js';
import { getOp, type OpContext } from './ai/ops.js';
import { runStructured } from './ai/run.js';
import { AiError, streamText } from './ai/openrouter.js';
import { isGrade } from '../shared/grades.js';
import { isLocale } from '../shared/locales.js';
import './ai/registry.js';

export const app = express();
app.disable('x-powered-by');
// Request bodies stay small: large files (audio, PDFs) go to Supabase Storage.
app.use(express.json({ limit: '4mb' }));

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// The Android app's WebView (https://localhost) calls the deployed API. Requests
// carry a bearer token, never cookies, so allowing these origins is safe.
app.use('/api', (req, res, next) => {
  const origin = req.headers.origin;
  if (origin && env.corsOrigins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Max-Age', '600');
  }
  if (req.method === 'OPTIONS') return res.status(origin && env.corsOrigins.includes(origin) ? 204 : 403).end();
  return next();
});

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    ai: Boolean(env.openrouterKey),
    tts: ttsConfigured(),
    auth: supabaseConfigured(),
    demo: demoModeActive(),
  });
});

const sendError = (res: Response, err: unknown) => {
  if (res.headersSent) return;
  if (err instanceof AiError) {
    console.error('AI error', err.status, err.upstreamStatus ?? '', err.message);
    return res.status(err.status).json({ error: err.message, code: err.upstreamStatus ?? err.status });
  }
  console.error(err);
  return res.status(500).json({ error: 'Something went wrong. Please try again.' });
};

/** Delete the signed-in student's account and all their data. */
app.post('/api/account/delete', requireSignedIn, (req: AuthedRequest, res) => { void deleteAccountHandler(req, res).catch((err) => sendError(res, err)); });

/** How old a student is, and for a child under 13: asking the parent. The parent's pages work with the secret in their link. */
app.post('/api/account/age', requireSignedIn, (req: AuthedRequest, res) => { void ageHandler(req, res).catch((err) => sendError(res, err)); });
app.post('/api/account/ask-parent', (req, res) => { void askParentHandler(req, res).catch((err) => sendError(res, err)); });
for (const [path, handler] of Object.entries({
  look: parentLookHandler, approve: parentApproveHandler, data: parentDataHandler, recordings: recordingsHandler, delete: parentDeleteHandler, link: parentLinkHandler,
})) app.post(`/api/parent/${path}`, (req, res) => { void handler(req, res).catch((err) => sendError(res, err)); });
/** The hourly job: children whose parent never answered. */
app.post('/api/children/tidy', (req, res) => { void tidyHandler(req, res).catch((err) => sendError(res, err)); });

/** A student reports something the AI made. */
app.post('/api/report', requireUser, (req: AuthedRequest, res) => { void reportHandler(req, res).catch((err) => sendError(res, err)); });

/** Web Push: the key browsers subscribe with, and the minute job that sends due reminders. */
app.get('/api/push/key', requireUser, (req: AuthedRequest, res) => { void pushKeyHandler(req, res).catch((err) => sendError(res, err)); });
app.post('/api/push/tick', (req, res) => { void pushTickHandler(req, res).catch((err) => sendError(res, err)); });

/** Natural-voice narration (Azure). */
app.post('/api/tts', requireUser, (req: AuthedRequest, res) => { void ttsHandler(req, res).catch((err) => sendError(res, err)); });

// Both cost no units, but they count towards the requests a minute.
// Which YouTube video a pasted link is (title and channel), before reading it.
app.get('/api/youtube/info', requireUser, quota('youtubeInfo', 0), (req: AuthedRequest, res) => { void youtubeInfoHandler(req, res).catch((err) => sendError(res, err)); });
app.get('/api/webpage', requireUser, quota('webpage', 0), (req: AuthedRequest, res) => { void webpageHandler(req, res).catch((err) => sendError(res, err)); });

/** Vercel cuts a request off after 300 seconds, without a word. Before that we say so ourselves, and give the unit back. */
const MOST_TIME = 285_000;

/** One endpoint per named AI operation. */
app.post('/api/ai/:op', requireUser, (req: AuthedRequest, res, next) => {
  const op = getOp(req.params.op);
  if (!op) return res.status(404).json({ error: 'Unknown operation.' });
  return quota(op.name, op.cost)(req, res, next);
}, async (req: AuthedRequest, res) => {
  const op = getOp(req.params.op)!;
  const body = (req.body ?? {}) as { input?: unknown; locale?: unknown; grade?: unknown };
  const parsed = op.input.safeParse(body.input ?? {});
  if (!parsed.success) return res.status(400).json({ error: 'Invalid request.', details: parsed.error.issues.slice(0, 5) });
  const ctx: OpContext = {
    userId: req.userId!, demo: Boolean(req.demo),
    locale: isLocale(body.locale) ? body.locale : 'en',
    grade: isGrade(body.grade) ? body.grade : '9',
  };
  // Nobody is waiting any more (Stop, or the page was closed): the AI stops writing too, which costs less.
  const stop = new AbortController();
  let gone = false;
  const late = setTimeout(() => stop.abort(), MOST_TIME);
  res.on('close', () => { clearTimeout(late); if (!res.writableFinished) { gone = true; stop.abort(); } });
  ctx.signal = stop.signal;

  try {
    if (op.stream) {
      const messages = op.build(parsed.data, ctx);
      const hasPdf = messages.some(m => Array.isArray(m.content) && m.content.some(p => p.type === 'file'));
      // The answer's headers go out with its first words, so a failure before that is an ordinary error.
      await streamText({ messages, maxTokens: op.maxTokens, temperature: op.temperature, hasPdf, signal: stop.signal }, (text) => {
        if (gone) return;
        if (!res.headersSent) {
          res.setHeader('Content-Type', 'text/event-stream');
          res.setHeader('Cache-Control', 'no-cache, no-transform');
          res.setHeader('Connection', 'keep-alive');
          res.flushHeaders();
        }
        res.write(`data: ${JSON.stringify({ text })}\n\n`);
      });
      res.write('data: [DONE]\n\n');
      return res.end();
    }
    const data = op.run ? await op.run(parsed.data, ctx) : await runStructured(op, parsed.data, ctx);
    return res.json({ data });
  } catch (err) {
    if (gone) return;
    // An upstream or server-side failure gives the daily unit back, so retries
    // during an outage don't drain the student's budget.
    await refundIfCharged(req, err);
    if (op.stream && res.headersSent) {
      res.write(`data: ${JSON.stringify({ error: err instanceof AiError ? err.message : 'Something went wrong.' })}\n\n`);
      return res.end();
    }
    return sendError(res, err);
  }
});

app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found.' }));

/** A body that is too big or isn't JSON, and anything nobody caught: always an answer the app can read. */
app.use((err: { status?: number }, _req: Request, res: Response, _next: NextFunction) => {
  if (err?.status === 413) { if (!res.headersSent) res.status(413).json({ error: 'That is too big to send.' }); return; }
  if (err?.status && err.status < 500) { if (!res.headersSent) res.status(err.status).json({ error: 'Invalid request.' }); return; }
  sendError(res, err);
});
