// What BrainWave keeps on this device goes away: some of it when signing out, all of it after deleting
// an account or when a demo student deletes their data.
import { focusStore } from '@/features/focus/focus';
import { clearCopies } from './copies';
import { forgetJobs } from './jobs';
import { storage } from './storage';

/** Everything goes, but language and theme stay. */
const KEEP = new Set(['bw.locale', 'bw.theme']);
/** About the device or the screen, not about a person. */
const DEVICE = /^bw\.(locale|theme|wave|wave\.parties|wave\.seen|sounds|readLook|readRate|podcastRate|videoRate|mediaLanguage|sayQuestions|guestQuiet|earWait|chunkReload|lectures\.view|test\..+)$/;
/** Not sent to the account yet. Under the name of whose it is, so nobody else sees it. */
const UNSENT = /^bw\.(outbox|essays|aside)\..+$/;
/** Only on this device and nothing the student wrote: best scores, where they stopped, the time of their reminder. It waits for them. */
const ASIDE = /^bw\.(dive\.best|dive\.seen|arcade\.best\..+|played|lights|numbers|push|sides|when|where|learnBand|difficulty|studyReminder|(readAt|watch|listen|went|moments|stand)\..+)$/;

/** What happens to a key when somebody signs out. Pure, for tests: a key nobody thought of goes away. */
export const atSignOut = (key: string): 'keep' | 'aside' | 'remove' => {
  if (!key.startsWith('bw.')) return 'keep';
  if (DEVICE.test(key) || UNSENT.test(key)) return 'keep';
  return ASIDE.test(key) ? 'aside' : 'remove';
};
/** In this tab: "your account is deleted", and a date of birth, so that a child can't sign out and say another one. */
const STAYS = new Set(['bw.accountDeleted', 'bw.birth']);
const asideKey = (user: string) => `bw.aside.${user}`;

const forgetInMemory = async () => {
  forgetJobs();
  await import('@/features/weak/mistakeRepo').then((m) => m.resetMistakes()).catch(() => {});
  focusStore.set(null);
};

/** Signing out on a device that others may use too: the next person finds nothing of this one. */
export const leaveDevice = async (user: string | null) => {
  try {
    const aside: Record<string, string> = {};
    for (const key of Object.keys(localStorage)) {
      const what = atSignOut(key);
      if (what === 'keep') continue;
      if (what === 'aside') aside[key] = localStorage.getItem(key)!;
      localStorage.removeItem(key);
    }
    if (user && Object.keys(aside).length) storage.set(asideKey(user), JSON.stringify(aside));
  } catch { /* storage is blocked: nothing was kept */ }
  try { for (const key of Object.keys(sessionStorage)) if (key.startsWith('bw.') && !DEVICE.test(key) && !STAYS.has(key)) sessionStorage.removeItem(key); } catch { /* ignore */ }
  await clearCopies();
  // The voice that read their notes aloud.
  if (typeof caches !== 'undefined') await caches.delete('bw-tts-v1').catch(() => false);
  await forgetInMemory();
};

/** Signed in again on the same device: their scores and places are back. */
export const welcomeBack = (user: string) => {
  try {
    const aside = JSON.parse(storage.get(asideKey(user)) ?? 'null') as Record<string, string> | null;
    if (!aside) return;
    for (const [key, value] of Object.entries(aside)) if (atSignOut(key) === 'aside' && storage.get(key) === null) storage.set(key, value);
    storage.remove(asideKey(user));
  } catch { /* nothing to bring back */ }
};

/** Remove everything BrainWave keeps on this device (after deleting an account, or when a demo student deletes their data). */
export const clearLocalData = async () => {
  try {
    for (const key of Object.keys(localStorage)) if (key.startsWith('bw.') && !KEEP.has(key)) localStorage.removeItem(key);
  } catch { /* ignore */ }
  try { sessionStorage.clear(); } catch { /* ignore */ }
  await clearCopies();
  // Unsent lecture audio and drafts.
  if (typeof indexedDB !== 'undefined') {
    const { audioStore } = await import('@/features/lectures/audioStore');
    audioStore._reset();
    await new Promise<void>((resolve) => {
      const req = indexedDB.deleteDatabase('bw-lecture-audio');
      req.onsuccess = req.onerror = req.onblocked = () => resolve();
    });
  }
};
