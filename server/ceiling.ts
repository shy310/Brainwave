import { env } from './env.js';
import { service } from './db.js';

/**
 * Two brakes on what the AI can cost, besides each student's own daily limit (usage.ts):
 *  - a ceiling for the whole app a day, so that many accounts together can't run up a bill;
 *  - a small backup limit for when the database that counts can't be reached.
 * Both live in the memory of one server instance, so they are rough. That is enough for a brake.
 */
type Table = 'ai_usage' | 'tts_usage';
const COLUMN = { ai_usage: 'units', tts_usage: 'chars' } as const;
/** How long a sum is used before the database is asked again. What this instance spends meanwhile is added. */
const FRESH_MS = 60_000;
const sums = new Map<Table, { day: string; at: number; total: number }>();
const today = () => new Date().toISOString().slice(0, 10); // the database counts in UTC as well

/** What all students used today, or null when that isn't known. */
const usedToday = async (table: Table): Promise<number | null> => {
  const known = sums.get(table), day = today();
  if (known?.day === day && Date.now() - known.at < FRESH_MS) return known.total;
  try {
    // The biggest thousand: with more students than that a day, the ceiling is far behind them.
    const res = await service(`/rest/v1/${table}?select=${COLUMN[table]}&day=eq.${day}&order=${COLUMN[table]}.desc&limit=1000`, { signal: AbortSignal.timeout(4_000) });
    if (!res.ok) throw new Error(`${res.status}`);
    const rows = await res.json() as Record<string, number>[];
    const total = rows.reduce((sum, r) => sum + (Number(r[COLUMN[table]]) || 0), 0);
    sums.set(table, { day, at: Date.now(), total });
    return total;
  } catch (err) {
    console.error(`could not read ${table}`, err);
    return known?.day === day ? known.total : null;
  }
};

/** Is there room for this today, for all students together? Without a limit (0) or an answer: yes, the other brakes still hold. */
export const roomForAll = async (table: Table, cost: number): Promise<boolean> => {
  const most = table === 'ai_usage' ? env.appDailyLimit : env.appTtsDailyChars;
  if (!env.supabaseServiceKey || most <= 0 || cost <= 0) return true;
  const used = await usedToday(table);
  if (used === null || used + cost <= most) return true;
  console.error(`daily ceiling reached: ${table} ${used} of ${most}`);
  return false;
};
export const spent = (table: Table, cost: number) => { const s = sums.get(table); if (s) s.total += cost; };

const HOUR = 3_600_000;
let backup = { since: 0, all: 0, each: new Map<string, number>() };
/** Nobody counts at the moment: a few more requests for each student and for everybody, so an outage neither stops studying nor costs a fortune. */
export const backupAllows = (userId: string, cost: number, now = Date.now()): boolean => {
  if (now - backup.since > HOUR) backup = { since: now, all: 0, each: new Map() };
  const mine = (backup.each.get(userId) ?? 0) + Math.max(cost, 1);
  if (mine > env.backupHourlyLimit || backup.all + cost > env.backupHourlyLimit * 10) return false;
  backup.each.set(userId, mine);
  backup.all += Math.max(cost, 1);
  return true;
};
/** For tests. */
export const forgetCeiling = () => { sums.clear(); backup = { since: 0, all: 0, each: new Map() }; };
