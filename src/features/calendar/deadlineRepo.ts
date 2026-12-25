import { supabase } from '@/lib/supabase';
import { isMissingTable } from '@/lib/connection';
import { withCopy } from '@/lib/copies';
import { saveChange, withChanges } from '@/lib/outbox';
import { storage } from '@/lib/storage';
import type { Deadline } from '@shared/syllabus';

const DEMO_KEY = 'bw.deadlines';
const readDemo = (): Deadline[] => { try { return JSON.parse(storage.get(DEMO_KEY) ?? '[]') as Deadline[]; } catch { return []; } };
const writeDemo = (all: Deadline[]) => storage.set(DEMO_KEY, JSON.stringify(all));

interface Row { id: string; title: string; due_date: string; kind: Deadline['kind']; course: string | null; done: boolean }
const COLUMNS = 'id, title, due_date, kind, course, done';
const fromRow = (r: Row): Deadline => ({ id: r.id, title: r.title, date: r.due_date, kind: r.kind, course: r.course, done: r.done });
const byDate = (a: Deadline, b: Deadline) => a.date.localeCompare(b.date);

export type NewDeadline = Omit<Deadline, 'id' | 'done'>;

/** Deadlines (assignments, quizzes, projects): Supabase, or this browser in demo mode. */
export const deadlineRepo = {
  async list(): Promise<Deadline[]> {
    if (!supabase) return readDemo().sort(byDate);
    const db = supabase;
    const list = await withCopy('deadlines', async () => {
      const { data, error } = await db.from('deadlines').select(COLUMNS);
      if (error && isMissingTable(error)) { console.warn('Deadlines unavailable (migration 0029 not run?)', error.message); return []; }
      if (error) throw error;
      return (data as Row[]).map(fromRow);
    });
    return withChanges('deadlines', list).sort(byDate);
  },
  async create(items: NewDeadline[]): Promise<Deadline[]> {
    if (!items.length) return [];
    const saved = items.map((d): Deadline => ({ ...d, title: d.title.slice(0, 160), course: d.course?.slice(0, 120) || null, id: crypto.randomUUID(), done: false }));
    if (!supabase) { writeDemo([...readDemo(), ...saved]); return saved; }
    await Promise.all(saved.map(({ id, ...d }) => saveChange('deadlines', id, { title: d.title, due_date: d.date, kind: d.kind, course: d.course, done: false }, d, true)));
    return saved;
  },
  async update(id: string, patch: Partial<Pick<Deadline, 'done' | 'title' | 'date'>>): Promise<void> {
    if (!supabase) { writeDemo(readDemo().map((d) => (d.id === id ? { ...d, ...patch } : d))); return; }
    const row: Record<string, unknown> = {};
    if (patch.done !== undefined) row.done = patch.done;
    if (patch.title !== undefined) row.title = patch.title;
    if (patch.date !== undefined) row.due_date = patch.date;
    await saveChange('deadlines', id, row, patch);
  },
  async remove(id: string): Promise<void> {
    if (!supabase) { writeDemo(readDemo().filter((d) => d.id !== id)); return; }
    await saveChange('deadlines', id, null);
  },
};
