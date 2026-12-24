// What stayed in a student's memory this week, from their card reviews and missed questions.
// Only things the records can prove: a card counts as remembered when it was answered right
// days after it was first seen. Pure and tested.
import type { CardState } from './srs.js';
import type { Mistake } from './mistakes.js';
import { isWeakCard } from './mistakes.js';

const DAY = 86_400_000;
/** At least this long between first seeing a card and still knowing it. */
export const STUCK_AFTER_DAYS = 3;

export interface Stuck<C> {
  /** Cards still known this week, days after the first time. */
  kept: number;
  /** The one first seen longest ago. */
  oldest: { card: C; days: number } | null;
  /** Cards seen for the first time this week. */
  fresh: number;
  /** Questions missed before and answered right since. */
  fixed: number;
  /** The lecture with the most weak cards and missed questions. */
  look: string | null;
}

export const whatStuck = <C extends { key: string; lectureId: string }>(cards: C[], states: Map<string, CardState>, mistakes: Mistake[], now: number): Stuck<C> => {
  const since = now - 7 * DAY;
  let kept = 0, fresh = 0;
  let oldest: Stuck<C>['oldest'] = null;
  const weak = new Map<string, number>();
  const lectures = new Set(cards.map((c) => c.lectureId));
  const add = (id: string) => weak.set(id, (weak.get(id) ?? 0) + 1);
  for (const card of cards) {
    const s = states.get(card.key);
    if (!s) continue;
    if (s.first >= since) fresh++;
    if (isWeakCard(s)) add(card.lectureId);
    // Forgetting a card sends it to box 0, so box 2 or more means that the last answer was right.
    const days = Math.floor((s.last - s.first) / DAY);
    if (s.last < since || s.box < 2 || days < STUCK_AFTER_DAYS) continue;
    kept++;
    if (!oldest || days > oldest.days) oldest = { card, days };
  }
  for (const m of mistakes) if (!m.resolved && m.lectureId && lectures.has(m.lectureId)) add(m.lectureId);
  const look = [...weak].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
  return { kept, oldest, fresh, fixed: mistakes.filter((m) => m.resolved).length, look };
};
