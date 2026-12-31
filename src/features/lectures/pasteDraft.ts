import { knownAccount } from '@/lib/account';
import { storage } from '@/lib/storage';

const PREFIX = 'bw.pasted.', key = () => `${PREFIX}${knownAccount()?.id ?? 'demo'}`;

/** Text pasted for a new lecture that isn't one yet. Kept on this device for this student, until it is used, emptied, or they sign out. */
export const pasteDraft = {
  get: () => storage.get(key()) ?? '',
  set: (text: string) => { if (text.trim()) storage.set(key(), text); else storage.remove(key()); },
};
