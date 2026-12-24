import { supabase } from '@/lib/supabase';
import { isMissingTable } from '@/lib/connection';
import { withCopy } from '@/lib/copies';
import { missingColumn, saveChange, withChanges } from '@/lib/outbox';
import { storage } from '@/lib/storage';
import type { Exam, Learned } from '@shared/exam';
import type { StudyLecture } from '@/features/lectures/repo';

const DEMO_KEY = 'bw.exams';
const readDemo = (): Exam[] => { try { return JSON.parse(storage.get(DEMO_KEY) ?? '[]') as Exam[]; } catch { return []; } };
const writeDemo = (all: Exam[]) => storage.set(DEMO_KEY, JSON.stringify(all));

interface Row { id: string; title: string; exam_date: string; folder_id: string | null; lecture_ids: string[]; best_score: number | null; attempts: number; prediction?: Exam['prediction']; learned?: Learned | null }
const BASE = 'id, title, exam_date, folder_id, lecture_ids, best_score, attempts';
/** The newest columns first (migrations 0033 and 0028); a database without them is asked for less. */
const COLUMNS = [`${BASE}, prediction, learned`, `${BASE}, prediction`, BASE];
const select = async <R extends { error: { code?: string; message?: string } | null }>(ask: (columns: string) => PromiseLike<R>): Promise<R> => {
  let answer = await ask(COLUMNS[0]);
  for (const columns of COLUMNS.slice(1)) { if (!missingColumn(answer.error)) break; answer = await ask(columns); }
  return answer;
};
/** The ticks are also kept on this device (removed when signing out): without migration 0033 there's nowhere else. */
const TICKS_KEY = 'bw.examTicks';
const readTicks = (): Record<string, Learned> => { try { return JSON.parse(storage.get(TICKS_KEY) ?? '{}') as Record<string, Learned>; } catch { return {}; } };

const fromRow = (r: Row): Exam => ({ id: r.id, title: r.title, date: r.exam_date, folderId: r.folder_id, lectureIds: r.lecture_ids ?? [], bestScore: r.best_score, attempts: r.attempts, prediction: r.prediction ?? null, learned: r.learned ?? readTicks()[r.id] ?? null });
const toRow = (e: Omit<Exam, 'id'>) => ({ title: e.title, exam_date: e.date, folder_id: e.folderId, lecture_ids: e.lectureIds, best_score: e.bestScore, attempts: e.attempts });
const byDate = (a: Exam, b: Exam) => a.date.localeCompare(b.date);

export type NewExam = Pick<Exam, 'title' | 'date' | 'folderId' | 'lectureIds'>;

/** Exams: in Supabase, or this browser in demo mode. */
export const examRepo = {
  async list(): Promise<Exam[]> {
    if (!supabase) return readDemo().sort(byDate);
    const db = supabase;
    const list = await withCopy('exams', async () => {
      const { data, error } = await select((columns) => db.from('exams').select(columns));
      if (error && isMissingTable(error)) { console.warn('Exams unavailable (migration 0020 not run?)', error.message); return []; }
      if (error) throw error;
      return (data as unknown as Row[]).map(fromRow);
    });
    return withChanges('exams', list).sort(byDate);
  },
  async get(id: string): Promise<Exam | null> {
    if (!supabase) return readDemo().find((e) => e.id === id) ?? null;
    const db = supabase;
    // One that was just added may not have reached the server yet.
    const mine = withChanges<Exam>('exams', []).find((e) => e.id === id);
    if (mine) return mine;
    const exam = await withCopy(`exam:${id}`, async () => {
      const { data, error } = await select((columns) => db.from('exams').select(columns).eq('id', id).maybeSingle());
      if (error) throw error;
      return data ? fromRow(data as unknown as Row) : null;
    });
    return exam && (withChanges('exams', [exam])[0] ?? null);
  },
  async create(e: NewExam): Promise<Exam> {
    const full = { ...e, bestScore: null, attempts: 0 };
    const saved: Exam = { ...full, id: crypto.randomUUID() };
    if (!supabase) writeDemo([...readDemo(), saved]);
    else await saveChange('exams', saved.id, toRow(full), full, true);
    return saved;
  },
  async update(id: string, patch: Partial<Omit<Exam, 'id'>>): Promise<void> {
    if (!supabase) { writeDemo(readDemo().map((e) => (e.id === id ? { ...e, ...patch } : e))); return; }
    const row: Record<string, unknown> = {};
    if (patch.title !== undefined) row.title = patch.title;
    if (patch.date !== undefined) row.exam_date = patch.date;
    if (patch.folderId !== undefined) row.folder_id = patch.folderId;
    if (patch.lectureIds !== undefined) row.lecture_ids = patch.lectureIds;
    if (patch.bestScore !== undefined) row.best_score = patch.bestScore;
    if (patch.attempts !== undefined) row.attempts = patch.attempts;
    if (patch.prediction !== undefined) row.prediction = patch.prediction;
    if (patch.learned) { row.learned = patch.learned; storage.set(TICKS_KEY, JSON.stringify({ ...readTicks(), [id]: patch.learned })); }
    await saveChange('exams', id, row, patch);
  },
  async remove(id: string): Promise<void> {
    if (!supabase) { writeDemo(readDemo().filter((e) => e.id !== id)); return; }
    await saveChange('exams', id, null);
  },
};

/** The lectures an exam covers: the picked ones, or its folder, or all of them. */
export const examLectures = (exam: Pick<Exam, 'folderId' | 'lectureIds'>, pool: StudyLecture[]): StudyLecture[] => {
  if (exam.lectureIds.length) {
    const ids = new Set(exam.lectureIds);
    return pool.filter((l) => ids.has(l.id));
  }
  return exam.folderId ? pool.filter((l) => l.folder_id === exam.folderId) : pool;
};
