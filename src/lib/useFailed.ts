import { useCallback, useState } from 'react';

/**
 * A page whose data couldn't be loaded says so (NoConnection) instead of looking empty.
 * Load in an effect that depends on `attempt`, give `fail` to its catch, and show `retry`.
 */
export const useFailed = () => {
  const [state, set] = useState({ failed: false, attempt: 0 });
  const fail = useCallback((err?: unknown) => { console.warn('Could not load', err); set((s) => ({ ...s, failed: true })); }, []);
  const retry = useCallback(() => set((s) => ({ failed: false, attempt: s.attempt + 1 })), []);
  return { ...state, fail, retry };
};
