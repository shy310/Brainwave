import { supabase } from '@/lib/supabase';
import { isMissingTable } from '@/lib/connection';
import { withCopy } from '@/lib/copies';
import { saveChange, withChanges } from '@/lib/outbox';
import { storage } from '@/lib/storage';
import type { ClassSlot } from '@shared/schedule';

const DEMO_KEY = 'bw.classSlots';
const readDemo = (): ClassSlot[] => { try { return JSON.parse(storage.get(DEMO_KEY) ?? '[]') as ClassSlot[]; } catch { return []; } };
const writeDemo = (all: ClassSlot[]) => storage.set(DEMO_KEY, JSON.stringify(all));

interface Row { id: string; name: string; weekday: number; starts: string; ends: string; folder_id: string | null; remind_minutes: number }
const fromRow = (r: Row): ClassSlot => ({ id: r.id, name: r.name, weekday: r.weekday, starts: r.starts, ends: r.ends, folderId: r.folder_id, remindMinutes: r.remind_minutes });
const toRow = (s: Omit<ClassSlot, 'id'>) => ({ name: s.name, weekday: s.weekday, starts: s.starts, ends: s.ends, folder_id: s.folderId, remind_minutes: s.remindMinutes });
const order = (a: ClassSlot, b: ClassSlot) => a.weekday - b.weekday || a.starts.localeCompare(b.starts);

/** The class timetable: Supabase, or this browser in demo mode. */
export const scheduleRepo = {
  async list(): Promise<ClassSlot[]> {
    if (!supabase) return readDemo().sort(order);
    const db = supabase;
    const list = await withCopy('schedule', async () => {
      const { data, error } = await db.from('class_slots').select('id, name, weekday, starts, ends, folder_id, remind_minutes');
      if (error && isMissingTable(error)) { console.warn('Class schedule unavailable (migration 0012 not run?)', error.message); return []; }
      if (error) throw error;
      return (data as Row[]).map(fromRow);
    });
    return withChanges('class_slots', list).sort(order);
  },
  async save(slot: Omit<ClassSlot, 'id'> & { id?: string }): Promise<ClassSlot> {
    const { id = crypto.randomUUID(), ...rest } = slot;
    const saved: ClassSlot = { ...rest, id };
    if (!supabase) writeDemo([...readDemo().filter((s) => s.id !== id), saved]);
    else await saveChange('class_slots', id, toRow(rest), rest, !slot.id);
    return saved;
  },
  async remove(id: string) {
    if (!supabase) { writeDemo(readDemo().filter((s) => s.id !== id)); return; }
    await saveChange('class_slots', id, null);
  },
};
