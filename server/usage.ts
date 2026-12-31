import type { NextFunction, Response } from 'express';
import type { AuthedRequest } from './auth.js';
import { env } from './env.js';
import { AiError } from './ai/openrouter.js';
import { backupAllows, roomForAll, spent } from './ceiling.js';

/** Call one of the quota SQL functions with the service-role key. */
const rpc = (fn: 'consume_quota' | 'refund_quota', body: Record<string, unknown>) =>
  fetch(`${env.supabaseUrl}/rest/v1/rpc/${fn}`, {
    method: 'POST',
    headers: {
      apikey: env.supabaseServiceKey,
      // New-style keys (sb_secret_…) are not JWTs and go only in `apikey`;
      // legacy service_role JWTs also need the Bearer header.
      ...(env.supabaseServiceKey.startsWith('sb_') ? {} : { Authorization: `Bearer ${env.supabaseServiceKey}` }),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
    // A database that hangs must not keep a student waiting for the AI.
    signal: AbortSignal.timeout(6_000),
  });

/**
 * Per-student AI budget, enforced in Postgres (works across serverless
 * instances). Calls the `consume_quota` SQL function with the service-role key.
 */
export const consumeQuota = async (userId: string, op: string, cost: number): Promise<boolean> => {
  // Nobody counts without the key. On the live site the small backup limit holds then; locally there's none.
  if (!env.supabaseServiceKey) return !env.isProduction || backupAllows(userId, cost);
  // An outage of the counter doesn't lock students out, but it doesn't open the AI for good either (ceiling.ts).
  try {
    const res = await rpc('consume_quota', {
      p_user: userId, p_op: op, p_cost: cost,
      p_daily_limit: env.dailyLimit, p_rpm: env.perMinuteLimit,
    });
    if (res.ok) {
      const ok = (await res.json()) === true;
      if (ok) spent('ai_usage', cost);
      return ok;
    }
    console.error('quota check failed', res.status, await res.text().catch(() => ''));
  } catch (err) {
    console.error('quota check failed', err);
  }
  return backupAllows(userId, cost);
};

/**
 * Give back daily units charged for a request whose AI call failed. The
 * per-minute count is kept, so the rate limit still guards against abuse.
 * Never throws: a failed refund must not change the response.
 */
export const refundQuota = async (userId: string, op: string, cost: number): Promise<void> => {
  if (!env.supabaseServiceKey || cost <= 0) return;
  try {
    const res = await rpc('refund_quota', { p_user: userId, p_op: op, p_cost: cost });
    if (res.ok) spent('ai_usage', -cost);
    else console.error('quota refund failed', res.status, await res.text().catch(() => ''));
  } catch (err) {
    console.error('quota refund failed', err);
  }
};

/**
 * Whether a failed AI request should get its units back: yes for upstream and
 * server-side failures (OpenRouter 429/402/5xx, a rejected key, unusable model
 * output, unexpected crashes); no for a 4xx caused by the student's own input.
 */
export const isRefundable = (err: unknown): boolean => {
  if (!(err instanceof AiError)) return true; // unexpected server error → 500
  return err.status >= 500 || err.upstreamStatus !== undefined;
};

/** Refund the units this request was charged, if the failure was not the student's fault. */
export const refundIfCharged = async (req: AuthedRequest, err: unknown): Promise<void> => {
  const charge = req.quotaCharge;
  if (!charge || !isRefundable(err)) return;
  req.quotaCharge = undefined; // at most once per request
  await refundQuota(req.userId!, charge.op, charge.cost);
};

export const quota = (op: string, cost = 1) =>
  async (req: AuthedRequest, res: Response, next: NextFunction) => {
    if (req.demo) return next();
    if (!(await roomForAll('ai_usage', cost))) return res.status(429).json({ error: 'The AI has reached its limit for today, for everybody together. It is back tomorrow.', code: 'everybody' });
    const ok = await consumeQuota(req.userId!, op, cost);
    if (!ok) return res.status(429).json({ error: 'You have reached your AI limit for now. Please try again later.' });
    req.quotaCharge = { op, cost };
    return next();
  };
