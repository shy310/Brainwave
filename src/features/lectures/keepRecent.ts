import { isOffline } from '@/lib/connection';
import { missingCopies } from '@/lib/copies';
import { supabase } from '@/lib/supabase';
import { folderRepo } from './folders';
import { lectureRepo } from './repo';
import { reviewRepo } from './reviews';

const NEWEST = 10;

/**
 * Keep the library, the flashcards and the newest lectures on this device, so they open without
 * internet even if they were never opened here. Quiet: only what's missing, one at a time, and not
 * when the student saves data.
 */
export const keepRecent = async () => {
  const saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  if (!supabase || saving || isOffline()) return;
  try {
    const [lectures] = await Promise.all([lectureRepo.list(), folderRepo.list(), lectureRepo.studyMaterial('all'), reviewRepo.list()]);
    const newest = lectures.filter((l) => l.status === 'ready').slice(0, NEWEST).map((l) => l.id);
    const missing = new Set(await missingCopies(newest.map((id) => `lecture:${id}`)));
    // Oldest first, so the newest counts as opened last.
    for (const id of newest.reverse()) if (missing.has(`lecture:${id}`)) await lectureRepo.get(id);
  } catch { /* the connection went away: next time */ }
};
