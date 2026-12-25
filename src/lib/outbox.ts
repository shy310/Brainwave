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
/** Things a student adds, changes and deletes by hand, and their settings. */
type Table = 'profiles' | 'exams' | 'deadlines' | 'class_slots';
interface Change {
  table: Table; id: string; at: number;
  /** New here, so the server hasn't seen it yet. */
  made?: boolean;
  /** For the server; null deletes. */
  row: Row | null;
  /** The same change as the app shows it. */
  shown: Row;
}
export interface Outbox {
  /** Exams, deadlines and classes that were added, changed or deleted, by table and id. */
  changes: Record<string, Change>;
  /** By table and key: only the newest state of each row matters. */
  rows: Record<string, Upsert>;
  /** Changes to lectures, by lecture id. */
  lectures: Record<string, Row>;
  /** Study activity that wasn't counted yet, by day. */
  days: Record<string, Record<string, number>>;
}
const key = (user: string) => `bw.outbox.${user}`;
const load = (user: string): Outbox => {
  const empty: Outbox = { changes: {}, rows: {}, lectures: {}, days: {} };
  try { return { ...empty, ...JSON.parse(storage.get(key(user)) ?? '{}') as Partial<Outbox> }; } catch { return empty; }
};
const edit = (user: string, change: (o: Outbox) => void) => {
  const o = load(user);
  change(o);
  const empty = Object.values(o).every((part) => !Object.keys(part as object).length);
  if (empty) storage.remove(key(user)); else storage.set(key(user), JSON.stringify(o));
};
/** What's waiting for this student (empty when signed out or in demo mode). */
export const waiting = (): Outbox => { const u = knownAccount()?.id; return u ? load(u) : { changes: {}, rows: {}, lectures: {}, days: {} }; };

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

/** Refused by the server for good (not: no connection). Told to whoever is still waiting for the answer. */
const refused = new Map<string, { message?: string }>();
/** A slow connection: by now the change is safe on this device, so the page can go on. */
const PATIENCE_MS = 4_000;

/**
 * Add (`made`), change or delete (`row: null`) something, also without a connection. Resolves once it is sent
 * or safely waiting; fails only when the server says no.
 */
export const saveChange = async (table: Table, id: string, row: Row | null, shown: Row = {}, made = false): Promise<void> => {
  const user = knownAccount()?.id;
  if (!user) throw new Error('Not signed in');
  const k = `${table}|${id}`;
  edit(user, (o) => {
    const old = o.changes[k];
    if (old && !old.row) return; // already deleted
    o.changes[k] = { table, id, at: Date.now(), made: made || old?.made, row: row && { ...old?.row, ...row }, shown: { ...old?.shown, ...shown } };
  });
  await Promise.race([flush(), new Promise((resolve) => { setTimeout(resolve, PATIENCE_MS); })]);
  const no = refused.get(k);
  if (no) { refused.delete(k); throw no; }
};
/** What the server (or the copy on this device) gave, with the changes still waiting to be sent. */
export const withChanges = <T extends { id: string }>(table: Table, list: T[]): T[] => {
  const mine = Object.values(waiting().changes).filter((c) => c.table === table);
  const by = new Map(mine.map((c) => [c.id, c]));
  const known = new Set(list.map((x) => x.id));
  return [
    ...list.filter((x) => by.get(x.id)?.row !== null).map((x) => ({ ...x, ...by.get(x.id)?.shown })),
    ...mine.filter((c) => c.made && c.row && !known.has(c.id)).map((c) => ({ ...c.shown, id: c.id }) as T),
  ];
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

/** The column the database doesn't have (a migration that hasn't been run), from its answer. */
export const missingColumn = (error: { code?: string; message?: string } | null): string | undefined =>
  (error?.code === 'PGRST204' || error?.code === '42703' ? /'(\w+)' column|column "?(?:\w+\.)?(\w+)"?/.exec(error.message ?? '')?.slice(1).find(Boolean) : undefined);
const sendChange = async ({ table, id, row, made }: Change) => {
  const db = supabase!;
  if (!row) return (await db.from(table).delete().eq('id', id)).error;
  const left = { ...row };
  for (;;) {
    const { error } = await (made ? db.from(table).upsert({ ...left, id }) : db.from(table).update(left).eq('id', id));
    const column = missingColumn(error);
    // Without that column the rest can still be saved.
    if (!column || !(column in left)) return error;
    delete left[column];
    if (!Object.keys(left).length) return null;
  }
};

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

  for (const [k, c] of Object.entries(load(user).changes)) {
    const error = await sendChange(c);
    if (error && hopeless(error)) refused.set(k, error);
    // Changed again while this was on its way: what's left is sent by the next run, as a change to something the server knows.
    if (!settle(error, () => edit(user, (o) => { const now = o.changes[k]; if (now?.at === c.at) delete o.changes[k]; else if (now) now.made = false; }))) return;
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
let next: Promise<void> | null = null;
/**
 * Send what's waiting. One run at a time; something added meanwhile is sent by one more run, and whoever
 * added it waits for that one (else a "no" from the server would reach nobody).
 */
export const flush = (): Promise<void> => {
  if (!supabase) return Promise.resolve();
  if (sending) return (next ??= sending.then(() => { next = null; return flush(); }));
  const user = knownAccount()?.id;
  if (!user || !storage.get(key(user))) return Promise.resolve();
  sending = send(user).catch((err) => { console.warn('Could not send what is waiting', err); }).finally(() => { sending = null; });
  return sending;
};
if (typeof window !== 'undefined' && supabase) window.addEventListener('online', () => { void flush(); });
