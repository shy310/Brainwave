import { GROWN, readAge, type MyAge } from '@shared/age';
import { isMissingFunction } from '@/lib/connection';
import { storage } from '@/lib/storage';
import { supabase } from '@/lib/supabase';

const KEY = 'bw.age';

/** What the account's age allows. Only the server can change it (migration 0036). */
export const ageRepo = {
  async get(): Promise<MyAge> {
    const { data, error } = await supabase!.rpc('my_age');
    if (isMissingFunction(error)) return GROWN; // the migration hasn't been run: nobody is asked yet
    if (error) throw error;
    const age = readAge(data);
    if (!age) throw new Error('The answer about the age is not valid.');
    return age;
  },
  known(user: string): MyAge | null {
    try {
      const kept = JSON.parse(storage.get(KEY) ?? 'null') as { user?: string; age?: unknown } | null;
      return kept?.user === user ? readAge(kept.age) : null;
    } catch { return null; }
  },
  /** Not the parent's address: others may use this device. */
  remember: (user: string, { asked, child, open }: MyAge) => storage.set(KEY, JSON.stringify({ user, age: { asked, child, open } })),
  forget: () => storage.remove(KEY),
};
