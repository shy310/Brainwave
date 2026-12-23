import { supabase } from './supabase';
import { storage } from './storage';
import { knownAccount } from './account';
import { isConnectionError } from './connection';

/**
 * Answers and edits waiting to reach the server. They're written here first, so a lost connection or a
 * closed tab loses nothing, and sent right away when there's internet, else when it comes back.
 * Each account has its own list.
 */
type Row = Record<string, unknown>;
type Upsert = { table: 'card_reviews' | 'mistakes'; row: Row; at: number };
export interface Outbox {
  /** By table and key: only the newest state of each row matters. */
  rows: Record<string, Upsert>;
  /** Changes to lectures, by lecture id. */
  lectures: Record<string, Row>;
  /** Study activity that wasn't counted yet, by day. */
  days: Record<string, Record<string, number>>;
}
const key = (user: string) => `bw.outbox.${user}`;
const load = (user: string): Outbox => {
  const empty: Outbox = { rows: {}, lectures: {}, days: {} };
  try { return { ...empty, ...JSON.parse(storage.get(key(user)) ?? '{}') as Partial<Outbox> }; } catch { return empty; }
};
const edit = (user: string, change: (o: Outbox) => void) => {
  const o = load(user);
  change(o);
  const empty = !Object.keys(o.rows).length && !Object.keys(o.lectures).length && !Object.keys(o.days).length;
  if (empty) storage.remove(key(user)); else storage.set(key(user), JSON.stringify(o));
};
/** What's waiting for this student (empty when signed out or in demo mode). */
export const waiting = (): Outbox => { const u = knownAccount()?.id; return u ? load(u) : { rows: {}, lectures: {}, days: {} }; };

const KEY_COLUMN = { card_reviews: 'card_key', mistakes: 'key' } as const;

export const saveRow = (table: Upsert['table'], row: Row) => {
  const user = knownAccount()?.id;
  if (!user) return;
  edit(user, (o) => { o.rows[`${table}|${String(row[KEY_COLUMN[table]])}`] = { table, row, at: Date.now() }; });
  void flush();
};
export const saveLectureLater = (id: string, patch: Row) => {
  const user = knownAccount()?.id;
  if (user) edit(user, (o) => { o.lectures[id] = { ...o.lectures[id], ...patch }; });
};
/** The server has everything that was waiting for this lecture. */
export const lectureSaved = (id: string) => {
  const user = knownAccount()?.id;
  if (user && load(user).lectures[id]) edit(user, (o) => { delete o.lectures[id]; });
};
export const countLater = (day: string, delta: Record<string, number>) => {
  const user = knownAccount()?.id;
  if (!user) return;
  edit(user, (o) => { const d = (o.days[day] ??= {}); for (const [k, n] of Object.entries(delta)) d[k] = (d[k] ?? 0) + n; });
};

/** The most that one call may add (bump_study_day in migration 0011). */
const PER_CALL: Record<string, number> = { minutes: 5, cards: 50, quizzes: 5, lectures: 5 };
/** Split a day's waiting activity into one call and the rest. Pure, for tests. */
export const nextCall = (left: Record<string, number>) => {
  const call: Record<string, number> = {}, rest: Record<string, number> = {};
  for (const [k, n] of Object.entries(left)) {
    call[k] = Math.min(n, PER_CALL[k] ?? n);
    if (n > call[k]) rest[k] = n - call[k];
  }
  return { call, rest: Object.keys(rest).length ? rest : null };
};

/** The server's answer means this can never be saved: a table or column that isn't there, a deleted lecture, a broken value. */
const hopeless = (error: { code?: string }) => /^(42P01|42703|42501|PGRST20\d|23\d{3}|22\w{3})$/.test(error.code ?? '');

const send = async (user: string) => {
  const db = supabase!;
  /** True to go on, false when there's no connection. */
  const settle = (error: { code?: string; message?: string } | null, done: () => void) => {
    if (!error) { done(); return true; }
    if (isConnectionError(error)) return false;
    console.warn('Not saved', error.message);
    if (hopeless(error)) done();
    return true;
  };

  for (const [id, patch] of Object.entries(load(user).lectures)) {
    const { error } = await db.from('lectures').update(patch).eq('id', id);
    const sent = JSON.stringify(patch);
    if (!settle(error, () => edit(user, (o) => { if (JSON.stringify(o.lectures[id]) === sent) delete o.lectures[id]; }))) return;
  }

  const rows = Object.entries(load(user).rows);
  // Cards answered a while ago may have been reviewed since on another device: the newer answer wins.
  const old = rows.filter(([, r]) => r.table === 'card_reviews' && Date.now() - r.at > 60_000);
  if (old.length) {
    const { data, error } = await db.from('card_reviews').select('card_key, last_at').in('card_key', old.map(([, r]) => r.row.card_key));
    if (error && isConnectionError(error)) return;
    const seen = new Map((data as { card_key: string; last_at: string }[] | null)?.map((r) => [r.card_key, Date.parse(r.last_at)]));
    edit(user, (o) => {
      for (const [k, r] of old) if ((seen.get(String(r.row.card_key)) ?? 0) > Date.parse(String(r.row.last_at)) && o.rows[k]?.at === r.at) delete o.rows[k];
    });
  }
  for (const [k, r] of Object.entries(load(user).rows)) {
    const { error } = await db.from(r.table).upsert(r.row);
    if (!settle(error, () => edit(user, (o) => { if (o.rows[k]?.at === r.at) delete o.rows[k]; }))) return;
  }

  for (const day of Object.keys(load(user).days)) {
    for (;;) {
      const left = load(user).days[day];
      if (!left) break;
      const { call } = nextCall(left);
      const { error } = await db.rpc('bump_study_day', { p_day: day, p_minutes: call.minutes ?? 0, p_cards: call.cards ?? 0, p_quizzes: call.quizzes ?? 0, p_lectures: call.lectures ?? 0 });
      if (error) { if (!settle(error, () => edit(user, (o) => { delete o.days[day]; }))) return; break; }
      // Take off what was counted (more may have been added meanwhile).
      edit(user, (o) => {
        const now = o.days[day] ?? {};
        for (const [name, n] of Object.entries(call)) { now[name] = (now[name] ?? 0) - n; if (now[name] <= 0) delete now[name]; }
        if (!Object.keys(now).length) delete o.days[day];
      });
    }
  }
};

let sending: Promise<void> | null = null;
let again = false;
/** Send what's waiting. One run at a time; something added meanwhile is sent by one more run. */
export const flush = (): Promise<void> => {
  if (!supabase) return Promise.resolve();
  if (sending) { again = true; return sending; }
  const user = knownAccount()?.id;
  if (!user || !storage.get(key(user))) return Promise.resolve();
  sending = send(user).catch((err) => { console.warn('Could not send what is waiting', err); })
    .finally(() => { sending = null; if (again) { again = false; void flush(); } });
  return sending;
};
if (typeof window !== 'undefined' && supabase) window.addEventListener('online', () => { void flush(); });
