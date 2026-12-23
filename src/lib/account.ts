import { parseProfile } from '@shared/parseProfile';
import type { Profile } from '@shared/profile';
import { storage } from './storage';

const KEY = 'bw.account';
export interface KnownAccount { id: string; email: string | null; profile: Profile }

/** Who last used BrainWave on this device, so a bad connection doesn't look like a new or signed-out student. */
export const knownAccount = (): KnownAccount | null => {
  try {
    const a = JSON.parse(storage.get(KEY) ?? 'null') as KnownAccount | null;
    const profile = parseProfile(a?.profile);
    return a && typeof a.id === 'string' && profile?.id === a.id ? { id: a.id, email: a.email ?? null, profile } : null;
  } catch { return null; }
};
export const rememberAccount = (a: KnownAccount) => storage.set(KEY, JSON.stringify(a));
export const forgetAccount = () => storage.remove(KEY);
