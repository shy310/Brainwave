import type { Response } from 'express';
import { ReportSchema } from '../shared/report.js';
import { env } from './env.js';
import type { AuthedRequest } from './auth.js';

const HOUR = 60 * 60_000;
const MAX_PER_HOUR = 20;
const recent = new Map<string, number[]>();
/** A soft limit against floods. It counts per server instance, which is enough here. */
const tooMany = (who: string, now = Date.now()) => {
  const times = (recent.get(who) ?? []).filter((t) => now - t < HOUR);
  if (times.length >= MAX_PER_HOUR) return true;
  if (recent.size > 5000) recent.clear();
  recent.set(who, [...times, now]);
  return false;
};

/**
 * A student reports something the AI made (Google Play asks for this to be possible inside the app).
 * Kept in `ai_reports` (migration 0032). Where that can't be saved, the report goes to the server's
 * log, without the student's id, so it still reaches the owner.
 */
export const reportHandler = async (req: AuthedRequest, res: Response) => {
  const parsed = ReportSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid report.' });
  if (tooMany(req.demo ? `demo:${req.ip}` : req.userId!)) return res.status(429).json({ error: 'Too many reports. Please try again later.' });
  const report = parsed.data;
  const key = env.supabaseServiceKey;
  if (!req.demo && key) {
    const saved = await fetch(`${env.supabaseUrl}/rest/v1/ai_reports`, {
      method: 'POST',
      headers: { apikey: key, ...(key.startsWith('sb_') ? {} : { Authorization: `Bearer ${key}` }), 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify({ ...report, user_id: req.userId }),
    }).catch((err: unknown) => { console.error('report not saved', err); return null; });
    if (saved?.ok) return res.json({ ok: true });
    if (saved) console.error('report not saved (migration 0032 not run?)', saved.status);
  }
  console.log('AI report', JSON.stringify(report));
  return res.json({ ok: true });
};
