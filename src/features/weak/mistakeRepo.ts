import { supabase } from '@/lib/supabase';
import { storage } from '@/lib/storage';
import { allRows } from '@/lib/allRows';
import { withCopy } from '@/lib/copies';
import { isConnectionError } from '@/lib/connection';
import { saveRow, waiting } from '@/lib/outbox';
import { mistakeKey, recordAnswer, type Mistake } from '@shared/mistakes';
import type { Question } from '@shared/learn';

const DEMO_KEY = 'bw.mistakes';
const readDemo = (): Record<string, Mistake> => { try { return JSON.parse(storage.get(DEMO_KEY) ?? '{}') as Record<string, Mistake>; } catch { return {}; } };

/** Kept inside the question, so the table stays as it is. */
interface Trace { picked?: string; rightAt?: number }
interface Row { key: string; lecture_id: string | null; question: Question & Trace; wrong: number; streak: number; last_wrong: string; resolved: boolean }
const fromRow = ({ question: { picked, rightAt, ...question }, ...r }: Row): Mistake => ({ key: r.key, lectureId: r.lecture_id, question, picked, rightAt, wrong: r.wrong, streak: r.streak, lastWrong: Date.parse(r.last_wrong), resolved: r.resolved });
const toRow = (m: Mistake) => ({ key: m.key, lecture_id: m.lectureId, question: { ...m.question, picked: m.picked, rightAt: m.rightAt }, wrong: m.wrong, streak: m.streak, last_wrong: new Date(m.lastWrong).toISOString(), resolved: m.resolved });

/** Missed questions: in Supabase, or this browser in demo mode. */
export const mistakeRepo = {
  async list(): Promise<Mistake[]> {
    if (!supabase) return Object.values(readDemo());
    const db = supabase;
    const rows = await withCopy('mistakes', async () => {
      const { data, error } = await allRows<Row>((from, to) => db.from('mistakes').select('key, lecture_id, question, wrong, streak, last_wrong, resolved').order('key').range(from, to));
      if (error && isConnectionError(error)) throw error;
      if (error) console.warn('Weak spots unavailable (migration 0022 not run?)', error.message);
      return data ?? [];
    });
    const all = new Map(rows.map((r) => [r.key, r]));
    for (const { table, row } of Object.values(waiting().rows)) if (table === 'mistakes') all.set(String(row.key), row as unknown as Row);
    return [...all.values()].map(fromRow);
  },
  async save(m: Mistake): Promise<void> {
    if (!supabase) { storage.set(DEMO_KEY, JSON.stringify({ ...readDemo(), [m.key]: m })); return; }
    saveRow('mistakes', toRow(m));
  },
};

let cache: Promise<Map<string, Mistake>> | null = null;
const all = () => (cache ??= mistakeRepo.list().then((l) => new Map(l.map((m) => [m.key, m]))).catch((err: unknown) => { cache = null; throw err; }));
/** Forget the cached list (after signing out, in tests). */
export const resetMistakes = () => { cache = null; };

/**
 * Remember how a quiz question went: a miss becomes a weak spot, right
 * answers count toward clearing it. Never throws (a quiz shouldn't fail
 * because this couldn't be saved).
 */
export const recordQuizAnswer = async (question: Question, lectureId: string | null, correct: boolean, given?: string): Promise<void> => {
  try {
    // A miss is kept even when the list can't be loaded now.
    const map = await all().catch(() => new Map<string, Mistake>());
    const key = mistakeKey(lectureId, question.prompt);
    const before = map.get(key), next = recordAnswer(before, question, lectureId, correct, Date.now(), given?.trim().slice(0, 300) || undefined);
    if (!next || next === before) return;
    map.set(key, next);
    window.dispatchEvent(new Event('bw-mistakes'));
    await mistakeRepo.save(next);
  } catch (err) { console.warn('Could not record the answer', err); }
};

/** The student knows it, or doesn't need it: off the list, or back on it. */
export const setAside = async (m: Mistake, off: boolean): Promise<void> => {
  const next = { ...m, resolved: off };
  (await all()).set(m.key, next);
  await mistakeRepo.save(next);
  window.dispatchEvent(new Event('bw-mistakes'));
};

/** Fails when the list couldn't be loaded: that isn't the same as having no weak spots. */
export const loadMistakes = async (): Promise<Mistake[]> => [...(await all()).values()];
