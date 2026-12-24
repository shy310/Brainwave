import { isEmpty, readEssay, type Essay } from '@shared/essay';
import { isMissingTable } from '@/lib/connection';
import { knownAccount } from '@/lib/account';
import { storage } from '@/lib/storage';
import { supabase } from '@/lib/supabase';

/**
 * Essays are written on this device first, so nothing is lost on a bad connection, and sent to the account
 * (migration 0034). Between two devices the newest version of an essay wins.
 */
interface Kept { essay: Essay; /** The version (`essay.at`) the server has. */ sent?: number; /** Deleted here, not there yet. */ gone?: boolean }
const key = (user = knownAccount()?.id) => (supabase ? `bw.essays.${user ?? 'none'}` : 'bw.essays');

const load = (k = key()): Kept[] => {
  try {
    const raw: unknown = JSON.parse(storage.get(k) ?? '[]');
    return (Array.isArray(raw) ? raw as Kept[] : []).flatMap((x) => { const essay = readEssay(x?.essay); return essay ? [{ essay, sent: x.sent, gone: x.gone }] : []; });
  } catch { return []; }
};
/** False when the device refused it (no room left). */
const store = (all: Kept[], k = key()): boolean => {
  if (!all.length) { storage.remove(k); return true; }
  const text = JSON.stringify(all);
  storage.set(k, text);
  return storage.get(k) === text;
};

/** What this device has and what the server has, as one list. Pure, for tests. */
export const merge = (here: Kept[], there: Essay[]): Kept[] => {
  const server = new Map(there.map((e) => [e.id, e])), out: Kept[] = [];
  for (const k of here) {
    const s = server.get(k.essay.id);
    server.delete(k.essay.id);
    // Deleted on another device, and not changed here since.
    if (!s && k.sent === k.essay.at) continue;
    if (!s && k.gone) continue;
    if (s && s.at > k.essay.at) out.push({ essay: s, sent: s.at });
    else out.push(s ? { ...k, sent: s.at } : { ...k, sent: undefined });
  }
  return [...out, ...[...server.values()].map((essay) => ({ essay, sent: essay.at }))];
};

const newest = (all: Kept[]) => all.filter((k) => !k.gone).map((k) => k.essay).sort((a, b) => b.at - a.at);
let missing = false;

const push = async (id: string, k: string) => {
  const now = load(k).find((x) => x.essay.id === id);
  if (!supabase || !now || now.sent === now.essay.at && !now.gone) return;
  const { error } = now.gone
    ? await supabase.from('essays').delete().eq('id', id)
    : await supabase.from('essays').upsert({ id, data: now.essay, updated_at: new Date(now.essay.at).toISOString() });
  if (error) { missing ||= isMissingTable(error); return; }
  // Read again: the student may have gone on writing meanwhile.
  store(load(k).flatMap((x) => (x.essay.id !== id ? [x] : now.gone ? [] : [{ ...x, sent: now.essay.at }])), k);
};

export const essays = {
  /** Only on this device: no account, or its table isn't there yet. */
  onDevice: () => !supabase || missing,
  here: (): Essay[] => newest(load()),
  /** From every device. Without a connection: what this one has. */
  async list(): Promise<Essay[]> {
    if (!supabase || !knownAccount()) return newest(load());
    const k = key();
    const { data, error } = await supabase.from('essays').select('id, data, updated_at').order('updated_at', { ascending: false });
    if (error) {
      missing = isMissingTable(error);
      if (!missing && !newest(load(k)).length) throw error;
      return newest(load(k));
    }
    missing = false;
    const all = merge(load(k), (data as { id: string; data: unknown }[]).flatMap((r) => readEssay({ ...(r.data as object), id: r.id }) ?? []));
    store(all, k);
    for (const x of all) if (x.gone || x.sent !== x.essay.at) void push(x.essay.id, k);
    return newest(all);
  },
  /** On this device, right away; false when there is no room. `send` takes it to the account. */
  save(essay: Essay): boolean {
    const all = load(), at = all.findIndex((x) => x.essay.id === essay.id);
    if (at >= 0) all[at] = { ...all[at], essay }; else all.unshift({ essay });
    return store(all);
  },
  send: (id: string) => push(id, key()),
  async remove(id: string) {
    const k = key();
    store(supabase ? load(k).map((x) => (x.essay.id === id ? { ...x, gone: true } : x)) : load(k).filter((x) => x.essay.id !== id), k);
    await push(id, k);
  },
  /** Signing out: what the account has goes from this device; what it doesn't have yet stays for next time. */
  async leave() {
    if (!supabase || !knownAccount()) return;
    const k = key();
    for (const x of load(k)) await push(x.essay.id, k);
    store(load(k).filter((x) => !isEmpty(x.essay) && (x.gone || x.sent !== x.essay.at)), k);
  },
};
if (typeof window !== 'undefined' && supabase) {
  window.addEventListener('online', () => { const k = key(); for (const x of load(k)) if (x.gone || x.sent !== x.essay.at) void push(x.essay.id, k); });
}
