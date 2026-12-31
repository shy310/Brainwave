import type { NextFunction, Request, Response } from 'express';
import { createHash } from 'node:crypto';
import { env, supabaseConfigured, demoModeActive } from './env.js';
import { AGE_CODE, GROWN, readAge, type MyAge } from '../shared/age.js';

export interface AuthedRequest extends Request {
  userId?: string;
  /** The address the account signs in with. */
  email?: string;
  demo?: boolean;
  /** Units the `quota` middleware charged for this request, so a failure can refund them. */
  quotaCharge?: { op: string; cost: number };
}

// Short cache so a burst of requests doesn't hit Supabase for every call.
const cache = new Map<string, { userId: string; email: string; exp: number; /** Their age is known and no parent has to say yes any more. */ open?: boolean }>();
const CACHE_MS = 60_000;

const keyOf = (token: string) => createHash('sha256').update(token).digest('hex');

/** Verify a Supabase access token by asking Supabase Auth who it belongs to. */
export const verifyToken = async (token: string): Promise<{ userId: string; email: string } | null> => {
  const key = keyOf(token);
  const hit = cache.get(key);
  if (hit && hit.exp > Date.now()) return hit;
  const res = await fetch(`${env.supabaseUrl}/auth/v1/user`, {
    headers: { apikey: env.supabaseAnonKey, Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) return null;
  const user = (await res.json()) as { id?: string; email?: string };
  if (!user?.id) return null;
  if (cache.size > 5000) cache.clear();
  const who = { userId: user.id, email: user.email ?? '', exp: Date.now() + CACHE_MS };
  cache.set(key, who);
  return who;
};

/** What the database knows about the age of the one with this token. Before migration 0036 nobody is asked. */
export const ageOf = async (token: string): Promise<MyAge> => {
  const res = await fetch(`${env.supabaseUrl}/rest/v1/rpc/my_age`, {
    method: 'POST', headers: { apikey: env.supabaseAnonKey, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: '{}',
    signal: AbortSignal.timeout(6_000),
  });
  if (res.status === 404) return GROWN;
  const age = res.ok ? readAge(await res.json()) : null;
  if (!age) throw new Error(`my_age failed: ${res.status}`);
  return age;
};

export const tokenOf = (req: Request) => ((h) => (h.startsWith('Bearer ') ? h.slice(7) : ''))(req.headers.authorization ?? '');

/** Forget cached sign-ins for a user (after their account is deleted). */
export const forgetUser = (userId: string) => {
  for (const [k, v] of cache) if (v.userId === userId) cache.delete(k);
};

/** Signed in, but perhaps still waiting for a parent. Only for telling one's age and deleting the account. */
export const requireSignedIn = async (req: AuthedRequest, res: Response, next: NextFunction) => {
  try {
    if (!supabaseConfigured()) {
      if (demoModeActive()) {
        req.userId = 'demo';
        req.demo = true;
        return next();
      }
      return res.status(503).json({ error: 'Server is not configured for sign-in yet.' });
    }
    const token = tokenOf(req);
    if (!token) return res.status(401).json({ error: 'Please sign in.' });
    const who = await verifyToken(token);
    if (!who) return res.status(401).json({ error: 'Your session expired. Please sign in again.' });
    req.userId = who.userId;
    req.email = who.email;
    return next();
  } catch (err) {
    console.error('auth error', err);
    return res.status(500).json({ error: 'Could not verify sign-in.' });
  }
};

/** Every AI route goes through this: no valid sign-in, no AI. And none for a child whose parent hasn't said yes. */
export const requireUser = (req: AuthedRequest, res: Response, next: NextFunction) => requireSignedIn(req, res, async (err?: unknown) => {
  if (err || req.demo) return next(err);
  try {
    const token = tokenOf(req), known = cache.get(keyOf(token));
    if (known?.open) return next();
    const age = await ageOf(token);
    // Only a yes is remembered: when the parent says yes, the child can start at once.
    if (age.asked && age.open) { if (known) known.open = true; return next(); }
    return res.status(403).json({ error: age.asked ? 'This account waits for a parent.' : 'Please open BrainWave again and tell us your date of birth.', code: AGE_CODE });
  } catch (e) {
    console.error('age check', e);
    return res.status(503).json({ error: 'Could not check the account.' });
  }
});
