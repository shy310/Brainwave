import { useCallback, useEffect, useState } from 'react';
import { useReturns } from './useReturns';

/**
 * A page whose data couldn't be loaded says so (NoConnection) instead of looking empty.
 * Load in an effect that depends on `attempt`, give `fail` to its catch, and show `retry`.
 * `fresh`: load again when the student comes back to the page later (useReturns). Such a page shows `failed` only
 * while it has nothing, so a bad connection on coming back takes nothing away.
 */
export const useFailed = ({ fresh = false } = {}) => {
  const [state, set] = useState({ failed: false, attempt: 0 });
  const returns = useReturns();
  const fail = useCallback((err?: unknown) => { console.warn('Could not load', err); set((s) => ({ ...s, failed: true })); }, []);
  /** For a page about one thing: a link that can't be real ("/exams/abc") isn't there, anything else failed to load. */
  const failOr = useCallback((notThere: () => void) => (err?: unknown) => { if ((err as { code?: string } | null)?.code === '22P02') notThere(); else fail(err); }, [fail]);
  const retry = useCallback(() => set((s) => ({ failed: false, attempt: s.attempt + 1 })), []);
  useEffect(() => { if (fresh && returns) retry(); }, [fresh, returns, retry]);
  return { ...state, fail, failOr, retry };
};
