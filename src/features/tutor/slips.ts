import { storage } from '@/lib/storage';
import type { SlipId } from '@shared/math/steps';

// Which mistakes this student makes in the maths workspace. Kept in the
// browser: a slip counts up when it happens and down when an exercise goes
// right without it, so an old habit fades from the list.
const KEY = 'bw.slips';
type Slips = Partial<Record<SlipId, number>>;
const read = (): Slips => { try { return (JSON.parse(storage.get(KEY) ?? '{}') ?? {}) as Slips; } catch { return {}; } };

export const countSlip = (id: SlipId) => { const s = read(); storage.set(KEY, JSON.stringify({ ...s, [id]: Math.min(5, (s[id] ?? 0) + 1) })); };
/** An exercise solved without help: whatever wasn't repeated fades a little. */
export const easeSlips = (made: SlipId[]) => {
  const next = Object.fromEntries(Object.entries(read()).map(([k, n]) => [k, made.includes(k as SlipId) ? n : n - 1]).filter(([, n]) => (n as number) > 0));
  storage.set(KEY, JSON.stringify(next));
};
/** The habits worth practising: made more than once, most frequent first. */
export const commonSlips = (): SlipId[] => (Object.entries(read()) as [SlipId, number][]).filter(([id, n]) => n > 1 && id !== 'arithmetic').sort((a, b) => b[1] - a[1]).slice(0, 2).map(([id]) => id);
